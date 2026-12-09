@echo off
setlocal
pushd "%~dp0..\tests-e2e" || exit /b 1
if not defined E2E_BACKEND set "E2E_BACKEND=csharp"
if /I "%E2E_ACTIVE_ONLY%"=="true" echo C# PREVIEW: C11 recovery is deferred; @recovery cases explicitly excluded.
node node_modules\@playwright\test\cli.js test --headed %*
set "result=%errorlevel%"
popd
exit /b %result%
