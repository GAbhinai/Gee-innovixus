@echo off
setlocal
cd /d "%~dp0"
set "DATA_HOME=%CD%"
if not exist ".env.local" set "DATA_HOME=F:\geeinnovixus-main"
if not exist "%DATA_HOME%\.env.local" (
  echo Local database setup missing. Read START-HERE.txt for another computer.
  pause
  exit /b 1
)
node -e "process.exit(process.versions.node.split('.')[0]==='24'?0:1)"
if errorlevel 1 (
  echo Install Node.js 24 and try again.
  pause
  exit /b 1
)
if not exist "node_modules\next\dist\bin\next" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 (
    echo Installation failed. Check your internet connection.
    pause
    exit /b 
  )
)
echo Using local settings from "%DATA_HOME%"
echo Open http://127.0.0.1:4301 when the server is ready.
call npm.cmd run start:local -- "%DATA_HOME%"
pause
