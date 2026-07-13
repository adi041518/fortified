@echo off
echo ==========================================
echo 🗄️  MongoDB Admin Interface
echo ==========================================
echo.
echo Starting admin interface on port 8091...
echo.

REM Check if main server is running
tasklist | findstr /i "main.exe" > nul
if %errorlevel% equ 0 (
    echo ✅ Main server is running on port 8090
) else (
    echo ⚠️  Warning: Main server is not running
    echo    Start it with: .\main.exe
    echo.
)

REM Check if admin is already running
tasklist | findstr /i "admin.exe" > nul
if %errorlevel% equ 0 (
    echo ❌ Admin interface is already running
    echo    Stop it first or use different port
    goto :end
)

REM Build and run admin interface
echo Building admin interface...
go build -o admin.exe cmd/admin/admin.go

if exist admin.exe (
    echo ✅ Admin interface built successfully
    echo.
    echo Starting admin interface...
    start "" admin.exe
    
    timeout /t 3 /nobreak > nul
    
    echo.
    echo ✅ Admin interface started!
    echo.
    echo 📊 Open in browser: http://localhost:8091/admin
    echo.
    echo 📋 Available endpoints:
    echo    http://localhost:8091/admin           - Web interface
    echo    http://localhost:8091/admin/db        - Database stats
    echo    http://localhost:8091/admin/collections - List collections
    echo    http://localhost:8091/admin/:collection - View collection data
) else (
    echo ❌ Failed to build admin interface
)

:end
echo.
echo Press any key to exit...
pause > nul