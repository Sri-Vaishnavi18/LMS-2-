@echo off
cd /d "%~dp0frontend"
echo ===================================================================
echo   LMS - Android APK Build Pipeline
echo ===================================================================
echo.
echo [1/3] Building Optimized Frontend Production Assets...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Frontend build failed.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Synchronizing Assets and Plugins to Android Container...
call npx cap sync android
if %errorlevel% neq 0 (
    echo [ERROR] Capacitor sync failed.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Compiling Native Android APK with Gradle Wrapper...
cd android
if exist gradlew.bat (
    call gradlew.bat assembleDebug
    if %errorlevel% equ 0 (
        echo.
        echo ===================================================================
        echo   SUCCESS! Release-Ready Debug APK Generated:
        echo   frontend\android\app\build\outputs\apk\debug\app-debug.apk
        echo ===================================================================
        echo You can now copy this .apk file directly to any Android smartphone!
    ) else (
        echo.
        echo [INFO] Gradle build could not finish automatically (Android SDK required).
        echo You can open this project in Android Studio to build or run directly:
        echo   npx cap open android
    )
) else (
    echo Gradle wrapper not found.
)

cd /d "%~dp0"
echo.
pause
