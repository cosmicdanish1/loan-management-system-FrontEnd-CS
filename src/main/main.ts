import { app, BrowserWindow, shell, ipcMain, screen } from 'electron'
import * as path from 'path'
import * as isDev from 'electron-is-dev'

// Store settings window reference
let settingsWindow: BrowserWindow | null = null

let mainWindow: any = null

function createWindow(): void {
  // Create the browser window with security-focused settings
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      // Security settings
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      
      // Performance settings
      webgl: false,
      plugins: false,
      experimentalFeatures: false,
      
      // Required settings
      preload: path.join(__dirname, 'preload.js'),
      
      // Additional security settings
      nodeIntegrationInWorker: false,
      nodeIntegrationInSubFrames: false,
      
      // Disable features that could be exploited
      webviewTag: false,
      navigateOnDragDrop: false,
      
      // Enable additional security features
      disableBlinkFeatures: 'Auxclick'
    },
    show: false,
    titleBarStyle: 'default',
    autoHideMenuBar: true
  })

  // Set up CSP headers
  let csp = [
    "default-src 'self'",
    // Restrict script sources to only what's necessary
    "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : "") + " https://unpkg.com",
    // Restrict style sources
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    // Font sources
    "font-src 'self' https://fonts.gstatic.com data:",
    // Image sources
    "img-src 'self' data: blob: https:",
    // Connect sources - restrict to necessary domains
    "connect-src 'self' http://localhost:* ws://localhost:5177 https://api.example.com",
    // Media sources
    "media-src 'self'",
    // Object sources
    "object-src 'none'",
    // Frame sources
    "frame-src 'self' https://www.youtube.com",
    // Form actions
    "form-action 'self'",
    // Base URI
    "base-uri 'self'"
  ].join('; ');

  // Set CSP and other security headers
  mainWindow.webContents.session.webRequest.onHeadersReceived(
    (details: Electron.OnHeadersReceivedListenerDetails, 
     callback: (response: Electron.HeadersReceivedResponse) => void) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [csp],
          'X-Content-Type-Options': ['nosniff'],
          'X-Frame-Options': ['SAMEORIGIN'],
          'X-XSS-Protection': ['1; mode=block']
        }
      });
    }
  );

  // Load the app
  const loadApp = () => {
    if (isDev) {
      // In development, load from the Vite dev server
      mainWindow.loadURL('http://localhost:5177')
        .catch((err: Error) => {
          console.error('Failed to load dev server:', err);
          setTimeout(loadApp, 1000); // Retry after 1 second
        });
      
      // Open DevTools in a separate window for better security
      mainWindow.webContents.on('did-frame-finish-load', () => {
        mainWindow?.webContents.openDevTools({ mode: 'detach' });
      });
    } else {
      // In production, load the built files
      mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
        .catch((err: Error) => {
          console.error('Failed to load production build:', err);
        });
    }
  };
  
  // Initial load
  loadApp();

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
  })
  
  // IPC handler for opening settings window
  ipcMain.on('open-settings-window', () => {
    if (settingsWindow) {
      settingsWindow.focus()
      return
    }

    const { width, height } = screen.getPrimaryDisplay().workAreaSize
    settingsWindow = new BrowserWindow({
      width: 800,
      height: 600,
      x: Math.round((width - 800) / 2),
      y: Math.round((height - 600) / 2),
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js'),
        webSecurity: true
      },
      parent: mainWindow,
      modal: true,
      show: false,
      title: 'Settings',
      resizable: true,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      autoHideMenuBar: true
    });

    // Handle settings updates from the settings window
    ipcMain.on('update-settings', (event, settings) => {
      // Broadcast to all windows
      const windows = BrowserWindow.getAllWindows();
      windows.forEach(win => {
        if (win.webContents && !win.isDestroyed()) {
          win.webContents.send('settings-updated', settings);
        }
      });
      
      // Also update the main window directly
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('settings-updated', settings);
      }
    });

    // Load the settings page
    if (isDev) {
      settingsWindow.loadURL('http://localhost:5177/settings')
      settingsWindow.webContents.openDevTools()
    } else {
      settingsWindow.loadFile(path.join(__dirname, '../renderer/index.html'), {
        hash: '/settings'
      })
    }

    // Show window when ready
    settingsWindow.once('ready-to-show', () => {
      settingsWindow?.show()
    })

    // Handle window closed
    settingsWindow.on('closed', () => {
      settingsWindow = null
    })
  })

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

// This method will be called when Electron has finished initialization
// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) {
  app.quit()
}

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) {
  app.quit()
}

// IPC handler for opening loan application window
ipcMain.on('open-loan-app-window', () => {
  const loanAppWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    title: 'Loan Application',
    parent: mainWindow,
    modal: true
  })

  // Load the loan app content
  if (isDev) {
    loanAppWindow.loadURL('http://localhost:5177/loan-application')
  } else {
    loanAppWindow.loadFile(path.join(__dirname, '../renderer/loan-application.html'))
  }

  // Show window when ready
  loanAppWindow.once('ready-to-show', () => {
    loanAppWindow.show()
  });
});

// IPC handler for opening generic new windows
ipcMain.on('open-new-window', (event, route: string) => {
  // Default window options
  const defaultOptions = {
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    title: 'Application',
    parent: mainWindow,
    modal: true
  };

  // Customize options based on route
  const windowOptions = { ...defaultOptions };
  
  // Set specific size for Change Loan Surety
  if (route === '/change-loan-surety') {
    windowOptions.width = 945;  // Your desired width
    windowOptions.height = 580;  // Your desired height
  }

  const newWindow = new BrowserWindow(windowOptions);

  // Load the content based on the route
  if (isDev) {
    newWindow.loadURL(`http://localhost:5177${route}`);
  } else {
    newWindow.loadFile(path.join(__dirname, `../renderer${route}.html`));
  }
  
  newWindow.once('ready-to-show', () => {
    newWindow.show();
  });
});

// Handle graceful quit
ipcMain.on('app-quit', () => {
  // Close all windows gracefully
  const windows = BrowserWindow.getAllWindows();
  windows.forEach(win => {
    if (!win.isDestroyed()) {
      win.close();
    }
  });
  
  // Give some time for cleanup
  setTimeout(() => {
    app.quit();
  }, 100);
});

// Handle force quit
ipcMain.on('app-quit-force', () => {
  // Force quit the application
  app.exit(0);
});

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
  settingsWindow = null
})

// Security: Prevent new window creation
app.on('web-contents-created', (event: any, contents: any) => {
  contents.on('new-window', (event: any, navigationUrl: string) => {
    event.preventDefault()
    shell.openExternal(navigationUrl)
  })
})
