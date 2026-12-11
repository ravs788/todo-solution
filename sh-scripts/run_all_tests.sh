#!/usr/bin/env bash
# C# and Jest by default. Use --full for the entire local test sequence.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"
if [[ "${1:-}" == --full ]]; then
  shift
  exec python3 -B sh-scripts/run_full_tests.py "$@"
fi
backend="${1:-csharp}"
if (( $# )); then shift; fi
if (( $# )); then
  [[ "$1" == '--e2e' && "$#" == 1 ]] || { echo 'Expected --e2e' >&2; exit 2; }
fi
case "$backend" in
  csharp) bash sh-scripts/run_csharp_tests.sh ;;
  *) echo 'Usage: run_all_tests.sh [csharp [--e2e]] | --full [--dry-run]' >&2; exit 2 ;;
esac
bash sh-scripts/run_frontend_tests.sh
if (( $# )); then
  [[ "$1" == '--e2e' && "$#" == 1 ]] || { echo 'Expected --e2e' >&2; exit 2; }
  bash sh-scripts/run_playwright_tests.sh "$backend"
fi
echo "Selected $backend backend and frontend tests complete."
