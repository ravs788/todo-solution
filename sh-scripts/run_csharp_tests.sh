#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root/todo-backend-dotnet"
exec dotnet test TodoBackend.slnx --logger 'trx;LogFileName=dotnet.trx' --results-directory "$PWD/test-results" "$@"
