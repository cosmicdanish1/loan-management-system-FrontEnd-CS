// Type definitions for the Electron API exposed via contextBridge
declare interface Window {
  electronAPI: {
    openLoanAppWindow: () => void;
    openNewWindow: (route: string) => void;
    [key: string]: any; // Allow dynamic method access
  };
}
