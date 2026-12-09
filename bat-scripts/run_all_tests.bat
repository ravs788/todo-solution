@echo off
setlocal
if not "%~1"=="" if /I not "%~1"=="csharp" (
  echo Usage: run_all_tests.bat [csharp]. Java is retired; see archive/java-backend.
  exit /b 2
)
call "%~dp0run_backend_tests.bat"
if errorlevel 1 exit /b 1
call "%~dp0run_frontend_tests.bat"
if errorlevel 1 exit /b 1
set "E2E_BACKEND=csharp"
call "%~dp0run_playwright_tests.bat"
if errorlevel 1 exit /b 1
echo Selected tests complete.
