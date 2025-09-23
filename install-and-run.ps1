# ScreenFM Installation and Startup Script
# This script installs dependencies and starts the development server
# Includes fixes for common Windows npm/Rollup issues

Write-Host "🎙️  ScreenFM - AI Podcast Companion" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Windows Edition with Rollup Fixes" -ForegroundColor Gray
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version 2>$null
    if ($LASTEXITCODE -ne 0) { throw }
    
    # Extract major version number
    $majorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    
    if ($majorVersion -lt 18) {
        Write-Host "❌ Node.js version $nodeVersion is too old. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✅ Node.js version $nodeVersion detected" -ForegroundColor Green
}
catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Fix common Windows npm issues with Rollup
if (Test-Path "package-lock.json") {
    Write-Host "🔧 Cleaning up existing package-lock.json to fix Rollup dependency issues..." -ForegroundColor Yellow
    Remove-Item "package-lock.json" -Force
}

if (Test-Path "node_modules") {
    Write-Host "🔧 Removing existing node_modules to fix dependency conflicts..." -ForegroundColor Yellow
    Remove-Item "node_modules" -Recurse -Force
}

# Install dependencies with specific flags for Windows compatibility
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install --no-optional

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  First install attempt failed. Trying with legacy peer deps..." -ForegroundColor Yellow
    npm install --no-optional --legacy-peer-deps
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies even with legacy peer deps" -ForegroundColor Red
        Write-Host "💡 Try these manual steps:" -ForegroundColor Cyan
        Write-Host "   1. Delete package-lock.json and node_modules" -ForegroundColor Gray
        Write-Host "   2. Run: npm cache clean --force" -ForegroundColor Gray
        Write-Host "   3. Run: npm install --no-optional" -ForegroundColor Gray
        Write-Host "   4. If still failing, run: npm install --legacy-peer-deps" -ForegroundColor Gray
        exit 1
    }
}

Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
Write-Host ""

# Start the development server
Write-Host "🚀 Starting ScreenFM..." -ForegroundColor Cyan
Write-Host "The application will open in your default browser" -ForegroundColor Gray
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Open browser after a short delay (background job)
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 3
    Start-Process "http://localhost:5173"
} | Out-Null

# Start the dev server
npm run dev