@echo off
setlocal
pushd "%~dp0..\todo-frontend" || exit /b 1
if exist test-results rmdir /s /q test-results
if exist allure-report rmdir /s /q allure-report
call "%~dp0with_node.bat" npm test -- --ci --watchAll=false %*
set "result=%errorlevel%"
popd
exit /b %result%
