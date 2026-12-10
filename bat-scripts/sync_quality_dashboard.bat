@echo off
python -B "%~dp0..\sh-scripts\quality_ci.py" %*
exit /b %errorlevel%
