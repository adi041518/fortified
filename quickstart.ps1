Write-Host "🚚 Fortified Quick Start Guide" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "📋 CURRENT STATUS:" -ForegroundColor Yellow

# Check if Go server is running
$serverProcess = Get-Process -Name "main" -ErrorAction SilentlyContinue
if ($serverProcess) {
    Write-Host "✅ Go Backend: RUNNING on http://localhost:8090" -ForegroundColor Green
} else {
    Write-Host "❌ Go Backend: NOT RUNNING" -ForegroundColor Red
    Write-Host "   Start it with: .\main.exe" -ForegroundColor Gray
}

# Check Node.js
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "✅ Node.js: INSTALLED (v$nodeVersion)" -ForegroundColor Green
    } else {
        Write-Host "❌ Node.js: NOT INSTALLED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Node.js: NOT INSTALLED" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎯 IMMEDIATE ACTIONS:" -ForegroundColor Cyan

Write-Host "1. Start Go Server (if not running):" -ForegroundColor White
Write-Host "   cd 'C:\Users\Aditya Kadambala\fortified'" -ForegroundColor Gray
Write-Host "   .\main.exe" -ForegroundColor Gray

Write-Host ""
Write-Host "2. Test the API:" -ForegroundColor White
Write-Host "   Open browser and go to: http://localhost:8090/api/loads/active" -ForegroundColor Gray

Write-Host ""
Write-Host "3. View Standalone Dashboard:" -ForegroundColor White
Write-Host "   Open file: web-app\standalone.html" -ForegroundColor Gray

Write-Host ""
Write-Host "🔧 SETUP NEEDED:" -ForegroundColor Yellow

Write-Host "For Web App (React):" -ForegroundColor White
Write-Host "   - Install Node.js from https://nodejs.org" -ForegroundColor Gray
Write-Host "   - Then run: cd web-app && npm install && npm run dev" -ForegroundColor Gray

Write-Host ""
Write-Host "For Mobile App (React Native):" -ForegroundColor White
Write-Host "   - Install Node.js" -ForegroundColor Gray
Write-Host "   - Set up React Native development environment" -ForegroundColor Gray
Write-Host "   - Requires Android Studio or Xcode (macOS)" -ForegroundColor Gray

Write-Host ""
Write-Host "🔑 DEMO CREDENTIALS:" -ForegroundColor Cyan
Write-Host "   Shipper:     9876543210 / password123" -ForegroundColor Gray
Write-Host "   Truck Owner: 9123456789 / password123" -ForegroundColor Gray

Write-Host ""
Write-Host "📚 DOCUMENTATION:" -ForegroundColor Cyan
Write-Host "   - README.md - Complete project documentation" -ForegroundColor Gray
Write-Host "   - INSTALL_NODE.md - Node.js installation guide" -ForegroundColor Gray

Write-Host ""
Write-Host "💡 TIPS:" -ForegroundColor Yellow
Write-Host "   1. Test API with Postman or curl first" -ForegroundColor Gray
Write-Host "   2. Use standalone.html for quick dashboard" -ForegroundColor Gray
Write-Host "   3. Install Node.js to unlock full React app" -ForegroundColor Gray

Write-Host ""
Write-Host "Press Enter to exit..." -ForegroundColor White
$null = Read-Host