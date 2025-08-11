# Smart Electron App Watcher & Runner
# This script automatically builds and restarts your Electron app when files change

param(
    [switch]$BuildOnly,
    [switch]$RunOnly
)

Write-Host "Starting Smart Electron App Watcher & Runner" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green

# Function to build the app
function Build-App {
    Write-Host "Building app..." -ForegroundColor Yellow
    
    # Build Vite (React)
    Write-Host "  Building React app with Vite..." -ForegroundColor Cyan
    npm run build:vite
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Vite build failed!" -ForegroundColor Red
        return $false
    }
    
    # Build Electron (TypeScript)
    Write-Host "  Building Electron main process..." -ForegroundColor Cyan
    npm run build:electron
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Electron build failed!" -ForegroundColor Red
        return $false
    }
    
    Write-Host "Build completed successfully!" -ForegroundColor Green
    return $true
}

# Function to run the app
function Run-App {
    Write-Host "Starting Electron app..." -ForegroundColor Yellow
    
    # Start Vite dev server in background
    Write-Host "  Starting Vite dev server..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-Command", "npm run dev:vite" -WindowStyle Minimized
    
    # Wait for Vite to be ready
    Write-Host "  Waiting for Vite server to be ready..." -ForegroundColor Cyan
    Start-Sleep -Seconds 3
    
    # Start Electron
    Write-Host "  Starting Electron..." -ForegroundColor Cyan
    npm run dev:electron
}

# Function to watch and rebuild
function Watch-And-Rebuild {
    Write-Host "Starting file watcher..." -ForegroundColor Yellow
    Write-Host "  Watching for changes in src/ folder..." -ForegroundColor Cyan
    Write-Host "  Make changes to your files and they'll auto-rebuild!" -ForegroundColor Cyan
    Write-Host "  Press Ctrl+C to stop watching" -ForegroundColor Red
    
    # Watch for changes in src folder
    $watcher = New-Object System.IO.FileSystemWatcher
    $watcher.Path = "src"
    $watcher.IncludeSubdirectories = $true
    $watcher.EnableRaisingEvents = $true
    
    # Create a job to handle events
    $job = Register-ObjectEvent $watcher "Changed" -Action {
        $file = $Event.SourceEventArgs.Name
        $changeType = $Event.SourceEventArgs.ChangeType
        
        # Ignore temporary files and node_modules
        if ($file -match "\.tmp$|\.log$|node_modules|\.git" -or $file -match "\.scss$") {
            return
        }
        
        Write-Host "File changed: $file" -ForegroundColor Magenta
        Write-Host "  Rebuilding app..." -ForegroundColor Yellow
        
        # Build the app
        npm run build:vite
        npm run build:electron
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  Rebuild completed! Restart Electron to see changes." -ForegroundColor Green
            Write-Host "  Press 'r' to restart Electron, or 'q' to quit watching" -ForegroundColor Cyan
        } else {
            Write-Host "  Rebuild failed! Check the errors above." -ForegroundColor Red
        }
    }
    
    try {
        # Keep the script running and watch for user input
        while ($true) {
            $key = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
            
            if ($key.Character -eq 'r') {
                Write-Host "Restarting Electron..." -ForegroundColor Yellow
                # Kill existing Electron processes
                Get-Process | Where-Object {$_.ProcessName -eq "electron"} | Stop-Process -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 1
                # Restart Electron
                npm run dev:electron
            }
            elseif ($key.Character -eq 'q') {
                Write-Host "Stopping watcher..." -ForegroundColor Yellow
                break
            }
        }
    }
    finally {
        # Cleanup
        Unregister-Event $job.Id
        $watcher.EnableRaisingEvents = $false
        $watcher.Dispose()
        
        # Kill background processes
        Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force -ErrorAction SilentlyContinue
    }
}

# Main execution logic
if ($BuildOnly) {
    Build-App
}
elseif ($RunOnly) {
    Run-App
}
else {
    # Default: Build and then watch
    if (Build-App) {
        Write-Host ""
        Write-Host "Choose an option:" -ForegroundColor Green
        Write-Host "  1. Run app once (manual restart needed for changes)" -ForegroundColor Cyan
        Write-Host "  2. Watch and auto-rebuild (recommended for development)" -ForegroundColor Cyan
        Write-Host ""
        
        $choice = Read-Host "Enter choice (1 or 2)"
        
        if ($choice -eq "1") {
            Run-App
        }
        elseif ($choice -eq "2") {
            Run-App
            Start-Sleep -Seconds 2
            Watch-And-Rebuild
        }
        else {
            Write-Host "Invalid choice. Exiting." -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "Script completed!" -ForegroundColor Green
