#!/usr/bin/env bash
# Start the C# migration backend. Data resets when this host stops.
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v dotnet >/dev/null 2>&1; then
    echo "The C# backend requires the .NET SDK pinned in todo-backend-dotnet/global.json." >&2
    exit 1
fi

cd "$repo_root/todo-backend-dotnet"
export ASPNETCORE_ENVIRONMENT="${ASPNETCORE_ENVIRONMENT:-Development}"
exec dotnet run --project src/TodoBackend.Api -- "$@"
