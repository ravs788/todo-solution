@echo off
setlocal
set "repo_root=%~dp0.."
set /p required_node=<"%repo_root%\.nvmrc"
if exist "%repo_root%\node_modules\node\bin\node.exe" set "PATH=%repo_root%\node_modules\node\bin;%PATH%"
set "actual_node="
for /f "delims=" %%V in ('node -p "process.versions.node" 2^>nul') do set "actual_node=%%V"
set "actual_major="
for /f "tokens=1 delims=." %%V in ("%actual_node%") do set "actual_major=%%V"
if not "%actual_major%"=="%required_node%" (
  echo Node %required_node% is required; found %actual_node%. Run npm ci at the repository root or select the required Node version. 1>&2
  exit /b 2
)
if "%~1"=="" (
  echo Usage: with_node.bat command [arguments...] 1>&2
  exit /b 2
)
call %*
exit /b %errorlevel%
