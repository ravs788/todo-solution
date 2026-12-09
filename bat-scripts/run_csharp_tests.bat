@echo off
setlocal
pushd "%~dp0..\todo-backend-dotnet" || exit /b 1
dotnet test TodoBackend.slnx --logger "trx;LogFileName=dotnet.trx" --results-directory test-results %*
set "result=%errorlevel%"
popd
exit /b %result%
