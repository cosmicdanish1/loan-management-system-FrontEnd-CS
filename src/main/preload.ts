const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Window management
  openLoanAppWindow: () => ipcRenderer.send('open-loan-app-window'),
  openNewWindow: (route: string) => ipcRenderer.send('open-new-window', route),
  
  // Example: Send a message to the main process
  sendMessage: (message: string) => ipcRenderer.send('message', message),
  
  // Example: Receive a message from the main process
  onMessage: (callback: (message: string) => void) => {
    ipcRenderer.on('message', (_event: any, message: string) => callback(message))
  },
  
  // Example: Get app version
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Example: Open external link
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url)
})

// Remove all listeners when the window is closed
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    ipcRenderer.removeAllListeners('message')
  })
}
