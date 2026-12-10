@echo off
rem Start the C# backend with the public development accounts that Playwright API/UI runs need.
call "%~dp0run_csharp_backend.bat" --DevelopmentData:Enabled=true %*
exit /b %errorlevel%
