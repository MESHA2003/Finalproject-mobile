@echo off
REM ============================================================
REM  Afyalink - USB connection helper
REM  Run this when the phone is connected by USB cable and WiFi
REM  is not available. It forwards the phone's localhost:8000 to
REM  the PC's localhost:8000 so the app can reach the backend
REM  through the USB cable.
REM ============================================================
echo.
echo Setting up Afyalink USB connection...
echo.

adb reverse tcp:8000 tcp:8000

if %errorlevel%==0 (
    echo.
    echo ============================================================
    echo  SUCCESS!
    echo  The phone can now reach the backend through USB:
    echo      http://127.0.0.1:8000
    echo.
    echo  Make sure the Django server is running:
    echo      python manage.py runserver
    echo.
    echo  The mobile app will detect and use this connection
    echo  automatically - no WiFi needed.
    echo ============================================================
) else (
    echo.
    echo ============================================================
    echo  FAILED - adb not found or no device connected.
    echo.
    echo  Checklist:
    echo   1. Phone connected to PC with a USB cable
    echo   2. USB Debugging enabled on the phone
    echo      (Settings ^> Developer Options ^> USB Debugging)
    echo   3. Accept the "Allow USB debugging?" popup on the phone
    echo   4. adb must be in PATH or in the Android platform-tools folder
    echo ============================================================
)
echo.
pause
