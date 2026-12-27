# Repository Guidelines

## Verification Commands

Run the same frontend and Python checks locally that CI (`.github/workflows/ci.yml`) and server deployment (`.github/workflows/deploy-server.yml`) execute:

### Frontend and Build Checks

```sh
pnpm run format:check
pnpm run check
pnpm test
pnpm build
pnpm run test:integration
```

### Python Checks (`deploy/` and `tests/`)

```sh
pnpm run lint:python          # ruff check deploy tests
pnpm run format:python:check  # ruff format --check deploy tests
python3 -m unittest discover -s tests -p 'test_*.py'
```

To auto-format Python files locally:

```sh
pnpm run format:python        # ruff format deploy tests
```

## Notes

- Python deployment scripts under `deploy/` are root-owned on the production server. Keep `deploy/publish.py` and `deploy/ssh_dispatch.py` executable (`0755`) to match their `#!/usr/bin/python3 -I` shebangs.
- Ruff configuration lives in `pyproject.toml`. Do not disable Ruff rules with inline `# noqa` comments to silence lint findings.
- Pin all GitHub Actions in `.github/workflows/` by full commit SHA with a version comment.
