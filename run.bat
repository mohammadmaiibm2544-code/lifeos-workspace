@echo off
echo ========================================================
echo   Starting Meridian Backend ^& Frontend Servers...
echo ========================================================
echo.

start "Meridian Backend (Port 5000)" cmd /k "set NODE_OPTIONS=--use-system-ca && cd /d %~dp0backend && npm run dev"
timeout /t 2 >nul
if exist "%~dp0frontend\.next\BUILD_ID" (
  start "Meridian Frontend (Port 3000)" cmd /k "cd /d %~dp0frontend && npm run start"
) else (
  start "Meridian Frontend (Port 3000)" cmd /k "cd /d %~dp0frontend && npm run dev"
)

echo.
echo Both servers started!
echo Open http://localhost:3000 in your browser.
echo ========================================================
pause
