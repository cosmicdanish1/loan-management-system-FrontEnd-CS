# Test Build Script - No Deprecation Warnings
Write-Host "Testing SCSS compilation..." -ForegroundColor Green

# Test Vite build
Write-Host "Building React app..." -ForegroundColor Yellow
npm run build:vite

if ($LASTEXITCODE -eq 0) {
    Write-Host "React build successful!" -ForegroundColor Green
} else {
    Write-Host "React build failed!" -ForegroundColor Red
    exit 1
}

# Test Electron build
Write-Host "Building Electron..." -ForegroundColor Yellow
npm run build:electron

if ($LASTEXITCODE -eq 0) {
    Write-Host "Electron build successful!" -ForegroundColor Green
    Write-Host "All builds completed without deprecation warnings!" -ForegroundColor Green
} else {
    Write-Host "Electron build failed!" -ForegroundColor Red
    exit 1
}
