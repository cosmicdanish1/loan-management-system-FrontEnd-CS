import { app, BrowserWindow, ipcMain, shell } from 'electron';
import * as path from 'path';
import * as isDev from 'electron-is-dev';

// Global references to windows
let mainWindow: BrowserWindow | null = null;
let settingsWindow: BrowserWindow | null = null;

// Type declarations for Electron modules
declare global {
  namespace Electron {
    interface Screen {
      getPrimaryDisplay(): { workAreaSize: { width: number; height: number } };
    }
  }
}

// Helper function to safely access mainWindow
function getMainWindow(): BrowserWindow {
  if (!mainWindow) {
    throw new Error('Main window is not initialized');
  }
  return mainWindow;
}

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
      preload: isDev
        ? path.join(__dirname, 'preload.js')
        : path.join(__dirname, 'preload.js'),
      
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
    const window = getMainWindow();
    if (isDev) {
      // In development, load from Vite dev server
      window.loadURL('http://localhost:5177')
        .catch(err => {
          console.error('Failed to load dev server:', err);
        });

      // Open the DevTools in development mode
      window.webContents.on('did-frame-finish-load', () => {
        window.webContents.openDevTools();
      });
    } else {
      // In production, load from file
      window.loadFile(path.join(__dirname, '../renderer/index.html'))
        .catch(err => {
          console.error('Failed to load index.html:', err);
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
      settingsWindow.focus();
      return;
    }

    const settingsWindowOptions: Electron.BrowserWindowConstructorOptions = {
      width: 800,
      height: 600,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js'),
        webSecurity: true
      },
      show: false,
      title: 'Settings',
      modal: true
    };
    
    // Only add parent if mainWindow exists and is not destroyed
    if (mainWindow && !mainWindow.isDestroyed()) {
      settingsWindowOptions.parent = mainWindow;
    }
    
    settingsWindow = new BrowserWindow(settingsWindowOptions);

    // Handle settings updates from the settings window
    ipcMain.on('update-settings', (_event, settings) => {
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
      settingsWindow.loadURL('http://localhost:5177/settings');
      settingsWindow.webContents.openDevTools();
    } else {
      settingsWindow.loadFile(path.join(__dirname, '../renderer/index.html'), {
        hash: '/settings'
      });
    }

    // Show window when ready
    settingsWindow.once('ready-to-show', () => {
      settingsWindow?.show();
    });

    // Handle window closed
    settingsWindow.on('closed', () => {
      settingsWindow = null;
    });
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) {
  app.quit()
}

// IPC Handlers for application control
ipcMain.on('app-quit', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.close();
  }
  app.quit();
});

ipcMain.on('app-quit-force', () => {
  app.exit(0);
});

// IPC Handlers for window management
ipcMain.handle('open-loan-app-window', () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  
  if (isDev) {
    win.loadURL('http://localhost:3000/loan-application');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'), {
      hash: '/loan-application'
    });
  }
  
  return win.id;
});

// Remove this duplicate handler as it's using the wrong port (3000)
// The main implementation is in the ipcMain.on('open-new-window', ...) handler below


// Handle new window requests from renderer
ipcMain.on('open-new-window', (event, route: string) => {
  console.log('[DEBUG] open-new-window handler called with route:', route);
  try {
    if (typeof route !== 'string') {
      console.error('Invalid route provided to open-new-window');
      return;
    }

    const windowOptions: Electron.BrowserWindowConstructorOptions = {
      width: 1000,
      height: 800,
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        preload: path.join(__dirname, 'preload.js')
      }
    };

    // Only set parent if mainWindow exists and is not destroyed
    if (mainWindow && !mainWindow.isDestroyed()) {
      windowOptions.parent = mainWindow;
    }

    const newWindow = new BrowserWindow(windowOptions);

    console.log('[DEBUG] Creating new browser window for route:', route);

    // Handle external links
    newWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (!url.startsWith('http://localhost') && !url.startsWith('app://')) {
        shell.openExternal(url);
        return { action: 'deny' };
      }
      return { action: 'allow' };
    });

    // Ensure route starts with a slash and remove any duplicate slashes
    const normalizedRoute = `/${route.replace(/^\/+/, '')}`;
    console.log(`[DEBUG] Normalized route: '${normalizedRoute}'`);
    
    // Construct the URL based on the environment
    let url: string;
    if (isDev) {
      url = new URL(normalizedRoute, 'http://localhost:5177').toString();
    } else {
      const filePath = path.join(__dirname, '../renderer/index.html');
      url = `file://${filePath}#${normalizedRoute}`;
    }
    
    console.log(`[DEBUG] Constructed URL: '${url}'`);
    
    console.log('[DEBUG] Loading URL in new window:', url);
    newWindow.loadURL(url);
    
    // Log when the window is ready to show
    newWindow.on('ready-to-show', () => {
      console.log('[DEBUG] Window ready to show for route:', route);
    });
    
    // Log any window errors
    newWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.error(`[ERROR] Failed to load window for route ${route}:`, {
        errorCode,
        errorDescription,
        url
      });
    });

    newWindow.once('ready-to-show', () => {
      newWindow.show();
    });

    newWindow.on('closed', () => {
      // Clean up references if needed
    });
  } catch (error) {
    console.error('Error creating new window:', error);
  }
});

// Handle loan app window requests
ipcMain.on('open-loan-app-window', () => {
  const windowOptions: Electron.BrowserWindowConstructorOptions = {
    width: 1000,
    height: 800,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    }
  };

  // Only set parent if mainWindow exists and is not destroyed
  if (mainWindow && !mainWindow.isDestroyed()) {
    windowOptions.parent = mainWindow;
  }

  const loanAppWindow = new BrowserWindow(windowOptions);

  // Handle external links
  loanAppWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('http://localhost') && !url.startsWith('app://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const url = isDev 
    ? 'http://localhost:5177/loan-application'
    : `file://${path.join(__dirname, '../renderer/index.html')}#/loan-application`;

  loanAppWindow.loadURL(url);

  if (isDev) {
    loanAppWindow.webContents.openDevTools();
  }

  loanAppWindow.once('ready-to-show', () => {
    loanAppWindow.show();
  });
});

ipcMain.on('open-settings-window', () => {
  // If settings window already exists, focus it
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return;
  }

  const windowOptions: Electron.BrowserWindowConstructorOptions = {
    width: 800,
    height: 600,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    },
    modal: true
  };

  // Only set parent if mainWindow exists and is not destroyed
  if (mainWindow && !mainWindow.isDestroyed()) {
    windowOptions.parent = mainWindow;
  }

  settingsWindow = new BrowserWindow(windowOptions);

  // Handle external links
  settingsWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('http://localhost') && !url.startsWith('app://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const url = isDev 
    ? 'http://localhost:5177/settings'
    : `file://${path.join(__dirname, '../renderer/index.html')}#/settings`;

  settingsWindow.loadURL(url);

  if (isDev) {
    settingsWindow.webContents.openDevTools();
  }

  settingsWindow.once('ready-to-show', () => {
    settingsWindow?.show();
  });

  settingsWindow.on('closed', () => {
    settingsWindow = null;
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
app.on('web-contents-created', (_event, contents) => {
  contents.on('new-window', (event: any, navigationUrl: string) => {
    event.preventDefault()
    shell.openExternal(navigationUrl)
  })
})
