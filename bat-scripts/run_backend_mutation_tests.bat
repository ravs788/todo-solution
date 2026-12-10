@echo off
setlocal
python -B "%~dp0..\sh-scripts\run_mutation_tests.py" backend %*
exit /b %errorlevel%
