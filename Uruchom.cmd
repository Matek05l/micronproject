@echo off
setlocal
cd /d "%~dp0"
set "PORT=5173"
set "NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" server.cjs --open
if errorlevel 1 pause
