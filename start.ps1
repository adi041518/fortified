Write-Host "🚚 Fortified Highway Freight Matching Platform" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Cyan

# Check if Go server is running
$serverProcess = Get-Process -Name "main" -ErrorAction SilentlyContinue

if ($serverProcess) {
    Write-Host "✅ Go server is already running on port 8090" -ForegroundColor Green
} else {
    Write-Host "Starting Go server..." -ForegroundColor Yellow
    
    # Check if .env file exists
    if (-not (Test-Path ".env")) {
        Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
        Write-Host "Creating default .env file..." -ForegroundColor Yellow
        
        $envContent = @"
PORT=8090
MONGO_URI=mongodb://localhost:27017
MONGO_DB=fortified
JWT_SECRET=supersecretjwtkeyforhighwayfreightmatchingmvpplatform2026
"@
        
        $envContent | Out-File -FilePath ".env" -Encoding UTF8
        Write-Host "✅ Created default .env file" -ForegroundColor Green
    }
    
    # Start the server
    Start-Process -FilePath ".\main.exe" -NoNewWindow
    Start-Sleep -Seconds 3
    
    Write-Host "✅ Go server started successfully!" -ForegroundColor Green
    Write-Host "   API available at: http://localhost:8090" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "📋 Available Endpoints:" -ForegroundColor Cyan
Write-Host "   POST   /api/auth/register    - Register new user" -ForegroundColor Gray
Write-Host "   POST   /api/auth/login       - Login with credentials" -ForegroundColor Gray
Write-Host "   POST   /api/auth/send-otp    - Send OTP (mock)" -ForegroundColor Gray
Write-Host "   POST   /api/auth/verify-otp  - Verify OTP (mock)" -ForegroundColor Gray
Write-Host "   GET    /api/user/profile     - Get user profile" -ForegroundColor Gray
Write-Host "   POST   /api/trucks           - Register truck" -ForegroundColor Gray
Write-Host "   POST   /api/loads            - Post load" -ForegroundColor Gray
Write-Host "   GET    /api/loads/active     - Get active loads" -ForegroundColor Gray

Write-Host ""
Write-Host "🌐 Web Application:" -ForegroundColor Cyan
Write-Host "   To start the web app:" -ForegroundColor Gray
Write-Host "   1. Open new PowerShell window" -ForegroundColor Gray
Write-Host "   2. cd web-app" -ForegroundColor Gray
Write-Host "   3. npm install (if not already installed)" -ForegroundColor Gray
Write-Host "   4. npm run dev" -ForegroundColor Gray
Write-Host "   " -ForegroundColor Gray
Write-Host "   Will run on: http://localhost:5173" -ForegroundColor Gray

Write-Host ""
Write-Host "📱 Mobile Application:" -ForegroundColor Cyan
Write-Host "   To start the mobile app:" -ForegroundColor Gray
Write-Host "   1. Open new PowerShell window" -ForegroundColor Gray
Write-Host "   2. cd mobile-app" -ForegroundColor Gray
Write-Host "   3. npm install (if not already installed)" -ForegroundColor Gray
Write-Host "   4. npm start" -ForegroundColor Gray
Write-Host "   5. Follow React Native setup instructions" -ForegroundColor Gray

Write-Host ""
Write-Host "🔑 Demo Credentials:" -ForegroundColor Cyan
Write-Host "   Shipper:    9876543210 / password123" -ForegroundColor Gray
Write-Host "   Truck Owner: 9123456789 / password123" -ForegroundColor Gray

Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   See README.md for complete setup instructions" -ForegroundColor Gray

Write-Host ""
Write-Host "🛑 To stop the server:" -ForegroundColor Yellow
Write-Host "   Press Ctrl+C in this window or run: Stop-Process -Name 'main'" -ForegroundColor Gray