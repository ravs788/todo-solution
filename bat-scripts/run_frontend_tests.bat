@echo off
setlocal
pushd "%~dp0..\todo-frontend" || exit /b 1
call npm test -- --ci --watchAll=false %*
set "result=%errorlevel%"
popd
exit /b %result%
