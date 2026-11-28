@echo off
echo ========================================================
echo Generating Android Release Keystore for Moods of Desserts
echo ========================================================
echo.

where keytool >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] keytool not found in PATH!
    echo Please ensure Java JDK is installed or run this inside Android Studio Terminal.
    pause
    exit /b 1
)

keytool -genkey -v -keystore moods-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias moods-key

echo.
echo Keystore created successfully: moods-release-key.jks
echo IMPORTANT: Keep moods-release-key.jks and your password safe! You will need it for every Play Store update.
pause
