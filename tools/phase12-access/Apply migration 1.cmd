@echo off
setlocal
title AK Explained - Production - migration 1 only
cd /d "%SystemRoot%\System32"
set "NODE_OPTIONS="
node "%~dp0apply-first.mjs"
echo.
echo Do not run again. Share only the AK_PHASE12 result line. Keep all other details private.
pause
