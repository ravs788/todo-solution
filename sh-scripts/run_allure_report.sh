#!/usr/bin/env bash
# Build an Allure report from retained local runs and open the HTML.
set -euo pipefail
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$script_dir/with_node.sh" python3 -B "$script_dir/report_local_allure.py" --open "$@"
