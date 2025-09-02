const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Window management
  openLoanAppWindow: () => ipcRenderer.send('open-loan-app-window'),
  openNewWindow: (route: string) => ipcRenderer.send('open-new-window', route),
  
  // Application control
  quitApp: () => ipcRenderer.send('app-quit'),
  forceQuitApp: () => ipcRenderer.send('app-quit-force'),
  
  // Example: Send a message to the main process
  sendMessage: (message: string) => ipcRenderer.send('message', message),
  
  // Example: Receive a message from the main process
  onMessage: (callback: (message: string) => void) => {
    ipcRenderer.on('message', (_event: any, message: string) => callback(message))
  },
  
  // Example: Get app version
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Example: Open external link
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
  
  // Settings window
  openSettingsWindow: () => ipcRenderer.send('open-settings-window'),
  onSettingsUpdate: (callback: (settings: any) => void) => {
    ipcRenderer.on('settings-updated', (_event: any, settings: any) => callback(settings))
  }
})

// For backward compatibility
declare global {
  interface Window {
    electron?: {
      ipcRenderer: {
        send: (channel: string, ...args: any[]) => void;
        on: (channel: string, func: (...args: any[]) => void) => void;
        removeAllListeners: (channel: string) => void;
      };
    };
  }
}

// Expose ipcRenderer for legacy code
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', {
      ipcRenderer: {
        send: (channel: string, ...args: unknown[]) => ipcRenderer.send(channel, ...args),
        on: (channel: string, func: (...args: unknown[]) => void) => {
          ipcRenderer.on(channel, (_event: Electron.IpcRendererEvent, ...args: unknown[]) => func(...args));
        },
        removeAllListeners: (channel: string) => {
          ipcRenderer.removeAllListeners(channel);
        }
      }
    });
  } catch (error) {
    console.error('Failed to expose electron API:', error);
  }
}

// Remove all listeners when the window is closed
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    ipcRenderer.removeAllListeners('message')
  })
}
