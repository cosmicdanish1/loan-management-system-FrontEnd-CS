import { app, BrowserWindow, ipcMain, shell } from 'electron';
import * as path from 'path';
import * as isDev from 'electron-is-dev';
import * as fs from 'fs';
import * as os from 'os';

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

  // Set up CSP headers - more permissive for development
  let csp = [
    "default-src 'self'",
    // Script sources - allow unsafe-eval in dev for HMR
    "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : "") + " https://unpkg.com",
    // Style sources
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    // Font sources
    "font-src 'self' https://fonts.gstatic.com data:",
    // Image sources
    "img-src 'self' data: blob: https:",
    // Connect sources - allow all localhost connections in dev, restrict in prod
    isDev
      ? "connect-src 'self' http://localhost:* ws://localhost:* wss://localhost:*"
      : "connect-src 'self' http://localhost:3001 ws://localhost:5177",
    // Media sources
    "media-src 'self'",
    // Object sources
    "object-src 'none'",
    // Frame sources
    "frame-src 'self'",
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
    mainWindow?.maximize(); // Maximize the window first
    mainWindow?.show();
    mainWindow?.focus(); // FIXED: Ensure main window has focus
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Settings update handler (moved here to avoid duplication)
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
// Removed duplicate 'open-loan-app-window' handler - now using unified window system below


// ===== OPTIMIZED WINDOW MANAGEMENT =====

// ===== COMPREHENSIVE WINDOW CONFIGURATIONS =====
// All window configurations for the entire application
// Modify any window's size, type, and behavior here
const WINDOW_CONFIGS: Record<string, {
  title: string;
  frameless: boolean;
  width?: number;
  height?: number;
  modal?: boolean;
  resizable?: boolean;
  alwaysOnTop?: boolean;
  singleton?: boolean; // Only one instance allowed
}> = {

  // Common Components
  '/common/member-lookup': { title: 'Tabular Listing', frameless: false, width: 900, height: 600, modal: true, alwaysOnTop: true },

  // ===== ADMINISTRATION SECTION =====

  // Loan Management
  '/loan-application': { title: 'Loan Application', frameless: false, width: 1100, height: 800 },
  '/change-loan-surety': { title: 'Change Loan Surety', frameless: false, width: 900, height: 700 },
  '/interest-calculation-posting': { title: 'Interest Calculation / Posting', frameless: false, width: 1000, height: 750 },

  // Daily Operations
  '/day-end': { title: 'Day End', frameless: false, width: 800, height: 600 },
  '/interest-calculation': { title: 'Interest Calculation', frameless: false, width: 1000, height: 700 },
  '/deposit-loan-slab': { title: 'Deposit/Loan Slab', frameless: false, width: 900, height: 700 },
  '/head-addition-modification': { title: 'Head Addition / Modification', frameless: false, width: 900, height: 650 },
  '/head-opening-balance': { title: 'Head Opening Balance', frameless: false, width: 900, height: 650 },

  // Security Management
  '/user-management': { title: 'Create / Modify Users', frameless: false, width: 1000, height: 700, modal: true },
  '/role-management': { title: 'Configure UserLevel Default Rights', frameless: false, width: 900, height: 650, modal: true },
  '/change-password': { title: 'Change Password', frameless: false, width: 500, height: 400, modal: true, singleton: true },
  '/logout-user': { title: 'LogOut User', frameless: false, width: 600, height: 450, modal: true },

  // Financial Year Management
  '/financial-year/transfer-entries': { title: 'Transfer Entries For Closing', frameless: false, width: 1100, height: 800 },
  '/financial-year/closing': { title: 'Financial Year Closing', frameless: false, width: 1000, height: 750 },
  '/financial-year/balance-transfer': { title: 'Balance Transfer', frameless: false, width: 900, height: 700 },
  '/financial-year/pl-process': { title: 'P and L Year End Process', frameless: false, width: 1000, height: 750 },

  // Business Rules & Printing
  '/modify-business-rules': { title: 'Modify Business Rules', frameless: false, width: 1000, height: 700 },
  '/demand-print-order': { title: 'Demand Print Order', frameless: false, width: 800, height: 600 },

  // Certificate Setting and Printing
  '/certificate/parameter-setting': { title: 'Certificate Parameter Setting', frameless: false, width: 900, height: 650 },
  '/certificate/fd-printing': { title: 'Fixed Deposit Certificate Printing', frameless: false, width: 1000, height: 700 },
  '/certificate/share-printing': { title: 'Share Certificate Printing', frameless: false, width: 1000, height: 700 },
  '/certificate/passbook-parameter': { title: 'Passbook Parameter Setting', frameless: false, width: 900, height: 650 },

  // Member Statement Reports
  '/reports/member-statement/saving-statement': { title: 'Saving Statement', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/rd-statement': { title: 'RD Statement', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/fd-statement': { title: 'FD Statement', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/member-statement': { title: 'Member Statement', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/rd-statement-new': { title: 'RD Statement New', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/fd-statement-new': { title: 'FD Statement New', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/new-share-certificate': { title: 'New Share Certificate', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/interest-certificate': { title: 'Interest Certificate', frameless: false, width: 1000, height: 750 },
  '/reports/member-statement/loan-nil-certificate': { title: 'Loan Nil Certificate', frameless: false, width: 1000, height: 750 },

  // ===== MASTERS SECTION =====

  '/masters/member': { title: 'Member Master', frameless: false, width: 1200, height: 850 },
  '/masters/signature-scanning': { title: 'Signature Scanning', frameless: false, width: 1000, height: 700 },
  '/masters/rd-account/opening': { title: 'RD A/c Opening', frameless: false, width: 1000, height: 750 },
  '/masters/rd-account/pass': { title: 'Pass RD A/C', frameless: false, width: 900, height: 650 },
  '/masters/saving-account-opening': { title: 'Saving A/c Opening', frameless: false, width: 1000, height: 750 },
  '/masters/wing-office': { title: 'Wing / Office Master', frameless: false, width: 800, height: 600 },
  '/masters/modify-fd-account': { title: 'Modify FD A/cr', frameless: false, width: 900, height: 700 },
  '/masters/modify-member-balance': { title: 'Modify Member Balance', frameless: false, width: 800, height: 600 },
  '/masters/cast-category': { title: 'Cast Category', frameless: false, width: 700, height: 500 },
  '/masters/designation': { title: 'Designation Master', frameless: false, width: 700, height: 500 },
  '/masters/data-entry': { title: 'Data Entry', frameless: false, width: 900, height: 700 },
  '/masters/data-entry/option1': { title: 'Data Entry Option 1', frameless: false, width: 900, height: 700 },

  // ===== TRANSACTION SECTION =====

  // Receipt & Payment
  '/transaction/receipt-payment/payment-voucher-creation': { title: 'Payment Voucher Creation', frameless: false, width: 1000, height: 750 },
  '/transaction/receipt-payment/voucher-payment': { title: 'Voucher Payment', frameless: false, width: 900, height: 700 },
  '/transaction/receipt-payment/receipt': { title: 'Receipt', frameless: false, width: 900, height: 700 },
  '/transaction/receipt-payment/dividend-payment': { title: 'Dividend Payment', frameless: false, width: 1000, height: 750 },

  // Fixed Deposit
  '/transaction/fixed-deposit/receipt': { title: 'Fixed Deposit Receipt', frameless: false, width: 1000, height: 750 },
  '/transaction/fixed-deposit/interest-voucher-posting': { title: 'FD / Interest Voucher Posting', frameless: false, width: 1100, height: 800 },
  '/transaction/fixed-deposit/withdrawal-interest-payment': { title: 'FD Withdrawal / Int. Payment', frameless: false, width: 1100, height: 800 },

  // Other Transactions
  '/transaction/saving': { title: 'Saving [Receipt -- Payment]', frameless: false, width: 1000, height: 750 },
  '/transaction/journal-transfer': { title: 'Journal / Transfer Entry', frameless: false, width: 1000, height: 750 },
  '/transaction/loan-payment': { title: 'Loan Payment', frameless: false, width: 900, height: 700 },
  '/transaction/loan-sanction': { title: 'Loan Sanction', frameless: false, width: 1200, height: 800 },
  '/loan-sanction': { title: 'Loan Sanction', frameless: false, width: 1200, height: 800 },
  '/transaction/compulsory-deposit': { title: 'Compulsory Deposit Transaction', frameless: false, width: 1000, height: 750 },
  '/transaction/member-balance-transfer': { title: 'Member Balance Transfer', frameless: false, width: 900, height: 700 },
  '/transaction/pass-transactions': { title: 'Pass Transactions', frameless: false, width: 1000, height: 750 },

  // Demand / Recovery List
  '/transaction/demand-recovery/import-demand-list': { title: 'Import Demand List', frameless: false, width: 1000, height: 750 },
  '/transaction/demand-recovery/generate': { title: 'Generate', frameless: false, width: 800, height: 600 },
  '/transaction/demand-recovery/updation-ledger-posting': { title: 'Updation / Ledger Posting', frameless: false, width: 1100, height: 800 },
  '/transaction/demand-recovery/print-members-demand-list': { title: 'Print Members Demand List', frameless: false, width: 1000, height: 750 },
  '/transaction/demand-recovery/change-member-office': { title: 'Change Member Office', frameless: false, width: 800, height: 600 },
  '/transaction/demand-recovery/modify-short-recovery': { title: 'Modify Short Recovery', frameless: false, width: 900, height: 700 },

  // ===== REPORTS SECTION =====

  // Daily Reports
  '/reports/daily/cash-book': { title: 'Cash-Book', frameless: false, width: 1300, height: 900 },
  '/reports/daily/day-book': { title: 'Day-Book', frameless: false, width: 1300, height: 900 },
  '/reports/daily/day-book-sb': { title: 'Day-Book [SB]', frameless: false, width: 1300, height: 900 },
  '/reports/daily/consolidation': { title: 'Consolidation Of Daily A/c', frameless: false, width: 1300, height: 900 },

  // General Reports
  '/reports/member-ledger': { title: 'Member Ledger Report', frameless: false, width: 1400, height: 950 },
  '/reports/general-ledger': { title: 'General Ledger', frameless: false, width: 1400, height: 950 },
  '/reports/member-detail-ledger': { title: 'Member Detail Ledger', frameless: false, width: 1300, height: 900 },
  '/reports/jotting-report': { title: 'Jotting Report', frameless: false, width: 1200, height: 850 },
  '/reports/account-balance': { title: 'Account Balance', frameless: false, width: 1200, height: 850 },
  '/reports/surety-register': { title: 'Surety Register', frameless: false, width: 1300, height: 900 },
  '/reports/deposit-due-date-register': { title: 'Deposit Due Date Register', frameless: false, width: 1300, height: 900 },
  '/reports/adhoc-reports': { title: 'AdHoc Reports', frameless: false, width: 1200, height: 850 },
  '/reports/pass-book-printing': { title: 'Pass Book Printing', frameless: false, width: 1000, height: 750 },

  // Monthly Reports
  '/reports/monthly/cash-book-monthly': { title: 'Cash Book Monthly', frameless: false, width: 1300, height: 900 },
  '/reports/monthly/detail-ledger': { title: 'Detail Ledger', frameless: false, width: 1300, height: 900 },
  '/reports/monthly/bank-detail-ledger': { title: 'Bank Detail Ledger', frameless: false, width: 1300, height: 900 },
  '/reports/monthly/defaulter-list': { title: 'Defaulter List', frameless: false, width: 1200, height: 850 },
  '/reports/monthly/new-loan-disbursed': { title: 'New Loan Disbursed', frameless: false, width: 1200, height: 850 },
  '/reports/monthly/member-loan-ledger': { title: 'Member Loan Ledger', frameless: false, width: 1300, height: 900 },

  // Print Vouchers
  '/reports/monthly/print-vouchers/receipt-payment': { title: 'Receipt/Payment Voucher', frameless: false, width: 1100, height: 800 },
  '/reports/monthly/print-vouchers/journal-transfer': { title: 'Journal/Transfer Voucher', frameless: false, width: 1100, height: 800 },

  // Yearly Reports
  '/reports/yearly/pl-balance-sheet': { title: 'P & L/ Balance Sheet', frameless: false, width: 1400, height: 950 },
  '/reports/yearly/voters-withdrawal-list': { title: 'Voters/Withdrawal List', frameless: false, width: 1300, height: 900 },

  // Interest List Reports
  '/reports/yearly/interest-list/dividend-report': { title: 'Dividend Report', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/interest-list/dividend-paid': { title: 'Dividend Paid', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/interest-list/cd-md-shrt': { title: 'Int. List CD/MD/SHRt', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/interest-list/dividend-warrant': { title: 'Dividend Warrant', frameless: false, width: 1200, height: 850 },

  // Customized Trial Balance
  '/reports/yearly/customized-trial-balance/define-trial-balance': { title: 'Define Trial Balance', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/customized-trial-balance/open-trial-balance': { title: 'Open Trial Balance', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/customized-trial-balance/define-balance-sheet': { title: 'Define BalanceSheet', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/customized-trial-balance/open-balance-sheet': { title: 'Open BalanceSheet', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/customized-trial-balance/define-pl': { title: 'Define P & L', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/customized-trial-balance/open-pl': { title: 'Open P & L', frameless: false, width: 1300, height: 900 },

  // Member Reports
  '/reports/yearly/member-loan-detail': { title: 'Member Loan Detail', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/share-warrant-printing': { title: 'Share Warrent Printing', frameless: false, width: 1100, height: 800 },
  '/reports/yearly/annual-member-statement': { title: 'Annual Member Statement', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/yearly-member-statement': { title: 'Yearly Member Statement', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-ledger': { title: 'Member Ledger', frameless: false, width: 1300, height: 900 },
  '/reports/yearly/member-statement': { title: 'Member Statement', frameless: false, width: 1200, height: 850 },

  // Member Statement Sub-Reports
  '/reports/yearly/member-statement/saving-statement': { title: 'Saving Statement', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-statement/rd-statement': { title: 'RD Statement', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-statement/fd-statement': { title: 'FD Statement', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-statement/rd-statement-new': { title: 'RD Statement New', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-statement/fd-statement-new': { title: 'FD Statement New', frameless: false, width: 1200, height: 850 },
  '/reports/yearly/member-statement/new-share-certificate': { title: 'New Share Certificate', frameless: false, width: 1000, height: 750 },
  '/reports/yearly/member-statement/interest-certificate': { title: 'Interest Certificate', frameless: false, width: 1000, height: 750 },
  '/reports/yearly/member-statement/loan-nil-certificate': { title: 'Loan Nil Certificate', frameless: false, width: 1000, height: 750 },

  // Account Reports
  '/reports/account-reports/account-closing-register': { title: 'Account Closing Register', frameless: false, width: 1300, height: 900 },
  '/reports/account-reports/fixed-deposit-certificate': { title: 'Fixed Deposit Certificate', frameless: false, width: 1100, height: 800 },
  '/reports/account-reports/share-certificate': { title: 'Share Certificate', frameless: false, width: 1100, height: 800 },
  '/reports/account-reports/recurring-details': { title: 'Recurring Details', frameless: false, width: 1200, height: 850 },
  '/reports/account-reports/recovery-details': { title: 'Recovery Details', frameless: false, width: 1200, height: 850 },
  '/reports/account-reports/loan-contributions-register': { title: 'Loan Contributions Register', frameless: false, width: 1300, height: 900 },
  '/reports/account-reports/lien-account-information': { title: 'Lien Account Information', frameless: false, width: 1100, height: 800 },

  // ===== UTILITY SECTION =====

  // Premature Information
  '/utility/premature-information/rd': { title: 'Premature Information For RD A/c', frameless: false, width: 900, height: 700 },
  '/utility/premature-information/sb': { title: 'Premature Information For SB A/c', frameless: false, width: 900, height: 700 },

  // Utility Tools
  '/utility/calculator': { title: 'Loan Calculator', frameless: false, width: 1200, height: 800, resizable: true, alwaysOnTop: false, singleton: true },
  '/utility/find': { title: 'Find & Search', frameless: false, width: 1000, height: 700, resizable: true, alwaysOnTop: false, singleton: true },
  '/utility/member-balance': { title: 'Member Balance', frameless: false, width: 900, height: 700 },
  '/utility/emi-chart': { title: 'EMI Chart', frameless: false, width: 800, height: 600 },
  '/utility/database-backup': { title: 'Database BackUp', frameless: true, width: 1200, height: 900 },
  '/utility/update-saving-interest': { title: 'Update Saving Intt.', frameless: false, width: 800, height: 600 },
  '/utility/interest-receivable-received-statement': { title: 'Interest Receivable/Received Statement', frameless: false, width: 1200, height: 850 },

  // ===== HELP SECTION =====

  '/help/about': { title: 'About', frameless: false, width: 600, height: 500, modal: true, singleton: true },
  '/help/contents': { title: 'Contents', frameless: false, width: 800, height: 700, singleton: true },

  // ===== EXIT SECTION =====

  '/exit/option1': { title: 'Exit Option 1', frameless: false, width: 500, height: 400, modal: true },

  // ===== SPECIAL WINDOWS =====

  '/settings': { title: 'Settings', frameless: false, width: 900, height: 700, modal: true, singleton: true },

  // ===== ANALYTICS WINDOWS =====

  '/analytics-dashboard': { title: 'Analytics Dashboard', frameless: false, width: 1200, height: 850, resizable: true, singleton: true },
  '/analytics-realtime': { title: 'Real-time Analytics Dashboard', frameless: false, width: 1600, height: 1000, resizable: true, singleton: true },
};

// Constants
const DEV_SERVER_URL = 'http://localhost:5177';
const PRELOAD_PATH = path.join(__dirname, 'preload.js');

// Window registry for all windows (singleton and duplicate prevention)
const windowRegistry = new Map<string, BrowserWindow>();

// ===== WINDOW STATE PERSISTENCE =====

interface WindowState {
  width: number;
  height: number;
  x?: number;
  y?: number;
  isMaximized?: boolean;
}

interface WindowStates {
  [route: string]: WindowState;
}

// Path to store window states
const WINDOW_STATES_PATH = path.join(os.homedir(), '.loan-management-window-states.json');

// Load saved window states
const loadWindowStates = (): WindowStates => {
  try {
    if (fs.existsSync(WINDOW_STATES_PATH)) {
      const data = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[ERROR] Failed to load window states:', error);
  }
  return {};
};

// Save window states
const saveWindowStates = (states: WindowStates): void => {
  try {
    fs.writeFileSync(WINDOW_STATES_PATH, JSON.stringify(states, null, 2));
    console.log('[DEBUG] Window states saved successfully');
  } catch (error) {
    console.error('[ERROR] Failed to save window states:', error);
  }
};

// Get current window state
const getWindowState = (window: BrowserWindow): WindowState => {
  const bounds = window.getBounds();
  return {
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    isMaximized: window.isMaximized()
  };
};



// Save window state when window changes
const setupWindowStateTracking = (window: BrowserWindow, route: string): void => {
  const saveState = () => {
    const states = loadWindowStates();
    states[route] = getWindowState(window);
    saveWindowStates(states);
  };

  // Save state on resize, move, and maximize/unmaximize
  window.on('resize', saveState);
  window.on('move', saveState);
  window.on('maximize', saveState);
  window.on('unmaximize', saveState);
};

// Reset all window states
const resetWindowStates = (): void => {
  try {
    if (fs.existsSync(WINDOW_STATES_PATH)) {
      fs.unlinkSync(WINDOW_STATES_PATH);
      console.log('[DEBUG] Window states reset successfully');
    }
  } catch (error) {
    console.error('[ERROR] Failed to reset window states:', error);
  }
};

// Utility functions
const isValidRoute = (route: string): boolean => {
  return typeof route === 'string' && route.length > 0;
};

const normalizeRoute = (route: string): string => {
  return `/${route.replace(/^\/+/, '')}`;
};

const constructURL = (route: string): string => {
  const normalizedRoute = normalizeRoute(route);
  if (isDev) {
    // Force hash routing for consistency with HashRouter in renderer
    return `${DEV_SERVER_URL}/#${normalizedRoute}`;
  } else {
    const filePath = path.join(__dirname, '../renderer/index.html');
    return `file://${filePath}#${normalizedRoute}`;
  }
};

const getWindowConfig = (route: string) => {
  // Normalize route for lookup (trim spaces and trailing slashes)
  const normalizedKey = route.trim().replace(/\/$/, '');

  const config = WINDOW_CONFIGS[normalizedKey];
  if (config) {
    return config;
  }

  // Generate default configuration for unknown routes
  const routeParts = route.split('/');
  const title = routeParts.pop()?.replace(/-/g, ' ') || 'Window';

  return {
    title: `${title.charAt(0).toUpperCase()}${title.slice(1)}`,
    frameless: false,
    width: 1000,
    height: 800
  };
};

const setupWindowEventHandlers = (window: BrowserWindow, route: string) => {
  // Handle external links
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('http://localhost') && !url.startsWith('app://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // Error handling
  window.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error(`[ERROR] Failed to load window for route ${route}:`, {
      errorCode,
      errorDescription
    });
  });

  // Ready to show
  window.once('ready-to-show', () => {
    console.log(`[DEBUG] Window ready to show for route: ${route}`);
    console.log(`[DEBUG] Window bounds before show:`, window.getBounds());
    console.log(`[DEBUG] Window visible before show:`, window.isVisible());

    window.show();
    window.focus(); // Ensure window gets focus

    // For modal windows, ensure they're properly focused
    const windowConfig = getWindowConfig(route);
    if (windowConfig.modal) {
      window.moveTop();
      window.setAlwaysOnTop(true);
      // Briefly disable always on top to allow normal interaction
      setTimeout(() => {
        if (!window.isDestroyed()) {
          window.setAlwaysOnTop(false);
        }
      }, 100);
    }

    console.log(`[DEBUG] Window shown for route: ${route}`);
    console.log(`[DEBUG] Window bounds after show:`, window.getBounds());
    console.log(`[DEBUG] Window visible after show:`, window.isVisible());
  });

  // Cleanup on close
  window.on('closed', () => {
    windowRegistry.delete(route);
    console.log(`[DEBUG] Window closed for route: ${route}`);

    // FIXED: Focus main window when child window closes
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.focus();
      mainWindow.show();
    }
  });
};

const createWindowWithConfig = (route: string, config: any): BrowserWindow => {
  console.log(`[DEBUG] Creating window for route: ${route} with config:`, config);

  // Load saved window states
  const savedStates = loadWindowStates();
  const savedState = savedStates[route];

  // For modal windows, ensure they appear in the center of the screen
  let windowX: number | undefined = savedState?.x;
  let windowY: number | undefined = savedState?.y;

  if (config.modal && (!windowX || !windowY)) {
    // Center modal windows on screen
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
    const windowWidth = config.width || 1000;
    const windowHeight = config.height || 800;

    windowX = Math.round((screenWidth - windowWidth) / 2);
    windowY = Math.round((screenHeight - windowHeight) / 2);
    console.log(`[DEBUG] Centering modal window at: ${windowX}, ${windowY}`);
  }

  const windowOptions: Electron.BrowserWindowConstructorOptions = {
    // Use saved dimensions or default config
    width: savedState?.width || config.width || 1000,
    height: savedState?.height || config.height || 800,
    ...(windowX !== undefined && { x: windowX }),
    ...(windowY !== undefined && { y: windowY }),
    show: false,
    frame: !config.frameless,
    titleBarStyle: config.frameless ? 'hidden' : 'default',
    title: config.title,
    resizable: config.resizable !== false, // Default to true unless explicitly false
    minimizable: true,
    maximizable: config.resizable !== false,
    modal: config.modal || false,
    alwaysOnTop: config.alwaysOnTop || false,
    autoHideMenuBar: true, // Hide the menu bar (File, Edit, View, Window, Help)
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: PRELOAD_PATH
    }
  };

  console.log(`[DEBUG] Window options:`, windowOptions);

  // FIXED: Set parent for modal windows
  if (config.modal) {
    // For loan-application child windows, set loan-application as parent
    if (route.startsWith('/loan-application/')) {
      const loanAppWindow = windowRegistry.get('/loan-application');
      if (loanAppWindow && !loanAppWindow.isDestroyed()) {
        windowOptions.parent = loanAppWindow;
      }
    }
    // For member-balance child windows, set member-balance as parent
    else if (route.startsWith('/utility/member-balance/')) {
      const memberBalanceWindow = windowRegistry.get('/utility/member-balance');
      if (memberBalanceWindow && !memberBalanceWindow.isDestroyed()) {
        windowOptions.parent = memberBalanceWindow;
      }
    }
    // For other modals, set main window as parent
    else if (mainWindow && !mainWindow.isDestroyed()) {
      windowOptions.parent = mainWindow;
    }
  }

  const newWindow = new BrowserWindow(windowOptions);

  // Set the window title explicitly after creation
  newWindow.setTitle(config.title);

  // Remove the menu bar completely for all windows
  newWindow.setMenuBarVisibility(false);

  // ADDED: Setup window state tracking
  setupWindowStateTracking(newWindow, route);

  // Apply saved maximized state after window is ready
  if (savedState?.isMaximized) {
    newWindow.once('ready-to-show', () => {
      newWindow.maximize();
    });
  }

  // Setup event handlers
  setupWindowEventHandlers(newWindow, route);

  // Load URL
  const url = constructURL(route);
  console.log(`[DEBUG] Loading URL: ${url} with saved state:`, savedState);
  console.log(`[DEBUG] Window bounds:`, newWindow.getBounds());
  console.log(`[DEBUG] Window visible:`, newWindow.isVisible());

  newWindow.loadURL(url).then(() => {
    console.log(`[DEBUG] URL loaded successfully for route: ${route}`);
  }).catch(error => {
    console.error(`[ERROR] Failed to load URL for route ${route}:`, error);
  });

  // Add additional debugging for page load events
  newWindow.webContents.on('did-start-loading', () => {
    console.log(`[DEBUG] Started loading page for route: ${route}`);
  });

  newWindow.webContents.on('did-finish-load', () => {
    console.log(`[DEBUG] Finished loading page for route: ${route}`);
    newWindow.setTitle(config.title);
  });

  newWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    console.error(`[ERROR] Failed to load page for route ${route}:`, {
      errorCode,
      errorDescription,
      validatedURL
    });
  });

  // Force set title after page loads (prevents page from overriding it)
  newWindow.webContents.on('did-finish-load', () => {
    newWindow.setTitle(config.title);
  });

  // Also set title when page title changes (prevents React from overriding it)
  newWindow.webContents.on('page-title-updated', (event) => {
    event.preventDefault();
    newWindow.setTitle(config.title);
  });

  // Open DevTools in development
  if (isDev && !config.modal) {
    newWindow.webContents.openDevTools();
  }

  return newWindow;
};

// ===== UNIFIED IPC HANDLERS =====

// Main window creation handler
ipcMain.on('open-new-window', (_event, route: string) => {
  console.log(`[DEBUG] Opening new window for route: ${route}`);

  try {
    if (!isValidRoute(route)) {
      console.error('Invalid route provided to open-new-window');
      return;
    }

    const config = getWindowConfig(route);
    console.log(`[DEBUG] Window config for ${route}:`, config);

    // ===== SINGLE ACTIVE WINDOW LOGIC =====

    // Check if this is a modal window (allowed to open on top of existing windows)
    const isModal = config.modal === true;
    console.log(`[DEBUG] Is modal window: ${isModal}`);

    // FIXED: Modal windows should always be allowed to open - skip all blocking logic
    if (isModal) {
      console.log(`[DEBUG] Allowing modal window ${route} to open - skipping blocking logic`);
    } else {
      // Exception: Allow child windows for loan-application and member-balance routes
      const isLoanApplicationChild = route.startsWith('/loan-application/');
      const hasLoanApplicationParent = windowRegistry.has('/loan-application');
      const isMemberBalanceChild = route.startsWith('/utility/member-balance/');
      const hasMemberBalanceParent = windowRegistry.has('/utility/member-balance');
      const isCommonLookup = route.includes('member-lookup');

      console.log(`[DEBUG] Route analysis:`, {
        isModal,
        isLoanApplicationChild,
        hasLoanApplicationParent,
        isMemberBalanceChild,
        hasMemberBalanceParent,
        isCommonLookup
      });

      // Child windows with proper parents should be allowed
      // Only block standalone non-modal windows
      const isAllowedChildWindow = (isLoanApplicationChild && hasLoanApplicationParent) ||
        (isMemberBalanceChild && hasMemberBalanceParent) || isCommonLookup;

      console.log(`[DEBUG] Child window check:`, {
        isAllowedChildWindow,
        isLoanApplicationChild,
        hasLoanApplicationParent,
        isMemberBalanceChild,
        hasMemberBalanceParent
      });

      if (!isAllowedChildWindow) {
        // Check if we already have an active standalone window
        const windows = BrowserWindow.getAllWindows();
        const activeStandaloneWindow = windows.find(w =>
          w !== mainWindow &&
          !w.isDestroyed() &&
          w.isVisible() &&
          !w.getParentWindow()
        );

        if (activeStandaloneWindow) {
          console.log(`[DEBUG] Blocked opening ${route} because a standalone window is already active.`);
          activeStandaloneWindow.focus();
          activeStandaloneWindow.flashFrame(true);
          return;
        }
      }
    }

    // ======================================

    // FIXED: Prevent duplicate windows for all windows (not just singletons)
    const existingWindow = windowRegistry.get(route);
    if (existingWindow && !existingWindow.isDestroyed()) {
      console.log(`[DEBUG] Window already exists for route: ${route}, focusing existing window`);
      existingWindow.focus();
      existingWindow.show();
      return;
    }

    const newWindow = createWindowWithConfig(route, config);

    // FIXED: Register all windows to prevent duplicates
    windowRegistry.set(route, newWindow);

    // If this is a Feature Window (non-modal), we want to ensure Main Window is accessible but maybe visually indicates it's "parent"
    // But for "Single Active Window" strictly, we just let it be.

    // When a Feature Window closes, ensure Main Window gets focus
    if (!isModal) {
      newWindow.on('closed', () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.focus();
        }
      });
    }

  } catch (error) {
    console.error(`[ERROR] Failed to create window for route ${route}:`, error);
  }
});

// Generic window opener handler (for backward compatibility and new usage)
ipcMain.on('open-window', (_event, options: { route: string; title?: string; width?: number; height?: number; modal?: boolean; resizable?: boolean }) => {
  console.log(`[DEBUG] Opening window with options:`, options);

  if (!options || !options.route) {
    console.error('Invalid options provided to open-window');
    return;
  }

  // Use the unified window system
  ipcMain.emit('open-new-window', null as any, options.route);
});

// Advanced window opener handler for analytics and other special windows
ipcMain.on('open-advanced-window', (_event, options: {
  url: string;
  title: string;
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  maximizable?: boolean;
  resizable?: boolean;
  webPreferences?: any;
}) => {
  console.log(`[DEBUG] Opening advanced window with options:`, options);

  if (!options || !options.url) {
    console.error('Invalid options provided to open-advanced-window');
    return;
  }

  // Extract route from URL
  const route = options.url.replace(/^\/+/, '/');

  // Check if window already exists
  const existingWindow = windowRegistry.get(route);
  if (existingWindow && !existingWindow.isDestroyed()) {
    console.log(`[DEBUG] Advanced window already exists for route: ${route}, focusing existing window`);
    existingWindow.focus();
    existingWindow.show();
    return;
  }

  // Create custom window configuration
  const customConfig = {
    title: options.title,
    frameless: false,
    width: options.width,
    height: options.height,
    resizable: options.resizable !== false,
    maximizable: options.maximizable !== false,
    singleton: true, // Analytics windows should be singleton
  };

  try {
    const newWindow = createWindowWithConfig(route, customConfig);
    windowRegistry.set(route, newWindow);

    // Set minimum size if provided
    if (options.minWidth && options.minHeight) {
      newWindow.setMinimumSize(options.minWidth, options.minHeight);
    }

    console.log(`[DEBUG] Advanced window created for route: ${route}`);
  } catch (error) {
    console.error(`[ERROR] Failed to create advanced window for route ${route}:`, error);
  }
});

// Specific handlers that use the unified system
ipcMain.on('open-loan-app-window', () => {
  ipcMain.emit('open-new-window', null as any, '/loan-application');
});

ipcMain.on('open-settings-window', () => {
  // Handle settings window specially since it has existing logic
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return;
  }

  const config = getWindowConfig('/settings');
  settingsWindow = createWindowWithConfig('/settings', config);

  // Settings-specific cleanup
  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
});

// Handle member selection from lookup window
ipcMain.on('member-selected', (_event, memberData) => {
  console.log('[DEBUG] Member selected:', memberData);

  // Broadcast to EVERY registered window
  windowRegistry.forEach((win, route) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('member-selected', memberData);
      console.log(`[DEBUG] Broadcasted member-selected to: ${route}`);
    }
  });

  // Also send to main window, just in case it's not in the registry
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('member-selected', memberData);
  }

  // Close all known lookup window types
  const lookupRoutes = [
    '/common/member-lookup',
    '/common/member-lookup',
    '/common/member-lookup'
  ];

  lookupRoutes.forEach(route => {
    const lookupWin = windowRegistry.get(route);
    if (lookupWin && !lookupWin.isDestroyed()) {
      lookupWin.close();
      console.log(`[DEBUG] Closed lookup window: ${route}`);
    }
  });
});

// Handle loan sanctioned event
ipcMain.on('loan-sanctioned', (_event, loanData) => {
  console.log('[DEBUG] Loan sanctioned:', loanData);

  // Broadcast to ALL registered windows
  windowRegistry.forEach((win, route) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('loan-sanctioned', loanData);
      console.log(`[DEBUG] Broadcasted loan-sanctioned to: ${route}`);
    }
  });

  // Also send to main window
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('loan-sanctioned', loanData);
  }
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

// ===== WINDOW STATE MANAGEMENT IPC HANDLERS =====

// Reset all window states
ipcMain.on('reset-window-states', () => {
  console.log('[DEBUG] Resetting all window states');
  resetWindowStates();

  // Close all open windows except main window to apply reset
  const windows = BrowserWindow.getAllWindows();
  windows.forEach(win => {
    if (win !== mainWindow && !win.isDestroyed()) {
      win.close();
    }
  });

  // Clear window registry
  windowRegistry.clear();
});

// Get current window states (for settings display)
ipcMain.handle('get-window-states', () => {
  return loadWindowStates();
});

// Print content handler
ipcMain.handle('print-content', async (_event, htmlContent: string) => {
  try {
    // Create a new hidden window for printing
    const printWindow = new BrowserWindow({
      width: 800,
      height: 600,
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: false, // Need to disable sandbox for printing
      },
    });

    // Load the HTML content
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);

    // Wait for content to load
    await new Promise<void>(resolve => {
      printWindow.webContents.once('dom-ready', () => resolve());
    });

    // Print the content with correct options
    return new Promise<{ success: boolean }>((resolve, reject) => {
      printWindow.webContents.print({
        silent: false,
        printBackground: true
      }, (success, failureReason) => {
        printWindow.close();
        if (success) {
          resolve({ success: true });
        } else {
          reject(new Error(failureReason));
        }
      });
    });
  } catch (error) {
    console.error('Print error:', error);
    throw error;
  }
});

// Window control handlers for frameless windows
ipcMain.on('window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.minimize();
  }
});

ipcMain.on('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  }
});

ipcMain.on('window-unmaximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.unmaximize();
  }
});

ipcMain.on('window-close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.close();
  }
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
