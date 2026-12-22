@echo off
title Upstage Prompter server
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed on this computer.
  echo Install the LTS version from nodejs.org, then double-click this file again.
  echo.
  pause
  exit /b 1
)
node server\prompter-server.js %*
pause
