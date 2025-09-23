# Windows-specific fix for Rollup dependency issues


Write-Host "🔧 Windows Rollup Dependency Fix" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""



}
if (Test-Path "node_modules") {
    Remove-Item "node_modules" -Recurse -Force

W

Write-Host "📦 Attempting in
# Strategy 1: No optional dependencies (skips problematic nati
npm install --no-optional
i

    npm run dev
}
# Strategy 2: Legacy peer deps
n

    Write-Host ""
    npm run dev
}

npm install --force
Write-Host "📦 Attempting installation with Windows compatibility flags..." -ForegroundColor Yellow

# Strategy 1: No optional dependencies (skips problematic native binaries)
Write-Host "   Strategy 1: Installing without optional dependencies..." -ForegroundColor Gray
npm install --no-optional

Write-Host "   1. Check yo
Write-Host "      • If using 21+, try downgrading to LTS version" -ForegroundColor Gray
Write-Host "   2.
Write-Host "      • yarn install" -ForegroundColor Gray
Write-Host ""
Write-Host
W

Write-Host ""
Write-Host "      • Open in VS Code with Dev Containers extension" -ForegroundColor G
Write-Host ""














































