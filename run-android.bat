@echo off
cd /d "%~dp0frontend"
echo ===================================================================
echo   LMS - Android Runner & Studio Launcher
echo ===================================================================
echo.
echo Synchronizing web build to Android platform...
call npx cap sync android
echo.
echo Opening native project in Android Studio / Device Runner...
call npx cap open android
if %errorlevel% neq 0 (
    echo.
    echo If Android Studio is not installed in the default PATH,
    echo you can open the folder 'frontend\android' directly in Android Studio.
)
cd /d "%~dp0"
echo.
pause
