import hashlib
import os
import re
import stat
import subprocess
import tempfile
import textwrap
import unittest
from pathlib import Path

WORKFLOW_PATH = Path(__file__).parents[1] / ".github/workflows/deploy-server.yml"


def split_workflow_sections(text: str) -> tuple[str, str, str]:
    jobs_match = re.search(r"^jobs:\s*$", text, re.MULTILINE)
    if not jobs_match:
        raise AssertionError("Missing jobs section")
    top_level = text[: jobs_match.start()]
    build_match = re.search(r"^  build:\s*$", text, re.MULTILINE)
    deploy_match = re.search(r"^  deploy:\s*$", text, re.MULTILINE)
    if (
        not build_match
        or not deploy_match
        or deploy_match.start() <= build_match.start()
    ):
        raise AssertionError("Missing build or deploy job")
    return (
        top_level,
        text[build_match.start() : deploy_match.start()],
        text[deploy_match.start() :],
    )


def extract_permissions(section: str, indent: int) -> dict[str, str]:
    prefix = " " * indent
    match = re.search(
        rf"^{prefix}permissions:\n((?:{prefix}  [^\n]+\n?)+)", section, re.MULTILINE
    )
    if not match:
        return {}
    perms: dict[str, str] = {}
    for line in match.group(1).splitlines():
        key, value = line.strip().split(":", 1)
        perms[key.strip()] = value.strip()
    return perms


def extract_verify_attestation_script(deploy_section: str) -> str:
    match = re.search(
        r"      - name: Verify build provenance attestation\n"
        r"(?:        [^\n]+\n)+?"
        r"        run: \|\n"
        r"((?:          [^\n]+\n)+)",
        deploy_section,
    )
    if not match:
        raise AssertionError("Missing Verify build provenance attestation step")
    return textwrap.dedent(match.group(1))


class DeployAttestationTests(unittest.TestCase):
    def setUp(self) -> None:
        self.workflow = WORKFLOW_PATH.read_text(encoding="utf-8")
        self.top_level, self.build_job, self.deploy_job = split_workflow_sections(
            self.workflow
        )

    def test_permissions_are_least_privilege_and_job_scoped(self) -> None:
        self.assertEqual(extract_permissions(self.top_level, 0), {"contents": "read"})
        self.assertEqual(
            extract_permissions(self.build_job, 4),
            {
                "contents": "read",
                "id-token": "write",
                "attestations": "write",
            },
        )
        self.assertEqual(
            extract_permissions(self.deploy_job, 4),
            {
                "contents": "read",
                "attestations": "read",
            },
        )

    def test_build_job_attests_deployment_archive_after_trivy_and_before_upload(
        self,
    ) -> None:
        trivy_idx = self.build_job.index("uses: aquasecurity/trivy-action@")
        attest_match = re.search(
            r"uses: actions/attest-build-provenance@([0-9a-f]{40})\b",
            self.build_job,
        )
        self.assertIsNotNone(
            attest_match,
            "actions/attest-build-provenance must be pinned to a 40-char SHA",
        )
        upload_idx = self.build_job.index("uses: actions/upload-artifact@")

        self.assertLess(trivy_idx, attest_match.start())
        self.assertLess(attest_match.end(), upload_idx)
        attest_block = self.build_job[attest_match.start() : upload_idx]
        self.assertIn("subject-path: deployment.tar.gz", attest_block)

    def test_deploy_job_verifies_attestation_after_checksum_and_before_ssh(
        self,
    ) -> None:
        checksum_idx = self.deploy_job.index("sha256sum --check deployment.sha256")
        verify_idx = self.deploy_job.index("Verify build provenance attestation")
        ssh_key_idx = self.deploy_job.index("SERVER_SSH_KEY")
        ssh_cmd_idx = self.deploy_job.index("ssh -T ")

        self.assertLess(checksum_idx, verify_idx)
        self.assertLess(verify_idx, ssh_key_idx)
        self.assertLess(ssh_key_idx, ssh_cmd_idx)

        verify_block = self.deploy_job[verify_idx:ssh_key_idx]
        self.assertIn(
            "working-directory: ${{ runner.temp }}/laguntza-release", verify_block
        )
        self.assertIn("GH_TOKEN: ${{ github.token }}", verify_block)

    def test_verify_attestation_script_enforces_flags_and_blocks_tampered_archive(
        self,
    ) -> None:
        script = extract_verify_attestation_script(self.deploy_job)
        with tempfile.TemporaryDirectory() as directory:
            workdir = Path(directory)
            archive = workdir / "deployment.tar.gz"
            archive.write_bytes(b"authentic-archive-bytes")
            expected_digest = hashlib.sha256(archive.read_bytes()).hexdigest()

            bin_dir = workdir / "bin"
            bin_dir.mkdir()
            args_log = workdir / "gh-args.txt"
            stub_gh = bin_dir / "gh"
            stub_gh.write_text(
                f"""#!/bin/sh
set -eu
printf '%s\\n' "$@" > "{args_log}"
actual=$(sha256sum "$3" | awk '{{print $1}}')
if [ "$actual" != "{expected_digest}" ]; then
  echo "attestation digest mismatch" >&2
  exit 1
fi
""",
                encoding="utf-8",
            )
            stub_gh.chmod(stub_gh.stat().st_mode | stat.S_IXUSR)

            base_env = {
                "PATH": f"{bin_dir}:{os.environ.get('PATH', '')}",
                "GH_TOKEN": "test-token",
            }

            # Test deployment succeeds without --source-ref
            test_run = subprocess.run(
                ["bash", "-euo", "pipefail", "-c", script],
                cwd=workdir,
                env={**base_env, "TARGET_ENV": "test"},
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(test_run.returncode, 0, test_run.stderr)
            self.assertEqual(
                args_log.read_text(encoding="utf-8").splitlines(),
                [
                    "attestation",
                    "verify",
                    "deployment.tar.gz",
                    "--repo",
                    "jramosg/laguntza-fisioterapia",
                    "--signer-workflow",
                    "jramosg/laguntza-fisioterapia/.github/workflows/deploy-server.yml",
                ],
            )

            # Production deployment enforces --source-ref refs/heads/master
            prod_run = subprocess.run(
                ["bash", "-euo", "pipefail", "-c", script],
                cwd=workdir,
                env={**base_env, "TARGET_ENV": "production"},
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(prod_run.returncode, 0, prod_run.stderr)
            self.assertEqual(
                args_log.read_text(encoding="utf-8").splitlines(),
                [
                    "attestation",
                    "verify",
                    "deployment.tar.gz",
                    "--repo",
                    "jramosg/laguntza-fisioterapia",
                    "--signer-workflow",
                    "jramosg/laguntza-fisioterapia/.github/workflows/deploy-server.yml",
                    "--source-ref",
                    "refs/heads/master",
                ],
            )

            # Negative test: tampered archive fails with non-zero exit code
            archive.write_bytes(b"tampered-archive-bytes")
            tampered_run = subprocess.run(
                ["bash", "-euo", "pipefail", "-c", script],
                cwd=workdir,
                env={**base_env, "TARGET_ENV": "test"},
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(tampered_run.returncode, 0)

            # Invalid TARGET_ENV fails closed before invoking gh
            args_log.unlink()
            invalid_run = subprocess.run(
                ["bash", "-euo", "pipefail", "-c", script],
                cwd=workdir,
                env={**base_env, "TARGET_ENV": "staging"},
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(invalid_run.returncode, 0)
            self.assertFalse(args_log.exists())


if __name__ == "__main__":
    unittest.main()
