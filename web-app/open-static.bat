@echo off
echo ==========================================
echo 🚚 Fortified Web Application
echo ==========================================
echo.
echo Opening static version (no Node.js required)...
echo.

REM Check if Go server is running
tasklist | findstr /i "main.exe" > nul
if %errorlevel% equ 0 (
    echo ✅ Go server is running on port 8090
) else (
    echo ⚠️  Warning: Go server is not running
    echo    Start it from project root: .\main.exe
    echo.
)

REM Open the static HTML file
start "" "static.html"

echo.
echo ✅ Static interface opened in your browser
echo.
echo Features available:
echo   - Test API endpoints
echo   - View system features
echo   - Use demo credentials
echo   - No installation required
echo.
echo For full React app, install Node.js from:
echo   https://nodejs.org
echo.
pause