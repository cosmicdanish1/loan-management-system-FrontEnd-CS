@echo off
echo 🚀 Starting Smart Electron App Runner...
echo.

REM Check if PowerShell is available
powershell -Command "Get-Host" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PowerShell is not available on this system.
    echo Please run the PowerShell script directly: watch-and-run.ps1
    pause
    exit /b 1
)

REM Run the PowerShell script
powershell -ExecutionPolicy Bypass -File "watch-and-run.ps1"

echo.
echo 🎉 Script completed!
pause
