@echo off
setlocal
call "%~dp0with_node.bat" python -B "%~dp0..\sh-scripts\report_local_allure.py" --open %*
exit /b %errorlevel%
