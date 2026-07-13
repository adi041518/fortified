# Running Web App Without Node.js

Since you don't have Node.js installed yet, here's how to run and test the application:

## Option 1: Use Static HTML Version (Recommended)

Open this file directly in your browser:
```
C:\Users\Aditya Kadambala\fortified\web-app\static.html
```

This is a **complete static version** that:
- Works immediately without any installation
- Tests your Go API endpoints
- Shows all features visually
- Includes demo credentials
- Has working API test buttons

## Option 2: Test API Directly

Open your browser and test these endpoints:

1. **Test if server is running:**
   ```
   http://localhost:8090/api/loads/active
   ```

2. **Login test (use Postman or curl):**
   ```bash
   curl -X POST http://localhost:8090/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"phone":"9876543210","password":"password123"}'
   ```

3. **Register test:**
   ```bash
   curl -X POST http://localhost:8090/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","phone":"9999999999","password":"test123","role":"shipper"}'
   ```

## Option 3: Run the Full React App (Requires Node.js)

If you install Node.js:

```powershell
# 1. Install Node.js from https://nodejs.org
# 2. Verify installation:
node --version
npm --version

# 3. Navigate to web-app folder:
cd web-app

# 4. Install dependencies:
npm install

# 5. Start development server:
npm run dev

# 6. Open browser to: http://localhost:5173
```

## Quick Start Steps

### Step 1: Make sure Go server is running
```powershell
cd "C:\Users\Aditya Kadambala\fortified"
.\main.exe
```

### Step 2: Open static interface
Double-click: `web-app\static.html`

### Step 3: Test the system
1. Click "Test API" button
2. Try login with demo credentials
3. Explore features

## What You Can Do Now

✅ **Without Node.js:**
- Test all API endpoints
- View complete UI with TailwindCSS
- See system status
- Use demo accounts
- Understand the platform features

🚀 **With Node.js (Future):**
- Run the full React application
- Get hot reload during development
- Use TypeScript features
- Build for production

## Troubleshooting

### If API tests fail:
1. Check if Go server is running (`.\main.exe`)
2. Make sure MongoDB is running
3. Verify port 8090 is not in use

### If static.html doesn't work:
1. Make sure you have internet connection (for CDN resources)
2. Open browser developer console (F12) for errors
3. Try opening in Chrome/Firefox

## Next Steps

1. **Test the system** with `static.html`
2. **Install Node.js** when ready for React development
3. **Explore mobile app** structure (requires React Native setup)

The system is fully functional for API testing and demonstration without Node.js!