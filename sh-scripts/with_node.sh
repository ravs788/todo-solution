#!/usr/bin/env bash
# Prefer the repository-local runtime; never silently run tools with another major.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
required_node="$(tr -d '[:space:]' < "$repo_root/.nvmrc")"
if [[ -x "$repo_root/node_modules/node/bin/node" ]]; then
  export PATH="$repo_root/node_modules/node/bin:$PATH"
fi
actual_node="$(node -p 'process.versions.node' 2>/dev/null || true)"
if [[ "${actual_node%%.*}" != "$required_node" ]]; then
  echo "Node $required_node is required; found ${actual_node:-no Node}. Run npm ci at the repository root, or select Node $required_node with your version manager." >&2
  exit 2
fi
if (( $# == 0 )); then
  echo 'Usage: bash sh-scripts/with_node.sh <command> [arguments...]' >&2
  exit 2
fi
exec "$@"
