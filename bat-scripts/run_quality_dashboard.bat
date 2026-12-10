@echo off
setlocal
python -B "%~dp0..\sh-scripts\serve_quality_dashboard.py" %*
exit /b %errorlevel%
