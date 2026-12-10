@echo off
call "%~dp0with_node.bat" python -B "%~dp0..\sh-scripts\run_mutation_tests.py" frontend %*
exit /b %errorlevel%
