param([string]$OutputDirectory)
$ErrorActionPreference = 'Stop'
if ($args.Count -gt 0) { throw 'Usage: publish_spa.bat [new-output-directory]' }
$repo = Split-Path $PSScriptRoot -Parent
if (-not $OutputDirectory) { $OutputDirectory = Join-Path $repo 'artifacts\spa' }
$output = [IO.Path]::GetFullPath($OutputDirectory)
if (Get-Item -LiteralPath $output -Force -ErrorAction SilentlyContinue) { throw 'Output exists; choose a new directory to avoid mixing deployments.' }
$staging = Join-Path ([IO.Path]::GetTempPath()) ('todo-spa-' + [guid]::NewGuid().ToString('N'))
$previousBuild = $env:BUILD_PATH
$previousApi = $env:REACT_APP_API_BASE_URL
$previousSameOrigin = $env:TODO_SPA_SAME_ORIGIN
New-Item -ItemType Directory -Path $staging | Out-Null
try {
    $env:BUILD_PATH = Join-Path $staging 'frontend'
    # Windows PowerShell removes empty environment values; Vite's explicit marker overrides saved .env.
    $env:TODO_SPA_SAME_ORIGIN = 'true'
    $env:REACT_APP_API_BASE_URL = ''
    & "$PSScriptRoot\with_node.bat" npm --prefix "$repo\todo-frontend" run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
    Push-Location "$repo\todo-backend"
    try {
        & dotnet publish src/TodoBackend.Api/TodoBackend.Api.csproj --configuration Release --output "$staging\publish"
        if ($LASTEXITCODE -ne 0) { throw 'Backend publish failed.' }
    } finally { Pop-Location }
    Copy-Item -LiteralPath "$staging\frontend" -Destination "$staging\publish\wwwroot" -Recurse
    $parent = Split-Path $output -Parent
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
    if (Get-Item -LiteralPath $output -Force -ErrorAction SilentlyContinue) { throw 'Output appeared during build; choose a new directory.' }
    Move-Item -LiteralPath "$staging\publish" -Destination $output
    Write-Host "Published SPA and API to $output"
    Write-Host 'Supply BootstrapAdmin__Username and BootstrapAdmin__Password through backend secrets/configuration before Production startup.'
} finally {
    $env:BUILD_PATH = $previousBuild
    $env:REACT_APP_API_BASE_URL = $previousApi
    $env:TODO_SPA_SAME_ORIGIN = $previousSameOrigin
    Remove-Item -LiteralPath $staging -Recurse -Force
}
