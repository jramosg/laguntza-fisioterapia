import importlib.util
import io
import json
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location(
    "gate", Path(__file__).parents[1] / "deploy/publish.py"
)
gate = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(gate)


def archive(path, files):
    with tarfile.open(path, "w:gz") as bundle:
        for name, content in files.items():
            info = tarfile.TarInfo(name)
            info.size = len(content)
            bundle.addfile(info, io.BytesIO(content))


class PublicationGateTests(unittest.TestCase):
    def test_scoped_identities_cannot_cross_environments_restore_mail_or_inject_revision(
        self,
    ):
        gate.authorize("laguntza-test-deploy", "test", "a" * 40)
        gate.authorize("laguntza-production-deploy", "production", "a" * 40)
        for user, environment, sha in [
            ("laguntza-test-deploy", "production", "a" * 40),
            ("laguntza-test-deploy", "mail", "a" * 40),
            ("laguntza-production-deploy", "test", "a" * 40),
            ("laguntza-production-deploy", "mail", "a" * 40),
            ("root", "test", "a" * 40),
            ("laguntza-test-deploy", "test", "a" * 40 + ";id"),
        ]:
            with self.assertRaises(ValueError):
                gate.authorize(user, environment, sha)

    def test_bundle_rejects_uploaded_python_code_and_traversal(self):
        with tempfile.TemporaryDirectory() as directory:
            directory = Path(directory)
            for name in ["release.py", "../image.tar.gz", "/etc/laguntza/test.env"]:
                source = directory / "bundle.tar.gz"
                archive(source, {name: b"not allowed"})
                with self.assertRaises(ValueError):
                    gate.extract_bundle(source, directory)

    def test_image_cannot_replace_another_project_tag(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "image.tar.gz"
            archive(
                source,
                {
                    "manifest.json": json.dumps(
                        [{"RepoTags": ["other-project:latest"]}]
                    ).encode()
                },
            )
            with self.assertRaises(ValueError):
                gate.validate_image(source, "a" * 40)
            archive(
                source,
                {
                    "manifest.json": json.dumps(
                        [{"RepoTags": ["laguntza-web:" + "a" * 40]}]
                    ).encode()
                },
            )
            gate.validate_image(source, "a" * 40)

    def test_image_cannot_request_anonymous_volumes(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "image.tar.gz"
            manifest = [
                {"RepoTags": ["laguntza-web:" + "a" * 40], "Config": "config.json"}
            ]
            archive(
                source,
                {
                    "manifest.json": json.dumps(manifest).encode(),
                    "config.json": json.dumps(
                        {"config": {"Volumes": {"/data": {}}}}
                    ).encode(),
                },
            )
            with self.assertRaises(ValueError):
                gate.validate_image(source, "a" * 40)

    def test_client_validation_bounds_size_file_count_and_member_safety(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            valid = base / "valid.tar.gz"
            archive(
                valid,
                {"es/index.html": b"ok", "eu/index.html": b"ok", "404.html": b"ok"},
            )
            gate.validate_client(valid)

            oversized = base / "oversized.tar.gz"
            archive(oversized, {"pad.txt": b"x" * 2048})
            with (
                patch.object(gate, "MAX_CLIENT", 1024),
                self.assertRaises(ValueError),
            ):
                gate.validate_client(oversized)

            many = base / "many.tar.gz"
            archive(many, {f"file-{index}.txt": b"a" for index in range(4)})
            with (
                patch.object(gate, "MAX_CLIENT_FILES", 3),
                self.assertRaises(ValueError),
            ):
                gate.validate_client(many)

            for label, member_type, name, linkname in [
                ("symlink", tarfile.SYMTYPE, "es/link", "/etc/passwd"),
                ("hardlink", tarfile.LNKTYPE, "es/hard", "es/index.html"),
                ("device", tarfile.CHRTYPE, "devnull", ""),
                ("absolute", tarfile.REGTYPE, "/etc/evil", ""),
                ("traversal", tarfile.REGTYPE, "../escape.txt", ""),
            ]:
                source = base / f"{label}.tar.gz"
                with tarfile.open(source, "w:gz") as bundle:
                    info = tarfile.TarInfo(name)
                    info.type = member_type
                    info.linkname = linkname
                    if member_type == tarfile.REGTYPE:
                        info.size = 4
                        bundle.addfile(info, io.BytesIO(b"evil"))
                    else:
                        bundle.addfile(info)
                with self.assertRaises(ValueError):
                    gate.validate_client(source)

            uncompressed = base / "plain.tar"
            with tarfile.open(uncompressed, "w:") as bundle:
                info = tarfile.TarInfo("es/index.html")
                info.size = 2
                bundle.addfile(info, io.BytesIO(b"ok"))
            with self.assertRaises(tarfile.ReadError):
                gate.validate_client(uncompressed)
