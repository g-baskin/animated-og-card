#!/usr/bin/env bash
# Lint, format and type checks. Read-only: never rewrites files.
set -euo pipefail
cd "$(dirname "$0")/.."
shellcheck -S warning scripts/*.sh
ruff check scripts
ruff format --check scripts
mypy --ignore-missing-imports scripts/*.py
