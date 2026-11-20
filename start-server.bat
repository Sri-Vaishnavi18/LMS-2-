@echo off
cd /d "%~dp0"
echo ===================================================================
echo   Kaushal Pro LMS - Starting Local Server on Port 8080
echo ===================================================================
echo.
echo Server URL: http://localhost:8080/
echo Web Version: http://localhost:8080/desktop.html
echo Mobile Version: http://localhost:8080/mobile.html
echo.
echo NOTE: Keep this terminal window open while using the app!
echo.
python -m http.server 8080
pause
