#!/usr/bin/env bash
# Regenerate and serve the local dashboard; keep this terminal open until Ctrl+C.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
exec python3 -B "$repo_root/sh-scripts/serve_quality_dashboard.py" "$@"
