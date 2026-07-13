Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "🚚 Fortified Web Application" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Opening static version (no Node.js required)..." -ForegroundColor Yellow
Write-Host ""

# Check if Go server is running
$serverProcess = Get-Process -Name "main" -ErrorAction SilentlyContinue
if ($serverProcess) {
    Write-Host "✅ Go server is running on port 8090" -ForegroundColor Green
} else {
    Write-Host "⚠️  Warning: Go server is not running" -ForegroundColor Yellow
    Write-Host "   Start it from project root: .\main.exe" -ForegroundColor Gray
    Write-Host ""
}

# Open the static HTML file
Start-Process "static.html"

Write-Host ""
Write-Host "✅ Static interface opened in your browser" -ForegroundColor Green
Write-Host ""
Write-Host "Features available:" -ForegroundColor Cyan
Write-Host "  • Test API endpoints" -ForegroundColor Gray
Write-Host "  • View system features" -ForegroundColor Gray
Write-Host "  • Use demo credentials" -ForegroundColor Gray
Write-Host "  • No installation required" -ForegroundColor Gray
Write-Host ""
Write-Host "For full React app, install Node.js from:" -ForegroundColor Cyan
Write-Host "  https://nodejs.org" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Enter to exit..." -ForegroundColor White
$null = Read-Host