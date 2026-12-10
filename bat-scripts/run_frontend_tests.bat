@echo off
setlocal
pushd "%~dp0..\todo-frontend" || exit /b 1
if exist test-results rmdir /s /q test-results
if exist allure-report rmdir /s /q allure-report
set "local_config="
if not defined CI set "local_config=--config jest.local.config.cjs"
call "%~dp0with_node.bat" npm test -- --ci --watchAll=false %local_config% %*
set "result=%errorlevel%"
popd
exit /b %result%
