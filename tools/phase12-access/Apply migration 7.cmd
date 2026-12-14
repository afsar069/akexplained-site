@echo off
setlocal
title AK Explained - Production - migration 7 only
cd /d "%SystemRoot%\System32"
set "NODE_OPTIONS="
node "%~dp0apply-seventh.mjs"
echo.
echo Do not run again. Share only the AK_PHASE12 result line. Keep all other details private.
pause
