"""Deploy an immutable Node image and static pages, rolling back failed releases."""

import base64
import datetime
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath

MAX_CLIENT = 128 * 1024 * 1024
MAX_CLIENT_FILES = 10000

TARGETS = {
    "test": (
        "test.laguntzafisioterapia.com",
        "/var/www/laguntza-fisioterapia",
        "/etc/nginx/sites-enabled/laguntza-fisioterapia",
    ),
    "production": (
        "laguntzafisioterapia.com",
        "/var/www/laguntza-fisioterapia-production",
        "/etc/nginx/sites-enabled/laguntza-fisioterapia-production",
    ),
}
RELEASES = Path("/var/www/laguntza-releases")
STATE = Path("/var/lib/laguntza")
CERTIFICATES = Path("/etc/letsencrypt/live")
ENVIRONMENTS = Path("/etc/laguntza")
# Two fixed loopback ports per environment: a release starts on the slot the
# running one does not use. Fixed ports survive Docker and host restarts, so
# the rendered Nginx upstream stays valid after a reboot.
RUNTIME_PORTS = {"test": (4410, 4411), "production": (4420, 4421)}


def runtime_port(environment, previous):
    first, second = RUNTIME_PORTS[environment]
    return second if previous.get("port") == first else first


def prune_old_releases(environment, keep_releases, keep_images):
    """Remove static releases and runtime images no rollback can use.

    Keeps the given releases of this environment, the given images, the
    current image of every environment and any image a container uses.
    """
    keep_paths = {path.resolve() for path in keep_releases if path}
    for path in (RELEASES / environment).iterdir():
        if path.is_dir() and path.resolve() not in keep_paths:
            shutil.rmtree(path)
    keep = set(keep_images)
    for target in TARGETS:
        state = STATE / f"{target}.json"
        if state.exists():
            keep.add(json.loads(state.read_text()).get("image"))
    keep |= set(run("docker", "ps", "-a", "--format", "{{.Image}}").split())
    listed = run(
        "docker", "image", "ls", "laguntza-web", "--format", "{{.Repository}}:{{.Tag}}"
    )
    for image in set(listed.split()) - keep:
        subprocess.run(
            ["docker", "image", "rm", image], capture_output=True, check=False
        )


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def atomic_write(path, text, mode=0o644):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as file:
        temporary = Path(file.name)
        file.write(text)
    temporary.chmod(mode)
    temporary.replace(path)


def configured_server_names(configuration):
    configuration = re.sub(r"(?m)#.*$", "", configuration)
    return set(re.findall(r"(?<![\w$])server_name\s+([^;{}]+);", configuration))


def content_security_policy(client):
    class Scripts(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=False)
            self.active = False
            self.body = []
            self.hashes = set()

        def handle_starttag(self, tag, attributes):
            attrs = dict(attributes)
            if tag == "script":
                self.active = "src" not in attrs and attrs.get("type", "").lower() in (
                    "",
                    "module",
                    "text/javascript",
                    "application/javascript",
                )
                self.body = []

        def handle_data(self, data):
            if self.active:
                self.body.append(data)

        def handle_endtag(self, tag):
            if tag == "script" and self.active:
                digest = hashlib.sha256("".join(self.body).encode()).digest()
                self.hashes.add("'sha256-" + base64.b64encode(digest).decode() + "'")
                self.active = False

    scripts = Scripts()
    for page in client.rglob("*.html"):
        scripts.feed(page.read_text())
    # ClientRouter, GSAP and Leaflet need dynamic inline styles; scripts do not
    # need unsafe-inline or unsafe-eval. Keep the theme bootstrap hash allowed.
    return "; ".join(
        [
            "default-src 'self'",
            "base-uri 'none'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self' " + " ".join(sorted(scripts.hashes)),
            "script-src-attr 'none'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob: https://tile.openstreetmap.org",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-src 'none'",
            "worker-src 'self' blob:",
            "upgrade-insecure-requests",
        ]
    )


