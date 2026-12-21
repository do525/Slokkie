@echo off
setlocal
title Slokkie
cd /d "%~dp0"
set "PORT=3210"
set "RUNTIME=node.exe"
"%RUNTIME%" server.js --open
if errorlevel 1 (
  echo Controleer of Node.js 20 of nieuwer op de computer staat en poort 3210 vrij is.
  pause
)
