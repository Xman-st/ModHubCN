@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0pack.ps1" %*
set "result=%ERRORLEVEL%"
if not defined CI pause
exit /b %result%
