#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root/todo-frontend"
exec bash "$repo_root/sh-scripts/with_node.sh" npm start
