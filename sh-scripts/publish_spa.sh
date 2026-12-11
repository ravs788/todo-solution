#!/usr/bin/env bash
# Build one same-origin deployment containing the C# host and React assets.
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
if (( $# > 1 )); then
  echo 'Usage: bash sh-scripts/publish_spa.sh [new-output-directory]' >&2
  exit 2
fi
output="${1:-$repo_root/artifacts/spa}"
[[ "$output" == /* ]] || output="$PWD/$output"
if [[ -e "$output" || -L "$output" ]]; then
  echo "Output already exists: $output. Choose a new directory to avoid mixing deployments." >&2
  exit 2
fi
parent="$(dirname -- "$output")"
mkdir -p "$parent"
staging="$(mktemp -d "$parent/.todo-spa.XXXXXX")"
trap 'rm -rf -- "$staging"' EXIT
# An explicit empty API base overrides the saved development .env (localhost:8082).
TODO_SPA_SAME_ORIGIN=true BUILD_PATH="$staging/frontend" REACT_APP_API_BASE_URL='' \
  bash "$repo_root/sh-scripts/with_node.sh" npm --prefix "$repo_root/todo-frontend" run build
cd "$repo_root/todo-backend"
dotnet publish src/TodoBackend.Api/TodoBackend.Api.csproj --configuration Release --output "$staging/publish"
cp -R "$staging/frontend" "$staging/publish/wwwroot"
# Use a same-volume rename. Unlike mv, rename never nests the artifact in an existing directory.
if [[ -e "$output" || -L "$output" ]]; then
  echo "Output appeared during the build: $output. Choose a new directory." >&2
  exit 2
fi
bash "$repo_root/sh-scripts/with_node.sh" node -e \
  'require("node:fs").renameSync(process.argv[1], process.argv[2])' "$staging/publish" "$output"
echo "Published SPA and API to $output"
echo 'Before starting Production, supply BootstrapAdmin__Username and BootstrapAdmin__Password through backend secrets/configuration.'
echo "Run from that directory: ASPNETCORE_ENVIRONMENT=Production dotnet TodoBackend.Api.dll --urls http://localhost:8082"
