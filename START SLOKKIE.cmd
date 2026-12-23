@echo off
setlocal
title Slokkie - kamer openhouden
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $node=(Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source; if(-not $node){$node=Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object {Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe'} | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1}; if(-not $node){Write-Host 'Installeer Node.js 24 of hoger via nodejs.org en open dit bestand opnieuw.';exit 1}; & $node '.\server.cjs' '--lan' '--open';exit $LASTEXITCODE"
if errorlevel 1 pause
endlocal
