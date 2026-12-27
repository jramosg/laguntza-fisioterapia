import base64
import hashlib
import importlib.util
import io
import json
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location(
    "deployment", Path(__file__).parents[1] / "deploy/release.py"
)
deployment = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(deployment)


class DeploymentTests(unittest.TestCase):
    def test_virtual_host_guard_ignores_server_name_variables_and_still_detects_other_sites(
        self,
    ):
        config = "limit_conn_zone $server_name zone=laguntza_mail_connections:1m;\nserver { server_name test.laguntzafisioterapia.com; }"
        self.assertEqual(
            deployment.configured_server_names(config),
            {"test.laguntzafisioterapia.com"},
        )
        self.assertEqual(
            deployment.configured_server_names(
                config + "\nserver { server_name other.example; }"
            ),
            {"test.laguntzafisioterapia.com", "other.example"},
        )

    def test_production_requires_explicit_configuration_without_reading_legacy_credentials(
        self,
    ):
        with tempfile.TemporaryDirectory() as directory:
            settings = Path(directory) / "production.env"
            with (
                patch.object(deployment, "ENVIRONMENTS", Path(directory)),
                patch.object(deployment, "run") as command,
            ):
                with self.assertRaisesRegex(ValueError, "Configure"):
                    deployment.prepare_environment("production")
                self.assertFalse(settings.exists())
                settings.write_text(
                    "EMAIL_ENABLED=true\nRESEND_API_KEY=mock-key\nFROM_EMAIL=clinic@example.com\nCOMPANY_EMAIL=office@example.com\n"
                )
                self.assertEqual(deployment.prepare_environment("production"), settings)
                command.assert_not_called()

    def test_test_configuration_cannot_enable_delivery_and_enabled_delivery_requires_settings(
        self,
    ):
        with (
            tempfile.TemporaryDirectory() as directory,
            patch.object(deployment, "ENVIRONMENTS", Path(directory)),
        ):
            settings = deployment.prepare_environment("test")
            self.assertEqual(settings.read_text(), "EMAIL_ENABLED=false\n")
            self.assertEqual(settings.stat().st_mode & 0o777, 0o600)
            settings.write_text("EMAIL_ENABLED=true\n")
            with self.assertRaisesRegex(ValueError, "Test must"):
                deployment.prepare_environment("test")
            (Path(directory) / "production.env").write_text("EMAIL_ENABLED=true\n")
            with self.assertRaisesRegex(ValueError, "explicit sender"):
                deployment.prepare_environment("production")

    def test_csp_hashes_executable_scripts_without_allowing_inline_execution(self):
        with tempfile.TemporaryDirectory() as directory:
            client = Path(directory)
            script = "document.documentElement.dataset.theme='dark';"
            (client / "index.html").write_text(
                f'<script>{script}</script><script type="application/ld+json">{{}}</script>'
            )
            policy = deployment.content_security_policy(client)
            digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
            script_policy = next(
                part for part in policy.split("; ") if part.startswith("script-src ")
            )
            self.assertIn("'sha256-" + digest + "'", script_policy)
            self.assertNotIn("unsafe-inline", script_policy)
            self.assertNotIn("unsafe-eval", policy)
            self.assertIn("frame-ancestors 'none'", policy)
            self.assertIn("form-action 'self'", policy)
            self.assertIn("https://tile.openstreetmap.org", policy)

    def test_test_host_keeps_static_pages_and_proxies_only_runtime_routes(self):
        config = deployment.render_nginx(
            "test", "/var/www/laguntza-fisioterapia", 32100
        )
        self.assertIn("location = / {", config)
        self.assertIn("location ^~ /_actions/", config)
        self.assertIn("proxy_pass http://127.0.0.1:32100;", config)
        self.assertIn("try_files $uri $uri/ =404;", config)
        self.assertIn('X-Robots-Tag "noindex, nofollow" always', config)
        self.assertIn("proxy_set_header X-Forwarded-For $remote_addr;", config)
        self.assertIn("location ^~ /api/ { return 404; }", config)
        self.assertNotIn("/api/contact-form", config)
        self.assertIn("limit_req zone=laguntza_test_actions burst=10 nodelay;", config)
        self.assertIn("limit_req_status 429;", config)
        self.assertIn("Content-Security-Policy", config)

    def test_production_is_indexable_and_canonicalizes_www(self):
        config = deployment.render_nginx(
            "production", "/var/www/laguntza-fisioterapia-production", 32101
        )
        self.assertNotIn("noindex", config)
        self.assertNotIn("127.0.0.1:3000", config)
        self.assertIn("www.laguntzafisioterapia.com", config)
        self.assertIn(
            "return 301 https://laguntzafisioterapia.com$request_uri;", config
        )

    def test_failed_verification_restores_config_static_root_and_old_container(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            root = base / "site"
            root.mkdir()
            (root / "old.html").write_text("old")
            config = base / "nginx.conf"
            original = "server { server_name test.laguntzafisioterapia.com; }"
            config.write_text(original)
            certificates = base / "certificates/test.laguntzafisioterapia.com"
            certificates.mkdir(parents=True)
            (certificates / "fullchain.pem").write_text("public certificate")
            bundle = base / "bundle"
            bundle.mkdir()
            with tarfile.open(bundle / "client.tar.gz", "w:gz") as archive:
                for name in ("es/index.html", "eu/index.html", "404.html"):
                    content = b"new static page"
                    item = tarfile.TarInfo(name)
                    item.size = len(content)
                    archive.addfile(item, io.BytesIO(content))
            state = base / "state"
            state.mkdir()
            (state / "test.json").write_text(json.dumps({"container": "old-runtime"}))
            with (
                patch.object(
                    deployment,
                    "TARGETS",
                    {"test": ("test.laguntzafisioterapia.com", str(root), str(config))},
                ),
                patch.object(deployment, "CERTIFICATES", base / "certificates"),
                patch.object(deployment, "STATE", state),
                patch.object(deployment, "RELEASES", base / "releases"),
                patch.object(
                    deployment, "prepare_environment", return_value=base / "test.env"
                ),
                patch.object(deployment, "run", return_value="") as run,
                patch.object(deployment, "wait_for_runtime"),
                patch.object(
                    deployment, "verify_site", side_effect=RuntimeError("failed check")
                ),
                patch.object(deployment.subprocess, "run") as cleanup,
            ):
                with self.assertRaisesRegex(RuntimeError, "failed check"):
                    deployment.deploy("test", "a" * 40, bundle)
                self.assertEqual(config.read_text(), original)
                self.assertEqual((root / "old.html").read_text(), "old")
                self.assertEqual(
                    json.loads((state / "test.json").read_text())["container"],
                    "old-runtime",
                )
                self.assertNotIn("old-runtime", str(cleanup.call_args_list))
                docker_run = next(
                    call.args
                    for call in run.call_args_list
                    if call.args[:2] == ("docker", "run")
                )
                self.assertIn("127.0.0.1:4410:4321", docker_run)

    def test_pruning_keeps_rollback_releases_and_images_in_use(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            releases, state = base / "releases", base / "state"
            for name in ("current", "previous", "older", "legacy-1"):
                (releases / "test" / name / "client").mkdir(parents=True)
            (releases / "production" / "other").mkdir(parents=True)
            state.mkdir()
            (state / "production.json").write_text(
                json.dumps({"image": "laguntza-web:prod"})
            )
            listed = "laguntza-web:new\nlaguntza-web:prev\nlaguntza-web:prod\nlaguntza-web:used\nlaguntza-web:old\n"

            def command(*args):
                if args[:2] == ("docker", "ps"):
                    return "laguntza-web:used\nnginx:alpine\n"
                return listed

            with (
                patch.object(deployment, "RELEASES", releases),
                patch.object(deployment, "STATE", state),
                patch.object(deployment, "run", side_effect=command),
                patch.object(deployment.subprocess, "run") as remove,
            ):
                deployment.prune_old_releases(
                    "test",
                    {releases / "test" / "current", releases / "test" / "previous"},
                    {"laguntza-web:new", "laguntza-web:prev"},
                )
            self.assertEqual(
                sorted(p.name for p in (releases / "test").iterdir()),
                ["current", "previous"],
            )
            self.assertTrue((releases / "production" / "other").is_dir())
            removed = [call.args[0] for call in remove.call_args_list]
            self.assertEqual(removed, [["docker", "image", "rm", "laguntza-web:old"]])

    def test_successful_release_prunes_without_failing_on_cleanup_errors(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            releases = base / "releases"
            previous_client = releases / "test" / "previous-release" / "client"
            previous_client.mkdir(parents=True)
            root = base / "site"
            root.symlink_to(previous_client)
            config = base / "nginx.conf"
            config.write_text("server { server_name test.laguntzafisioterapia.com; }")
            certificates = base / "certificates/test.laguntzafisioterapia.com"
            certificates.mkdir(parents=True)
            (certificates / "fullchain.pem").write_text("public certificate")
            bundle = base / "bundle"
            bundle.mkdir()
            with tarfile.open(bundle / "client.tar.gz", "w:gz") as archive:
                for name in ("es/index.html", "eu/index.html", "404.html"):
                    item = tarfile.TarInfo(name)
                    item.size = 3
                    archive.addfile(item, io.BytesIO(b"new"))
            state = base / "state"
            state.mkdir()
            (state / "test.json").write_text(
                json.dumps(
                    {
                        "container": "old-runtime",
                        "image": "laguntza-web:old",
                        "port": 4410,
                    }
                )
            )
            with (
                patch.object(
                    deployment,
                    "TARGETS",
                    {"test": ("test.laguntzafisioterapia.com", str(root), str(config))},
                ),
                patch.object(deployment, "CERTIFICATES", base / "certificates"),
                patch.object(deployment, "STATE", state),
                patch.object(deployment, "RELEASES", releases),
                patch.object(
                    deployment, "prepare_environment", return_value=base / "test.env"
                ),
                patch.object(deployment, "run", return_value=""),
                patch.object(deployment, "wait_for_runtime"),
                patch.object(deployment, "verify_site"),
                patch.object(
                    deployment,
                    "content_security_policy",
                    return_value="default-src 'self'",
                ),
                patch.object(deployment.subprocess, "run"),
                patch.object(
                    deployment, "prune_old_releases", side_effect=OSError("busy")
                ) as prune,
            ):
                deployment.deploy("test", "b" * 40, bundle)
            environment, kept_releases, kept_images = prune.call_args.args
            self.assertEqual(environment, "test")
            kept = {path.resolve() for path in kept_releases}
            self.assertIn(previous_client.parent.resolve(), kept)
            self.assertIn(root.resolve().parent, kept)
            self.assertEqual(
                kept_images, {"laguntza-web:" + "b" * 40, "laguntza-web:old"}
            )
            self.assertEqual(
                json.loads((state / "test.json").read_text())["port"], 4411
            )

    def test_runtime_alternates_between_fixed_ports(self):
        self.assertEqual(deployment.runtime_port("test", {}), 4410)
        self.assertEqual(deployment.runtime_port("test", {"port": 32776}), 4410)
        self.assertEqual(deployment.runtime_port("test", {"port": 4410}), 4411)
        self.assertEqual(deployment.runtime_port("test", {"port": 4411}), 4410)
        self.assertEqual(deployment.runtime_port("production", {"port": 4420}), 4421)

    def test_verification_waits_for_the_new_https_virtual_host_after_reload(self):
        failure = deployment.subprocess.CalledProcessError(60, ("curl",))
        replies = [
            failure,
            "Laguntza\n200",
            "Laguntza\n200",
            "missing-page\n404",
            "Location: /eu/\nCache-Control: private, no-store\n",
        ]
        with (
            patch.object(deployment, "run", side_effect=replies) as command,
            patch.object(deployment.time, "sleep") as sleep,
        ):
            deployment.verify_site("laguntzafisioterapia.com", "production")
        self.assertEqual(command.call_count, 5)
        sleep.assert_called_once_with(0.25)
        for call in command.call_args_list:
            self.assertNotIn("-k", call.args)
            self.assertNotIn("--insecure", call.args)

    def test_verification_rejects_a_persistently_invalid_certificate(self):
        failure = deployment.subprocess.CalledProcessError(60, ("curl",))
        with (
            patch.object(deployment, "run", side_effect=failure) as command,
            patch.object(deployment.time, "sleep"),
            self.assertRaises(deployment.subprocess.CalledProcessError),
        ):
            deployment.verify_site("laguntzafisioterapia.com", "production")
        self.assertEqual(command.call_count, 10)

    def test_verification_rejects_a_persistently_incorrect_page(self):
        with (
            patch.object(deployment, "run", return_value="wrong site\n200") as command,
            patch.object(deployment.time, "sleep"),
            self.assertRaisesRegex(RuntimeError, "Release check failed"),
        ):
            deployment.verify_site("laguntzafisioterapia.com", "production")
        self.assertEqual(command.call_count, 10)

    def test_extract_client_rejects_oversized_and_excess_file_count_without_writing(
        self,
    ):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            oversized = base / "oversized.tar.gz"
            with tarfile.open(oversized, "w:gz") as archive:
                payload = b"x" * 2048
                item = tarfile.TarInfo("pad.txt")
                item.size = len(payload)
                archive.addfile(item, io.BytesIO(payload))
            dest_size = base / "dest-size"
            with (
                patch.object(deployment, "MAX_CLIENT", 1024),
                self.assertRaisesRegex(ValueError, "size or file count"),
            ):
                deployment.extract_client(oversized, dest_size)
            self.assertFalse(dest_size.exists())

            many_files = base / "many.tar.gz"
            with tarfile.open(many_files, "w:gz") as archive:
                for index in range(4):
                    item = tarfile.TarInfo(f"file-{index}.txt")
                    item.size = 1
                    archive.addfile(item, io.BytesIO(b"a"))
            dest_count = base / "dest-count"
            with (
                patch.object(deployment, "MAX_CLIENT_FILES", 3),
                self.assertRaisesRegex(ValueError, "size or file count"),
            ):
                deployment.extract_client(many_files, dest_count)
            self.assertFalse(dest_count.exists())

    def test_extract_client_rejects_unsafe_members_and_cleans_up_on_missing_pages(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            unsafe_cases = [
                ("symlink", tarfile.SYMTYPE, "es/link", "/etc/passwd"),
                ("hardlink", tarfile.LNKTYPE, "es/hard", "es/index.html"),
                ("device", tarfile.CHRTYPE, "devnull", ""),
                ("absolute", tarfile.REGTYPE, "/etc/evil", ""),
                ("traversal", tarfile.REGTYPE, "../escape.txt", ""),
            ]
            for label, member_type, name, linkname in unsafe_cases:
                source = base / f"{label}.tar.gz"
                with tarfile.open(source, "w:gz") as archive:
                    item = tarfile.TarInfo(name)
                    item.type = member_type
                    item.linkname = linkname
                    if member_type == tarfile.REGTYPE:
                        item.size = 4
                        archive.addfile(item, io.BytesIO(b"evil"))
                    else:
                        archive.addfile(item)
                dest = base / f"dest-{label}"
                with self.assertRaisesRegex(
                    ValueError, "Invalid static archive member"
                ):
                    deployment.extract_client(source, dest)
                self.assertFalse(dest.exists())

            world_writable = base / "world-writable.tar.gz"
            with tarfile.open(world_writable, "w:gz") as archive:
                item = tarfile.TarInfo("world_writable.txt")
                item.mode = 0o666
                item.size = 4
                archive.addfile(item, io.BytesIO(b"data"))
            dest_mode = base / "dest-mode"
            with self.assertRaisesRegex(ValueError, "Missing required page"):
                deployment.extract_client(world_writable, dest_mode)
            self.assertFalse(dest_mode.exists())
            self.assertFalse((dest_mode / "world_writable.txt").exists())

    def test_extract_client_normalizes_permissions_for_valid_dot_prefixed_archive(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            source = base / "valid.tar.gz"
            with tarfile.open(source, "w:gz") as archive:
                for directory_name in (".", "./es", "./eu"):
                    dir_item = tarfile.TarInfo(directory_name)
                    dir_item.type = tarfile.DIRTYPE
                    dir_item.mode = 0o777
                    archive.addfile(dir_item)
                for file_name in ("./es/index.html", "./eu/index.html", "./404.html"):
                    file_item = tarfile.TarInfo(file_name)
                    file_item.mode = 0o666
                    file_item.size = 2
                    archive.addfile(file_item, io.BytesIO(b"ok"))
            dest = base / "client"
            deployment.extract_client(source, dest)
            self.assertEqual(dest.stat().st_mode & 0o777, 0o755)
            self.assertEqual((dest / "es").stat().st_mode & 0o777, 0o755)
            self.assertEqual((dest / "es/index.html").stat().st_mode & 0o777, 0o644)

    def test_deploy_cleans_up_parent_release_directory_when_extract_client_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            root = base / "site"
            root.mkdir()
            config = base / "nginx.conf"
            config.write_text("server { server_name test.laguntzafisioterapia.com; }")
            certificates = base / "certificates/test.laguntzafisioterapia.com"
            certificates.mkdir(parents=True)
            (certificates / "fullchain.pem").write_text("public certificate")
            bundle = base / "bundle"
            bundle.mkdir()
            with tarfile.open(bundle / "client.tar.gz", "w:gz") as archive:
                item = tarfile.TarInfo("only.txt")
                item.size = 4
                archive.addfile(item, io.BytesIO(b"oops"))
            releases = base / "releases"
            with (
                patch.object(
                    deployment,
                    "TARGETS",
                    {"test": ("test.laguntzafisioterapia.com", str(root), str(config))},
                ),
                patch.object(deployment, "CERTIFICATES", base / "certificates"),
                patch.object(deployment, "RELEASES", releases),
                patch.object(
                    deployment, "prepare_environment", return_value=base / "test.env"
                ),
                self.assertRaisesRegex(ValueError, "Missing required page"),
            ):
                deployment.deploy("test", "c" * 40, bundle)
            test_releases = releases / "test"
            self.assertEqual(
                list(test_releases.iterdir()) if test_releases.exists() else [], []
            )

    def test_deploy_preserves_previous_hashed_astro_assets_across_releases(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            releases = base / "releases"
            previous_client = releases / "production" / "previous-release" / "client"
            (previous_client / "_astro").mkdir(parents=True)
            (previous_client / "_astro" / "kristala-frentez.OLDHASH.jpg").write_bytes(
                b"old-clinic-image"
            )
            (previous_client / "_astro" / "shared.SAMEHASH.jpg").write_bytes(
                b"stale-copy"
            )
            root = base / "site"
            root.symlink_to(previous_client)
            config = base / "nginx.conf"
            config.write_text("server { server_name laguntzafisioterapia.com; }")
            certificates = base / "certificates/laguntzafisioterapia.com"
            certificates.mkdir(parents=True)
            (certificates / "fullchain.pem").write_text("public certificate")
            bundle = base / "bundle"
            bundle.mkdir()
            with tarfile.open(bundle / "client.tar.gz", "w:gz") as archive:
                for name, content in (
                    ("es/index.html", b"new"),
                    ("eu/index.html", b"new"),
                    ("404.html", b"new"),
                    ("_astro/kristala-frentez.NEWHASH.jpg", b"new-clinic-image"),
                    ("_astro/shared.SAMEHASH.jpg", b"fresh-copy"),
                ):
                    item = tarfile.TarInfo(name)
                    item.size = len(content)
                    archive.addfile(item, io.BytesIO(content))
            state = base / "state"
            state.mkdir()
            with (
                patch.object(
                    deployment,
                    "TARGETS",
                    {
                        "production": (
                            "laguntzafisioterapia.com",
                            str(root),
                            str(config),
                        )
                    },
                ),
                patch.object(deployment, "CERTIFICATES", base / "certificates"),
                patch.object(deployment, "STATE", state),
                patch.object(deployment, "RELEASES", releases),
                patch.object(
                    deployment,
                    "prepare_environment",
                    return_value=base / "production.env",
                ),
                patch.object(deployment, "run", return_value=""),
                patch.object(deployment, "wait_for_runtime"),
                patch.object(deployment, "verify_site"),
                patch.object(
                    deployment,
                    "content_security_policy",
                    return_value="default-src 'self'",
                ),
                patch.object(deployment.subprocess, "run"),
                patch.object(deployment, "prune_old_releases"),
            ):
                deployment.deploy("production", "c" * 40, bundle)
            self.assertEqual(
                (root / "_astro" / "kristala-frentez.OLDHASH.jpg").read_bytes(),
                b"old-clinic-image",
            )
            self.assertEqual(
                (root / "_astro" / "kristala-frentez.NEWHASH.jpg").read_bytes(),
                b"new-clinic-image",
            )
            self.assertEqual(
                (root / "_astro" / "shared.SAMEHASH.jpg").read_bytes(),
                b"fresh-copy",
            )
            nginx_conf = config.read_text()
            self.assertIn("location = /es/legal/", nginx_conf)
            self.assertIn("location = /eu/legal/", nginx_conf)
            self.assertIn(
                "location ^~ /_astro/ { expires 1y; try_files $uri =404; }",
                nginx_conf,
            )
