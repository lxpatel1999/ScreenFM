@echo off
REM ScreenFM Windows Installation Fix
REM This fixes common Rollup dependency issues on Windows

echo.
echo ============================================
echo    ScreenFM Windows Dependency Fix
echo ============================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js found!
echo.

echo Cleaning up problematic files...
if exist "package-lock.json" (
    echo   - Removing package-lock.json
    del "package-lock.json"
)

if exist "yarn.lock" (
    echo   - Removing yarn.lock  
    del "yarn.lock"
)

if exist "node_modules" (
    echo   - Removing node_modules directory
    rmdir /s /q "node_modules"
)

echo.
echo Clearing npm cache...
npm cache clean --force

echo.
echo Installing dependencies (without optional dependencies)...
npm install --no-optional

if %errorlevel% neq 0 (
    echo.
    echo First installation attempt failed. Trying with legacy peer deps...
    npm install --no-optional --legacy-peer-deps
    
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Installation failed even with legacy peer deps
        echo.
        echo Manual troubleshooting steps:
        echo 1. Check your Node.js version: node --version
        echo 2. Try: npm install -g yarn ^&^& yarn install
        echo 3. For WSL users: try the Linux script instead
        echo 4. Check antivirus software - add project folder to exclusions
        echo.
        pause
        exit /b 1
    )
)

echo.
echo SUCCESS! Dependencies installed successfully.
echo.
echo Starting ScreenFM...
echo The application will open in your default browser
echo Press Ctrl+C to stop the server
echo.

REM Start browser after 3 seconds
start "" /min cmd /c "timeout 3 >nul && start http://localhost:5173"

REM Start the development server
npm run dev

pause