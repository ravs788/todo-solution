@echo off
setlocal
if "%~1"=="--full" goto full
set "include_e2e=false"
if "%~1"=="" goto arguments_done
if not "%~1"=="csharp" goto usage
shift
if "%~1"=="" goto arguments_done
if not "%~1"=="--e2e" goto usage
set "include_e2e=true"
shift
if not "%~1"=="" goto usage
:arguments_done
call "%~dp0run_csharp_tests.bat"
if errorlevel 1 exit /b %errorlevel%
call "%~dp0run_frontend_tests.bat"
if errorlevel 1 exit /b %errorlevel%
if "%include_e2e%"=="false" goto complete
call "%~dp0run_playwright_tests.bat" csharp
if errorlevel 1 exit /b %errorlevel%
:complete
echo Selected csharp backend and frontend tests complete.
exit /b 0
:full
if not "%~3"=="" goto usage
if not "%~2"=="" if not "%~2"=="--dry-run" goto usage
python -B "%~dp0..\sh-scripts\run_full_tests.py" %~2
exit /b %errorlevel%
:usage
echo Usage: run_all_tests.bat [csharp [--e2e]] or --full [--dry-run] 1>&2
exit /b 2
