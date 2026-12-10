#!/bin/bash
# Clean frontend test results and run frontend tests
set -euo pipefail

cd "$(dirname "$0")" || exit 1
cd .. || exit 1
echo "Cleaning frontend test results..."
rm -rf todo-frontend/test-results
rm -rf todo-frontend/allure-report
echo "Running frontend tests..."
cd todo-frontend || exit 1
local_config=()
if [[ -z "${CI:-}" ]]; then local_config=(--config jest.local.config.cjs); fi
exec bash ../sh-scripts/with_node.sh npm test -- --ci --watchAll=false "${local_config[@]}" "$@"
