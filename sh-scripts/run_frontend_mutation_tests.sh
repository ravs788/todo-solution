#!/usr/bin/env bash
# Run the bounded hook pilot using installed, lockfile-matched tooling.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
command -v python3 >/dev/null || { echo 'Python 3 is required to validate mutation reports.' >&2; exit 2; }
cd "$repo_root/todo-frontend"
[[ -f node_modules/@stryker-mutator/core/bin/stryker.js ]] || { echo 'Run npm ci in todo-frontend first.' >&2; exit 2; }
mkdir -p "$repo_root/artifacts/mutation/frontend"
run_dir="$(mktemp -d "$repo_root/artifacts/mutation/frontend/run.XXXXXX")"
# Preserve the tool's exit status even if local reporting is unavailable.
trap 'result=$?; python3 -B "$repo_root/sh-scripts/quality_local.py" --mutation-directory "$run_dir" --layer frontend --exit-code "$result" || true' EXIT
MUTATION_REPORT_DIR="$run_dir" bash "$repo_root/sh-scripts/with_node.sh" node node_modules/@stryker-mutator/core/bin/stryker.js run stryker.config.mjs "$@"
MUTATION_INVOCATION_HASH="$(python3 -c 'import hashlib, sys; print(hashlib.sha256("\0".join(sys.argv[1:]).encode()).hexdigest())' "$@")" \
  python3 "$repo_root/sh-scripts/check_mutation_report.py" "$run_dir" --require-killed --layer frontend
