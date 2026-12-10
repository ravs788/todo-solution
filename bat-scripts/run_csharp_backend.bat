@echo off
setlocal
pushd "%~dp0..\todo-backend" || exit /b 1
if not defined ASPNETCORE_ENVIRONMENT set "ASPNETCORE_ENVIRONMENT=Development"
REM .NET 10 watch runs the project directly; arguments after -- belong to the app.
dotnet watch --project src\TodoBackend.Api -- %*
set "result=%errorlevel%"
popd
exit /b %result%