def render_nginx(
    environment,
    root,
    port,
    policy="default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
):
    domain = TARGETS[environment][0]
    alias = " www.laguntzafisioterapia.com" if environment == "production" else ""
    robots = (
        'add_header X-Robots-Tag "noindex, nofollow" always;'
        if environment == "test"
        else ""
    )
    canonical = (
        "if ($host = www.laguntzafisioterapia.com) { return 301 https://laguntzafisioterapia.com$request_uri; }"
        if environment == "production"
        else ""
    )
    api = "location ^~ /api/ { return 404; }" if environment == "test" else ""
    proxy = f"""
        proxy_pass http://127.0.0.1:{int(port)};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_read_timeout 30s;
    """
    legal = "".join(
        f"location = /{language}/legal/ {{ {proxy} }}\n" for language in ("es", "eu")
    )
    zone = f"laguntza_{environment}_actions"
    conn_zone = f"laguntza_{environment}_action_conns"
    return f"""# Managed by Laguntza deployment; environment: {environment}
limit_req_zone $binary_remote_addr zone={zone}:1m rate=10r/m;
limit_conn_zone $binary_remote_addr zone={conn_zone}:1m;
server {{
    listen 80;
    server_name {domain}{alias};
    return 301 https://{domain}$request_uri;
}}
server {{
    listen 443 ssl http2;
    server_name {domain}{alias};
    root {root};
    index index.html;
    ssl_certificate /etc/letsencrypt/live/{domain}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/{domain}/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    {canonical}
    client_max_body_size 16m;
    client_body_timeout 15s;
    server_tokens off;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
    add_header Content-Security-Policy "{policy}" always;
    {robots}
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
    location = / {{ {proxy} }}
    {legal}
    location ^~ /_actions/ {{
        limit_req zone={zone} burst=2 nodelay;
        limit_req_status 429;
        limit_conn {conn_zone} 2;
        limit_conn_status 429;
        {proxy}
    }}
    {api}
    location ^~ /_astro/ {{ expires 1y; try_files $uri =404; }}
    error_page 404 /404.html;
    location = /404.html {{ internal; }}
    location / {{ expires -1; try_files $uri $uri/ =404; }}
}}
"""


def extract_client(archive, destination):
    destination = Path(destination)
    resolved_destination = destination.resolve()
    created = False
    try:
        with tarfile.open(archive, "r:gz") as bundle:
            members = []
            total = 0
            for member in bundle:
                path = PurePosixPath(member.name)
                if (
                    not (member.isfile() or member.isdir())
                    or member.size < 0
                    or path.is_absolute()
                    or ".." in path.parts
                    or not (destination / path)
                    .resolve()
                    .is_relative_to(resolved_destination)
                ):
                    raise ValueError("Invalid static archive member")
                total += member.size
                if len(members) >= MAX_CLIENT_FILES or total > MAX_CLIENT:
                    raise ValueError(
                        "Static archive exceeds allowed size or file count"
                    )
                members.append(member)
            destination.mkdir(parents=True)
            created = True
            bundle.extractall(destination, members=members, filter="data")
        for page in ("es/index.html", "eu/index.html", "404.html"):
            if not (destination / page).is_file():
                raise ValueError(f"Missing required page: {page}")
        for path in [destination, *destination.rglob("*")]:
            path.chmod(0o755 if path.is_dir() else 0o644)
    except Exception:
        if created:
            shutil.rmtree(destination, ignore_errors=True)
        raise


