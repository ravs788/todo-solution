@echo off
call "%~dp0run_csharp_tests.bat" %*
exit /b %errorlevel%
