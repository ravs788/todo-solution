$ErrorActionPreference = 'Stop'
$arguments = @($args)
$backend = $env:E2E_BACKEND
if (-not $backend) { $backend = 'csharp' }
if ($arguments.Count -gt 0) {
    $backend = $arguments[0]
    $arguments = @($arguments | Select-Object -Skip 1)
}
if ($backend -cne 'csharp') { [Console]::Error.WriteLine('Unsupported backend. Use csharp.'); exit 2 }
$env:E2E_BACKEND = $backend
$repo = Split-Path $PSScriptRoot -Parent
if (-not (Test-Path -LiteralPath "$repo\tests-e2e\node_modules\@playwright\test\cli.js")) {
    [Console]::Error.WriteLine('Run npm ci in tests-e2e, then npx playwright install.')
    exit 2
}
if ($env:E2E_ACTIVE_ONLY -ceq 'true') { Write-Host 'C# PREVIEW: C11 recovery is deferred; @recovery cases explicitly excluded.' }
Write-Host "Testing $backend (headless by default; add --headed to debug); API override: $($env:E2E_API_BASE_URL)"
Push-Location "$repo\tests-e2e"
try {
    & node run-playwright.mjs @arguments
    $result = $LASTEXITCODE
} finally { Pop-Location }
exit $result