def prepare_environment(environment):
    if environment not in TARGETS:
        raise ValueError("Invalid environment")
    directory = ENVIRONMENTS
    directory.mkdir(mode=0o700, exist_ok=True)
    path = directory / f"{environment}.env"
    if not path.exists():
        if environment == "production":
            raise ValueError("Configure /etc/laguntza/production.env before deployment")
        atomic_write(path, "EMAIL_ENABLED=false\n", 0o600)
    values = dict(
        line.split("=", 1)
        for line in path.read_text().splitlines()
        if "=" in line and not line.startswith("#")
    )
    if values.get("EMAIL_ENABLED") not in ("true", "false"):
        raise ValueError("Set EMAIL_ENABLED explicitly to true or false")
    if environment == "test" and values["EMAIL_ENABLED"] != "false":
        raise ValueError("Test must have EMAIL_ENABLED=false")
    if values["EMAIL_ENABLED"] == "true" and not all(
        values.get(key) for key in ("RESEND_API_KEY", "FROM_EMAIL", "COMPANY_EMAIL")
    ):
        raise ValueError(
            "Email delivery requires explicit sender, recipients and API credentials"
        )
    return path


def wait_for_runtime(port, environment):
    last_error = None
    for _ in range(40):
        try:
            health = json.loads(
                run(
                    "curl",
                    "-fsS",
                    "--max-time",
                    "2",
                    f"http://127.0.0.1:{port}/health/",
                )
            )
            if health["status"] == "ok" and (
                environment != "test" or health["emailEnabled"] is False
            ):
                return
        except (
            subprocess.CalledProcessError,
            OSError,
            json.JSONDecodeError,
            KeyError,
            TypeError,
        ) as error:
            last_error = error
        time.sleep(0.25)
    raise RuntimeError("New runtime did not become healthy") from last_error


def verify_site(domain, environment):
    def check():
        for path, expected, marker in [
            ("/es/", "200", "Laguntza"),
            ("/eu/", "200", "Laguntza"),
            ("/__release-missing__/", "404", "missing-page"),
        ]:
            result = run(
                "curl",
                "-sS",
                "--max-time",
                "10",
                "--resolve",
                f"{domain}:443:127.0.0.1",
                "-w",
                "\n%{http_code}",
                f"https://{domain}{path}",
            )
            body, status = result.rsplit("\n", 1)
            if status != expected or marker not in body:
                raise RuntimeError(f"Release check failed for {path}: HTTP {status}")
        headers = run(
            "curl",
            "-sS",
            "-D",
            "-",
            "-o",
            "/dev/null",
            "--max-time",
            "10",
            "--resolve",
            f"{domain}:443:127.0.0.1",
            "-H",
            "Accept-Language: eu",
            f"https://{domain}/",
        ).lower()
        root_valid = "location: /eu/" in headers and "no-store" in headers
        indexing_valid = True
        if environment == "test":
            headers = run(
                "curl",
                "-sSI",
                "--max-time",
                "10",
                "--resolve",
                f"{domain}:443:127.0.0.1",
                f"https://{domain}/es/",
            ).lower()
            indexing_valid = "x-robots-tag: noindex" in headers
        if not (root_valid and indexing_valid):
            raise RuntimeError("Runtime routing or test indexing protection failed")

    # Nginx reload is asynchronous: its old workers can briefly serve the default
    # certificate before the first virtual host for this name becomes active.
    # Retry transport failures too, without disabling certificate validation.
    for attempt in range(10):
        try:
            check()
            return
        except (subprocess.CalledProcessError, RuntimeError):
            if attempt == 9:
                raise
            time.sleep(0.25 * (attempt + 1))


