#!/usr/bin/env bash
# Start the C# development backend with Hot Reload. Data resets when the host restarts.
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v dotnet >/dev/null 2>&1; then
    echo "The C# backend requires the .NET SDK pinned in todo-backend/global.json." >&2
    exit 1
fi

cd "$repo_root/todo-backend"
export ASPNETCORE_ENVIRONMENT="${ASPNETCORE_ENVIRONMENT:-Development}"
# .NET 10 watch runs the project directly; arguments after -- belong to the app.
exec dotnet watch --project src/TodoBackend.Api -- "$@"
