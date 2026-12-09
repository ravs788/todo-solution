@echo off
setlocal
pushd "%~dp0..\todo-backend" || exit /b 1
call mvn clean test -Dspring.profiles.active=h2
set "result=%errorlevel%"
popd
exit /b %result%