def deploy(environment, sha, bundle):
    if environment not in TARGETS or not re.fullmatch(r"[a-f0-9]{40}", sha):
        raise ValueError("Invalid deployment target or revision")
    domain, root_name, config_name = TARGETS[environment]
    if not (CERTIFICATES / domain / "fullchain.pem").is_file():
        raise ValueError(
            f"Provision a valid certificate for {domain} before deployment"
        )
    root, config = Path(root_name), Path(config_name).resolve()
    original_config = config.read_text() if config.exists() else None
    if original_config and configured_server_names(original_config) - {
        domain,
        f"{domain} www.{domain}",
    }:
        raise ValueError("Refusing to replace a configuration shared with another site")
    env_file = prepare_environment(environment)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S%f")
    release = RELEASES / environment / f"{sha[:12]}-{stamp}"
    client = release / "client"
    try:
        extract_client(bundle / "client.tar.gz", client)
    except Exception:
        shutil.rmtree(release, ignore_errors=True)
        raise
    if (root / "_astro").is_dir():
        for old in (root / "_astro").rglob("*"):
            destination = client / "_astro" / old.relative_to(root / "_astro")
            if old.is_file() and not destination.exists():
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(old, destination)
    run("docker", "load", "--input", str(bundle / "image.tar.gz"))
    image = f"laguntza-web:{sha}"
    name = f"laguntza-{environment}-{stamp}"
    state_file = STATE / f"{environment}.json"
    previous = json.loads(state_file.read_text()) if state_file.exists() else {}
    port = runtime_port(environment, previous)
    if original_config:
        atomic_write(release / "nginx.previous.conf", original_config)
    atomic_write(release / "previous.json", json.dumps(previous) + "\n", 0o600)
    old_root = None
    switched = False
    try:
        legal_env = (
            ["--env-file", str(ENVIRONMENTS / "legal.env")]
            if (ENVIRONMENTS / "legal.env").is_file()
            else []
        )
        run(
            "docker",
            "run",
            "-d",
            "--name",
            name,
            "--restart",
            "unless-stopped",
            "--memory",
            "192m",
            "--memory-swap",
            "256m",
            "--cpus",
            "0.5",
            "--pids-limit",
            "100",
            "--read-only",
            "--tmpfs",
            "/tmp:rw,noexec,nosuid,size=16m",
            "--cap-drop",
            "ALL",
            "--security-opt",
            "no-new-privileges",
            "--log-opt",
            "max-size=5m",
            "--log-opt",
            "max-file=2",
            "--env-file",
            str(env_file),
            *legal_env,
            "-e",
            "NODE_OPTIONS=--max-old-space-size=96",
            "-p",
            f"127.0.0.1:{port}:4321",
            "--user",
            "1000:1000",
            "--entrypoint",
            "/usr/local/bin/node",
            image,
            "./dist/server/entry.mjs",
        )
        wait_for_runtime(port, environment)
        if root.is_symlink():
            old_root = root.resolve()
        elif root.exists():
            old_root = release.parent / f"legacy-{stamp}"
            root.rename(old_root)
        temporary_link = root.with_name(f".{root.name}-{stamp}")
        temporary_link.symlink_to(client)
        temporary_link.replace(root)
        switched = True
        atomic_write(
            config,
            render_nginx(environment, root, port, content_security_policy(client)),
        )
        run("nginx", "-t")
        run("systemctl", "reload", "nginx")
        verify_site(domain, environment)
        atomic_write(
            state_file,
            json.dumps(
                {
                    "sha": sha,
                    "container": name,
                    "image": image,
                    "client": str(client),
                    "port": port,
                },
                indent=2,
            )
            + "\n",
            0o600,
        )
    except Exception:
        if switched:
            root.unlink()
        if old_root and not root.exists():
            root.symlink_to(old_root)
        if original_config is not None:
            atomic_write(config, original_config)
        else:
            config.unlink(missing_ok=True)
        run("nginx", "-t")
        run("systemctl", "reload", "nginx")
        subprocess.run(["docker", "rm", "-f", name], capture_output=True, check=False)
        print("Previous release restored")
        raise
    if previous.get("container"):
        subprocess.run(
            ["docker", "stop", "--timeout", "20", previous["container"]],
            capture_output=True,
            check=False,
        )
        subprocess.run(
            ["docker", "rm", previous["container"]], capture_output=True, check=False
        )
    previous_release = (
        old_root.parent if old_root and old_root.name == "client" else old_root
    )
    try:
        prune_old_releases(
            environment, {release, previous_release}, {image, previous.get("image")}
        )
    except (OSError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
        print(f"Warning: release cleanup failed; deployment is healthy: {error}")
    print(
        f"Deployed {sha} to {environment}; Node bound to loopback:{port}; memory limit 192 MiB"
    )


if __name__ == "__main__":
    deploy(sys.argv[1], sys.argv[2], Path(sys.argv[3]).resolve())
