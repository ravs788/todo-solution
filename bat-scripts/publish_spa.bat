@echo off
powershell.exe -NoProfile -File "%~dp0publish_spa.ps1" %*
exit /b %errorlevel%
