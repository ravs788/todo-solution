#!/usr/bin/env bash
# Use already installed, lockfile-matched tooling; installation is a separate setup step.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root/tests-e2e"
export E2E_BACKEND="${1:-${E2E_BACKEND:-csharp}}"
if (( $# )); then shift; fi
[[ "$E2E_BACKEND" == csharp ]] || { echo 'Java is retired. Use csharp; rollback: archive/java-backend' >&2; exit 2; }
[[ -f node_modules/@playwright/test/cli.js ]] || { echo 'Run npm ci in tests-e2e, then npx playwright install.' >&2; exit 2; }
if [[ "${E2E_ACTIVE_ONLY:-false}" == true ]]; then
  [[ "$E2E_BACKEND" == csharp ]] || { echo 'Active-only applies to the C# preview.' >&2; exit 2; }
  echo 'C# PREVIEW: C11 recovery is deferred; @recovery cases explicitly excluded.'
fi
echo "Testing $E2E_BACKEND in headed mode; API override: ${E2E_API_BASE_URL:-backend default}"
exec node node_modules/@playwright/test/cli.js test --headed "$@"
