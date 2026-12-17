import hashlib
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

WORKFLOW_PATH = Path(__file__).parents[1] / '.github/workflows/deploy-server.yml'


def extract_verify_artifact_script(workflow_text):
    match = re.search(
        r'- name: Verify artifact\n(?:[ \t]+.*\n)*?[ \t]+run: \|\n((?:[ \t]{10}.*\n)+)',
        workflow_text,
    )
    if not match:
        raise AssertionError('Verify artifact step with block run script not found')
    return '\n'.join(line[10:] for line in match.group(1).splitlines())


class DeployWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.text = WORKFLOW_PATH.read_text(encoding='utf-8')
        _, jobs_section = self.text.split('\n  build:\n', 1)
        self.build_section, self.deploy_section = jobs_section.split('\n  deploy:\n', 1)

    def test_permissions_and_concurrency_are_scoped_correctly(self):
        top_level = self.text.split('\njobs:\n', 1)[0]
        self.assertIn('permissions:\n  contents: read', top_level)
        self.assertNotIn('\nconcurrency:', top_level)
        self.assertIn(
            '    concurrency:\n'
            "      group: laguntza-${{ inputs.environment || 'test' }}-server\n"
            '      cancel-in-progress: false\n',
            self.deploy_section,
        )
        self.assertNotIn('environment:', self.build_section)

    def test_artifact_retention_is_30_days_with_pinned_actions(self):
        self.assertIn('retention-days: 30', self.build_section)
        self.assertNotIn('retention-days: 3\n', self.build_section)
        for pinned in (
            'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
            'actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1',
            'aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25',
            'actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9',
            'actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333',
        ):
            self.assertIn(pinned, self.text)

    def test_verify_artifact_script_passes_for_valid_bundle(self):
        script = extract_verify_artifact_script(self.text)
        sha = 'a' * 40
        with tempfile.TemporaryDirectory() as runner_temp:
            release_dir = Path(runner_temp) / 'laguntza-release'
            release_dir.mkdir()
            payload = b'release archive bytes'
            (release_dir / 'deployment.tar.gz').write_bytes(payload)
            digest = hashlib.sha256(payload).hexdigest()
            (release_dir / 'deployment.sha256').write_text(f'{digest}  deployment.tar.gz\n', encoding='utf-8')
            env = {
                **os.environ,
                'RUNNER_TEMP': runner_temp,
                'GITHUB_SHA': sha,
                'DOWNLOAD_OUTCOME': 'success',
            }
            result = subprocess.run(['bash', '-e', '-c', script], env=env, capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)

    def test_verify_artifact_script_fails_with_remediation_when_missing_or_download_failed(self):
        script = extract_verify_artifact_script(self.text)
        sha = 'b' * 40
        cases = [
            ('download_failed_no_dir', 'failure', False, False),
            ('missing_tarball', 'success', False, True),
            ('missing_checksum', 'success', True, False),
        ]
        for label, outcome, has_tar, has_sha in cases:
            with self.subTest(label), tempfile.TemporaryDirectory() as runner_temp:
                if has_tar or has_sha:
                    release_dir = Path(runner_temp) / 'laguntza-release'
                    release_dir.mkdir()
                    if has_tar:
                        (release_dir / 'deployment.tar.gz').write_bytes(b'data')
                    if has_sha:
                        (release_dir / 'deployment.sha256').write_text('0' * 64 + '  deployment.tar.gz\n', encoding='utf-8')
                env = {
                    **os.environ,
                    'RUNNER_TEMP': runner_temp,
                    'GITHUB_SHA': sha,
                    'DOWNLOAD_OUTCOME': outcome,
                }
                result = subprocess.run(['bash', '-e', '-c', script], env=env, capture_output=True, text=True)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('Deploy to Server', result.stderr)
                self.assertIn(sha, result.stderr)

    def test_verify_artifact_script_fails_on_checksum_mismatch(self):
        script = extract_verify_artifact_script(self.text)
        sha = 'c' * 40
        with tempfile.TemporaryDirectory() as runner_temp:
            release_dir = Path(runner_temp) / 'laguntza-release'
            release_dir.mkdir()
            (release_dir / 'deployment.tar.gz').write_bytes(b'corrupted')
            (release_dir / 'deployment.sha256').write_text('0' * 64 + '  deployment.tar.gz\n', encoding='utf-8')
            env = {
                **os.environ,
                'RUNNER_TEMP': runner_temp,
                'GITHUB_SHA': sha,
                'DOWNLOAD_OUTCOME': 'success',
            }
            result = subprocess.run(['bash', '-e', '-c', script], env=env, capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
