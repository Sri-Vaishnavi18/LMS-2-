@echo off
echo ===================================================================
echo   LMS - Full-Stack Launcher (Frontend + Backend)
echo ===================================================================
echo.
echo Launching Backend REST API Server on http://localhost:5000 ...
start "LMS - Backend API (Port 5000)" cmd /k "cd /d %~dp0backend && npm run dev"

echo Launching Frontend Web Client on http://localhost:5173 ...
start "LMS - Frontend Client (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo Frontend URL: http://localhost:5173
echo Backend API:  http://localhost:5000/api/v1
echo Database:     backend/prisma/dev.db (SQLite)
echo.
pause
