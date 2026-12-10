#!/usr/bin/env bash
# Run the bounded native pilot. Restore the backend local tool before first use.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
command -v python3 >/dev/null || { echo 'Python 3 is required to validate mutation reports.' >&2; exit 2; }
mkdir -p "$repo_root/artifacts/mutation/backend"
run_dir="$(mktemp -d "$repo_root/artifacts/mutation/backend/run.XXXXXX")"
# Preserve the tool's exit status even if local reporting is unavailable.
trap 'result=$?; python3 -B "$repo_root/sh-scripts/quality_local.py" --mutation-directory "$run_dir" --layer backend --exit-code "$result" || true' EXIT
cd "$repo_root/todo-backend/tests/TodoBackend.Tests"
echo "Native mutation pilot uses Stryker.NET preview MTP; normal dotnet test remains VSTest."
dotnet stryker --config-file stryker-config.json --skip-version-check --log-to-file "$@" --output "$run_dir"
MUTATION_INVOCATION_HASH="$(python3 -c 'import hashlib, sys; print(hashlib.sha256("\0".join(sys.argv[1:]).encode()).hexdigest())' "$@")" \
  python3 "$repo_root/sh-scripts/check_mutation_report.py" "$run_dir" --require-killed --layer backend
