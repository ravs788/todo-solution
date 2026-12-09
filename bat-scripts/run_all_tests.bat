@echo off
setlocal
if /I "%~1"=="csharp" (
  call "%~dp0run_csharp_tests.bat"
) else if "%~1"=="" (
  call "%~dp0run_backend_tests.bat"
) else if /I "%~1"=="java" (
  call "%~dp0run_backend_tests.bat"
) else (
  echo Usage: run_all_tests.bat [java^|csharp]
  exit /b 2
)
if errorlevel 1 exit /b 1
call "%~dp0run_frontend_tests.bat"
if errorlevel 1 exit /b 1
if /I "%~1"=="csharp" (set "E2E_BACKEND=csharp") else (set "E2E_BACKEND=java")
call "%~dp0run_playwright_tests.bat"
if errorlevel 1 exit /b 1
echo Selected tests complete.
