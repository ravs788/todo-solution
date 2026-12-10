@echo off
echo Fully quit VS Code first: an already running instance can reuse its old Node/PATH. 1>&2
call "%~dp0with_node.bat" code --new-window "%~dp0.." %*
exit /b %errorlevel%
