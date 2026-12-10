#!/usr/bin/env bash
# Run the bounded hook pilot using installed, lockfile-matched tooling.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
command -v python3 >/dev/null || { echo 'Python 3 is required to validate mutation reports.' >&2; exit 2; }
cd "$repo_root/todo-frontend"
[[ -f node_modules/@stryker-mutator/core/bin/stryker.js ]] || { echo 'Run npm ci in todo-frontend first.' >&2; exit 2; }
mkdir -p "$repo_root/artifacts/mutation/frontend"
run_dir="$(mktemp -d "$repo_root/artifacts/mutation/frontend/run.XXXXXX")"
MUTATION_REPORT_DIR="$run_dir" bash "$repo_root/sh-scripts/with_node.sh" node node_modules/@stryker-mutator/core/bin/stryker.js run stryker.config.mjs "$@"
python3 "$repo_root/sh-scripts/check_mutation_report.py" "$run_dir" --require-killed
