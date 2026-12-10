#!/usr/bin/env bash
# Start the C# backend with the public development accounts that Playwright API/UI runs need.
set -euo pipefail
exec bash "$(dirname -- "${BASH_SOURCE[0]}")/run_csharp_backend.sh" --DevelopmentData:Enabled=true "$@"
