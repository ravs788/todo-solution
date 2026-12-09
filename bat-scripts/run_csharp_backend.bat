@echo off
setlocal
pushd "%~dp0..\todo-backend-dotnet" || exit /b 1
if not defined ASPNETCORE_ENVIRONMENT set "ASPNETCORE_ENVIRONMENT=Development"
dotnet run --project src\TodoBackend.Api -- %*
set "result=%errorlevel%"
popd
exit /b %result%
