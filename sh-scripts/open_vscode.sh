#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
echo 'Fully quit VS Code first: an already running instance can reuse its old Node/PATH.' >&2
exec bash "$repo_root/sh-scripts/with_node.sh" code --new-window "$repo_root" "$@"
