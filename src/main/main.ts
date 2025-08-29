import { app, BrowserWindow, shell, ipcMain } from 'electron'
import * as path from 'path'
import * as isDev from 'electron-is-dev'

let mainWindow: any = null

function createWindow(): void {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    titleBarStyle: 'default'
  })

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5177')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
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
  const newWindow = new BrowserWindow({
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
  });

  // Load the content based on the route
  if (isDev) {
    newWindow.loadURL(`http://localhost:5177${route}`);
  } else {
    // In production, you might want to handle this differently
    newWindow.loadFile(path.join(__dirname, `../renderer${route}.html`));
  }

  // Show window when ready
  newWindow.once('ready-to-show', () => {
    newWindow.show();
  });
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
  if (process.platform !== 'darwin') app.quit()
})

// Security: Prevent new window creation
app.on('web-contents-created', (event: any, contents: any) => {
  contents.on('new-window', (event: any, navigationUrl: string) => {
    event.preventDefault()
    shell.openExternal(navigationUrl)
  })
})
