@echo off
setlocal
title AK Explained - Phase 12 access check
cd /d "%SystemRoot%\System32"
set "NODE_OPTIONS="
node "%~dp0check.mjs"
echo.
echo Share only the AK_PHASE12 result line. Keep all other details private.
pause
