@echo off
call "%~dp0with_node.bat" powershell.exe -NoProfile -File "%~dp0run_playwright_tests.ps1" %*
exit /b %errorlevel%
