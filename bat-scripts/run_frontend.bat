@echo off
setlocal
pushd "%~dp0..\todo-frontend" || exit /b 1
call "%~dp0with_node.bat" npm start
set "result=%errorlevel%"
popd
exit /b %result%
