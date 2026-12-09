#!/usr/bin/env bash
# Java remains the default. Add --e2e to include browser checks against running apps.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"
backend="${1:-java}"
if (( $# )); then shift; fi
if (( $# )); then
  [[ "$1" == '--e2e' && "$#" == 1 ]] || { echo 'Expected --e2e' >&2; exit 2; }
fi
case "$backend" in
  java) bash sh-scripts/run_backend_tests.sh ;;
  csharp) bash sh-scripts/run_csharp_tests.sh ;;
  *) echo 'Usage: run_all_tests.sh [java|csharp] [--e2e]' >&2; exit 2 ;;
esac
bash sh-scripts/run_frontend_tests.sh
if (( $# )); then
  [[ "$1" == '--e2e' && "$#" == 1 ]] || { echo 'Expected --e2e' >&2; exit 2; }
  bash sh-scripts/run_playwright_tests.sh "$backend"
fi
echo "Selected $backend backend and frontend tests complete."
