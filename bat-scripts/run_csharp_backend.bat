@echo off
setlocal
pushd "%~dp0..\todo-backend" || exit /b 1
if not defined ASPNETCORE_ENVIRONMENT set "ASPNETCORE_ENVIRONMENT=Development"
dotnet watch --project src\TodoBackend.Api run -- %*
set "result=%errorlevel%"
popd
exit /b %result%
