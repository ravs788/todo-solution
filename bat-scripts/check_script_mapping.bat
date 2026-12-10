@echo off
python -B "%~dp0..\sh-scripts\check_script_mapping.py" %*
exit /b %errorlevel%
