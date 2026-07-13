# Node.js Installation Guide for Windows

Since Node.js is not installed on your system, follow these steps to install it and run the applications.

## Option 1: Install Node.js (Recommended)

### Step 1: Download Node.js
1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS (Long Term Support)** version for Windows
3. Run the installer (.msi file)

### Step 2: Install Node.js
1. Run the installer
2. Accept the license agreement
3. Choose installation location (default is fine)
4. Click "Next" through the setup
5. Check "Automatically install the necessary tools" if prompted
6. Finish the installation

### Step 3: Verify Installation
Open PowerShell and run:
```powershell
node --version
npm --version
```

You should see version numbers like:
- Node.js: v18.x.x or higher
- npm: 9.x.x or higher

## Option 2: Quick Test Without Full Installation

Since you have the Go backend running, you can:
1. Test the API directly using the standalone HTML page
2. Use Postman or curl to test endpoints
3. The mobile app foundation is ready for React Native setup

## Quick Start Without Node.js

### Test the Current System:

1. **First, make sure your Go server is running:**
   ```powershell
   cd "C:\Users\Aditya Kadambala\fortified"
   .\main.exe
   ```
   Or if it's already running, you should see it on port 8090.

2. **Test the API:**
   Open your browser and visit:
   ```
   http://localhost:8090/api/loads/active
   ```
   You should see JSON response.

3. **Use the Standalone Dashboard:**
   Open the file in your browser:
   ```
   C:\Users\Aditya Kadambala\fortified\web-app\standalone.html
   ```

## For React Web App Development

Once Node.js is installed:

### Web App Setup:
```powershell
cd "C:\Users\Aditya Kadambala\fortified\web-app"
npm install
npm run dev
```

The web app will run on `http://localhost:5173`

### Mobile App Setup:
```powershell
cd "C:\Users\Aditya Kadambala\fortified\mobile-app"
npm install
# For Android development, you need Android Studio
# For iOS development, you need macOS and Xcode
```

## Current Status

✅ **Working Now:**
- Go backend server (port 8090)
- Complete API with authentication
- Database models and schemas
- Web app structure (requires Node.js)
- Mobile app foundation (requires React Native)

🔧 **Requires Setup:**
- Node.js for web app
- React Native environment for mobile app
- MongoDB for production (currently using default localhost)

## Next Steps

1. **Install Node.js** to run the React web application
2. **Test API endpoints** with the provided demo credentials
3. **Set up React Native** if you want mobile development
4. **Add real MongoDB** if you need persistent data

## Troubleshooting

### If Node.js commands don't work after installation:
1. Restart PowerShell/Command Prompt
2. Check if Node.js is in PATH:
   ```powershell
   Get-Command node
   ```
3. Try reinstalling Node.js

### If Go server won't start:
1. Check if MongoDB is running:
   ```powershell
   # Check MongoDB service
   Get-Service -Name *mongodb*
   ```
2. Make sure port 8090 is free

## Demo Credentials (for API testing)

Use these with Postman, curl, or any API client:

**Shipper Account:**
- Phone: `9876543210`
- Password: `password123`

**Truck Owner Account:**
- Phone: `9123456789`
- Password: `password123`

**Sample API Calls:**
```bash
# Register a user
curl -X POST http://localhost:8090/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","phone":"9876543210","password":"password123","role":"shipper"}'

# Login
curl -X POST http://localhost:8090/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","password":"password123"}'

# Get active loads
curl http://localhost:8090/api/loads/active
```

The system is ready for development once Node.js is installed!