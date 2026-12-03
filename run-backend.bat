@echo off
cd /d "%~dp0backend"
echo ===================================================================
echo   LMS - Backend REST API Server (Node + Express + SQLite)
echo ===================================================================
echo.
echo Initializing database and starting Express server on http://localhost:5000 ...
echo Press Ctrl+C anytime to stop.
echo.
npm run dev
