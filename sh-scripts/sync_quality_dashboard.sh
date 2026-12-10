#!/usr/bin/env bash
# Read existing CI reports and durable history; add --persist only to append to the data branch.
set -euo pipefail
exec python3 -B "$(dirname -- "${BASH_SOURCE[0]}")/quality_ci.py" "$@"
