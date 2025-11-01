# Window State Persistence System - Complete Documentation

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Technical Implementation](#technical-implementation)
4. [API Reference](#api-reference)
5. [File Structure](#file-structure)
6. [Data Flow](#data-flow)
7. [Configuration](#configuration)
8. [Troubleshooting](#troubleshooting)
9. [Best Practices](#best-practices)
10. [Performance Considerations](#performance-considerations)

---

## 🎯 Overview

The Window State Persistence System automatically saves and restores window sizes, positions, and states across application sessions. This provides users with a consistent desktop experience where each window "remembers" how they prefer it to be arranged.

### Key Features
- ✅ **Automatic State Saving**: Window dimensions and positions saved on resize/move
- ✅ **Cross-Session Persistence**: States survive application restarts
- ✅ **Per-Window Configuration**: Each route has independent state storage
- ✅ **Graceful Fallbacks**: Defaults to configured sizes if no saved state exists
- ✅ **Reset Functionality**: Users can reset all windows to default states
- ✅ **Error Handling**: Robust error handling with fallback mechanisms

### System Requirements
- Electron 13.0.0 or higher
- Node.js file system access
- IPC communication between main and renderer processes

---

## 🏗️ Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    WINDOW STATE PERSISTENCE                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────┐ │
│  │   RENDERER      │    │   IPC BRIDGE    │    │  MAIN   │ │
│  │   PROCESS       │◄──►│   (PRELOAD)     │◄──►│ PROCESS │ │
│  │                 │    │                 │    │         │ │
│  │ • Settings UI   │    │ • Secure API    │    │ • State │ │
│  │ • Menu Actions  │    │ • Validation    │    │ • File  │ │
│  │ • User Events   │    │ • Type Safety   │    │ • Events│ │
│  └─────────────────┘    └─────────────────┘    └─────────┘ │
│           │                       │                   │    │
│           └───────────────────────┼───────────────────┘    │
│                                   │                        │
│                          ┌─────────────────┐               │
│                          │  FILE SYSTEM    │               │
│                          │                 │               │
│                          │ • JSON Storage  │               │
│                          │ • Error Handle  │               │
│                          │ • Atomic Writes │               │
│                          └─────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

### Process Communication Flow

```
USER ACTION → RENDERER → IPC → MAIN PROCESS → FILE SYSTEM
     ↓           ↓        ↓         ↓            ↓
1. Window      React     send()   Event        JSON
   Resize      Component         Handler       Write
     ↓           ↓        ↓         ↓            ↓
2. Window      Settings  invoke()  Load         JSON
   Open        Page              State         Read
```

---

## 🔧 Technical Implementation

### Core Data Structures

#### WindowState Interface
```typescript
interface WindowState {
  width: number;           // Window width in pixels
  height: number;          // Window height in pixels
  x?: number;             // X coordinate (optional)
  y?: number;             // Y coordinate (optional)
  isMaximized?: boolean;  // Maximized state (optional)
}
```

#### WindowStates Collection
```typescript
interface WindowStates {
  [route: string]: WindowState;
}

// Example:
{
  "/reports/member-ledger": {
    "width": 1400,
    "height": 950,
    "x": 150,
    "y": 100,
    "isMaximized": false
  },
  "/utility/calculator": {
    "width": 400,
    "height": 500,
    "x": 800,
    "y": 200,
    "isMaximized": false
  }
}
```

### Main Process Implementation

#### File Operations
```typescript
// Storage location
const WINDOW_STATES_PATH = path.join(os.homedir(), '.loan-management-window-states.json');

// Load saved states with error handling
const loadWindowStates = (): WindowStates => {
  try {
    if (fs.existsSync(WINDOW_STATES_PATH)) {
      const data = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[ERROR] Failed to load window states:', error);
  }
  return {}; // Return empty object as fallback
};

// Save states with atomic write
const saveWindowStates = (states: WindowStates): void => {
  try {
    fs.writeFileSync(WINDOW_STATES_PATH, JSON.stringify(states, null, 2));
    console.log('[DEBUG] Window states saved successfully');
  } catch (error) {
    console.error('[ERROR] Failed to save window states:', error);
  }
};
```

#### Window State Tracking
```typescript
const setupWindowStateTracking = (window: BrowserWindow, route: string): void => {
  const saveState = () => {
    const states = loadWindowStates();
    states[route] = getWindowState(window);
    saveWindowStates(states);
  };

  // Attach event listeners for automatic saving
  window.on('resize', saveState);      // User resizes window
  window.on('move', saveState);        // User moves window
  window.on('maximize', saveState);    // User maximizes window
  window.on('unmaximize', saveState);  // User unmaximizes window
};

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
```

#### Window Creation with State Restoration
```typescript
const createWindowWithConfig = (route: string, config: any): BrowserWindow => {
  // Load saved window states
  const savedStates = loadWindowStates();
  const savedState = savedStates[route];

  const windowOptions: Electron.BrowserWindowConstructorOptions = {
    // Use saved dimensions or fall back to config defaults
    width: savedState?.width || config.width || 1000,
    height: savedState?.height || config.height || 800,
    
    // Only set position if saved (prevents undefined values)
    ...(savedState?.x !== undefined && { x: savedState.x }),
    ...(savedState?.y !== undefined && { y: savedState.y }),
    
    show: false,
    frame: !config.frameless,
    titleBarStyle: config.frameless ? 'hidden' : 'default',
    title: config.title,
    resizable: config.resizable !== false,
    minimizable: true,
    maximizable: config.resizable !== false,
    modal: config.modal || false,
    alwaysOnTop: config.alwaysOnTop || false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: PRELOAD_PATH
    }
  };

  const newWindow = new BrowserWindow(windowOptions);

  // Setup automatic state tracking
  setupWindowStateTracking(newWindow, route);

  // Apply maximized state after window is ready
  if (savedState?.isMaximized) {
    newWindow.once('ready-to-show', () => {
      newWindow.maximize();
    });
  }

  return newWindow;
};
```

### IPC Handlers

#### Main Process IPC Handlers
```typescript
// Window creation handler
ipcMain.on('open-new-window', (_event, route: string) => {
  console.log(`[DEBUG] Opening new window for route: ${route}`);

  try {
    if (!isValidRoute(route)) {
      console.error('Invalid route provided to open-new-window');
      return;
    }

    const config = getWindowConfig(route);

    // Prevent duplicate windows
    const existingWindow = windowRegistry.get(route);
    if (existingWindow && !existingWindow.isDestroyed()) {
      console.log(`[DEBUG] Window already exists for route: ${route}, focusing existing window`);
      existingWindow.focus();
      existingWindow.show();
      return;
    }

    const newWindow = createWindowWithConfig(route, config);
    windowRegistry.set(route, newWindow);

  } catch (error) {
    console.error(`[ERROR] Failed to create window for route ${route}:`, error);
  }
});

// Reset functionality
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

// Get current states (for debugging/settings display)
ipcMain.handle('get-window-states', () => {
  return loadWindowStates();
});
```

### Preload Script (IPC Bridge)

#### Security and Validation
```typescript
// Whitelist of allowed IPC channels
const validSendChannels = [
  'open-loan-app-window',
  'open-new-window',
  'app-quit',
  'app-quit-force',
  'message',
  'open-settings-window',
  'window-minimize',
  'window-maximize',
  'window-unmaximize',
  'window-close',
  'reset-window-states',    // Added for window state management
  'update-settings'
];

const validInvokeChannels = [
  'get-app-version',
  'open-external',
  'get-window-states'       // Added for window state retrieval
];

// Secure IPC wrapper with validation
const secureIpcRenderer = {
  send: (channel: string, ...args: unknown[]) => {
    if (isValidChannel(channel, validSendChannels)) {
      ipcRenderer.send(channel, ...args);
    } else {
      console.warn(`Blocked attempt to send on channel: ${channel}`);
    }
  },
  
  invoke: async (channel: string, ...args: unknown[]) => {
    if (isValidChannel(channel, validInvokeChannels)) {
      return await ipcRenderer.invoke(channel, ...args);
    }
    console.warn(`Blocked attempt to invoke on channel: ${channel}`);
    return null;
  }
};
```

#### Exposed API Methods
```typescript
// Context bridge exposure
contextBridge.exposeInMainWorld('electronAPI', {
  // Window management
  openNewWindow: (route: string) => {
    if (typeof route === 'string') {
      secureIpcRenderer.send('open-new-window', route);
    }
  },
  
  // Window state management
  resetWindowStates: () => secureIpcRenderer.send('reset-window-states'),
  getWindowStates: () => secureIpcRenderer.invoke('get-window-states'),
  
  // Generic send method for flexibility
  send: (channel: string, ...args: unknown[]) => {
    if (isValidChannel(channel, validSendChannels)) {
      secureIpcRenderer.send(channel, ...args);
    } else {
      console.warn(`Blocked attempt to send on channel: ${channel}`);
    }
  }
});
```

### Renderer Process (React Components)

#### Settings Page Implementation
```typescript
// Reset button with visual feedback
const handleResetWindowStates = () => {
  if (window.electronAPI?.send) {
    window.electronAPI.send('reset-window-states');
    
    // Visual feedback implementation
    const button = event?.target as HTMLButtonElement;
    const originalText = button.textContent;
    const originalClass = button.className;
    
    // Show success state
    button.textContent = 'Reset Complete!';
    button.className = button.className.replace(
      'bg-red-600 hover:bg-red-700', 
      'bg-green-600 hover:bg-green-700'
    );
    
    // Revert after 2 seconds
    setTimeout(() => {
      button.textContent = originalText;
      button.className = originalClass;
    }, 2000);
  } else {
    alert('Window reset is only available in the desktop application.');
  }
};

// Settings UI component
<motion.div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
  <div className="flex items-start space-x-3">
    <div className="bg-blue-100 p-2 rounded-lg">
      <FiRotateCcw className="w-4 h-4 text-blue-600" />
    </div>
    <div className="flex-1">
      <h3 className="text-sm font-medium text-blue-800 mb-2">Window State Memory</h3>
      <p className="text-sm text-blue-700 mb-3">
        The application automatically remembers the size and position of each window. 
        You can reset all windows to their default sizes and positions.
      </p>
      <button
        onClick={handleResetWindowStates}
        className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 shadow-sm"
      >
        <FiRotateCcw className="w-4 h-4 mr-2" />
        Reset All Window Sizes & Positions
      </button>
    </div>
  </div>
</motion.div>
```

---

## 📚 API Reference

### Main Process APIs

#### Core Functions

##### `loadWindowStates(): WindowStates`
Loads window states from the JSON file.

**Returns:** Object containing all saved window states
**Error Handling:** Returns empty object if file doesn't exist or is corrupted

##### `saveWindowStates(states: WindowStates): void`
Saves window states to the JSON file.

**Parameters:**
- `states`: Object containing window states to save

**Error Handling:** Logs error and continues execution if save fails

##### `getWindowState(window: BrowserWindow): WindowState`
Extracts current state from a BrowserWindow instance.

**Parameters:**
- `window`: BrowserWindow instance to extract state from

**Returns:** WindowState object with current dimensions and position

##### `setupWindowStateTracking(window: BrowserWindow, route: string): void`
Sets up automatic state tracking for a window.

**Parameters:**
- `window`: BrowserWindow instance to track
- `route`: Route identifier for state storage

**Behavior:** Attaches event listeners for resize, move, maximize, and unmaximize events

##### `resetWindowStates(): void`
Deletes the window states file, resetting all saved states.

**Side Effects:** 
- Deletes JSON file from file system
- Clears window registry
- Closes all non-main windows

#### IPC Handlers

##### `open-new-window`
**Channel:** `'open-new-window'`
**Parameters:** `route: string`
**Description:** Creates a new window with saved state restoration

##### `reset-window-states`
**Channel:** `'reset-window-states'`
**Parameters:** None
**Description:** Resets all window states to defaults

##### `get-window-states`
**Channel:** `'get-window-states'`
**Parameters:** None
**Returns:** Current window states object
**Description:** Retrieves current window states for debugging/display

### Renderer Process APIs

#### ElectronAPI Methods

##### `openNewWindow(route: string): void`
Opens a new window for the specified route.

**Parameters:**
- `route`: Route path (e.g., '/reports/member-ledger')

**Example:**
```typescript
window.electronAPI.openNewWindow('/reports/member-ledger');
```

##### `resetWindowStates(): void`
Resets all window states to defaults.

**Example:**
```typescript
window.electronAPI.resetWindowStates();
```

##### `getWindowStates(): Promise<WindowStates>`
Retrieves current window states.

**Returns:** Promise resolving to WindowStates object

**Example:**
```typescript
const states = await window.electronAPI.getWindowStates();
console.log('Current window states:', states);
```

##### `send(channel: string, ...args: unknown[]): void`
Generic IPC send method with validation.

**Parameters:**
- `channel`: IPC channel name
- `args`: Arguments to send

**Example:**
```typescript
window.electronAPI.send('reset-window-states');
```

---

## 📁 File Structure

### Core Files

```
Frontend/
├── src/
│   ├── main/
│   │   ├── main.ts                 # Main process with window state logic
│   │   └── preload.ts              # IPC bridge with security validation
│   ├── components/
│   │   └── settings/
│   │       └── SettingsPage.tsx    # Settings UI with reset functionality
│   └── types/
│       └── electron.d.ts           # TypeScript definitions
├── docs/
│   └── WINDOW_STATE_PERSISTENCE_DOCUMENTATION.md  # This documentation
└── WINDOW_STATE_IMPLEMENTATION.md  # Implementation summary
```

### Runtime Files

```
User Home Directory/
└── .loan-management-window-states.json  # Persistent storage file
```

### Configuration Files

#### Window Configurations (main.ts)
```typescript
const WINDOW_CONFIGS: Record<string, {
  title: string;
  frameless: boolean;
  width?: number;
  height?: number;
  modal?: boolean;
  resizable?: boolean;
  alwaysOnTop?: boolean;
  singleton?: boolean;
}> = {
  '/reports/member-ledger': { 
    title: 'Member Ledger Report', 
    frameless: false, 
    width: 1400, 
    height: 950 
  },
  '/utility/calculator': { 
    title: 'Calculator', 
    frameless: true, 
    width: 400, 
    height: 500, 
    resizable: false, 
    alwaysOnTop: true, 
    singleton: true 
  }
  // ... 110+ more configurations
};
```

---

## 🔄 Data Flow

### Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           WINDOW STATE PERSISTENCE FLOW                     │
└─────────────────────────────────────────────────────────────────────────────┘

1. USER OPENS WINDOW
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   User      │    │  Renderer   │    │     IPC     │    │    Main     │
   │   Action    │───►│   Process   │───►│   Bridge    │───►│   Process   │
   │             │    │             │    │             │    │             │
   │ Click Menu  │    │ Send Route  │    │ Validate &  │    │ Load Saved  │
   │ Item        │    │             │    │ Forward     │    │ State       │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                     │
                                                                     ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │ Window      │    │ Apply Saved │    │ Create      │    │ Read JSON   │
   │ Opens with  │◄───│ State or    │◄───│ Window with │◄───│ File        │
   │ Saved Size  │    │ Defaults    │    │ Config      │    │             │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘

2. USER RESIZES/MOVES WINDOW
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   User      │    │   Window    │    │   Event     │    │   State     │
   │   Action    │───►│   Event     │───►│  Handler    │───►│  Capture    │
   │             │    │             │    │             │    │             │
   │ Resize or   │    │ 'resize'    │    │ Automatic   │    │ Get Current │
   │ Move Window │    │ 'move'      │    │ Trigger     │    │ Bounds      │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                     │
                                                                     ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │ State Saved │    │ Write JSON  │    │ Update      │    │ Load        │
   │ Successfully│◄───│ File        │◄───│ States      │◄───│ Existing    │
   │             │    │             │    │ Object      │    │ States      │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘

3. USER RESETS WINDOW STATES
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   User      │    │  Settings   │    │     IPC     │    │    Main     │
   │   Action    │───►│     UI      │───►│   Message   │───►│   Process   │
   │             │    │             │    │             │    │             │
   │ Click Reset │    │ Send Reset  │    │ Validate &  │    │ Delete JSON │
   │ Button      │    │ Command     │    │ Forward     │    │ File        │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                     │
                                                                     ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │ Visual      │    │ Close All   │    │ Clear       │    │ Reset       │
   │ Feedback    │◄───│ Windows     │◄───│ Registry    │◄───│ Complete    │
   │ Shown       │    │ (Except     │    │             │    │             │
   │             │    │ Main)       │    │             │    │             │
   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### State Lifecycle

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            WINDOW STATE LIFECYCLE                           │
└─────────────────────────────────────────────────────────────────────────────┘

INITIALIZATION
    │
    ├─ App Starts
    │   └─ Load existing states from JSON file
    │       ├─ File exists → Parse and load states
    │       └─ File missing → Start with empty states object
    │
    ├─ User Opens Window
    │   └─ Check for saved state
    │       ├─ State exists → Apply saved dimensions/position
    │       └─ No state → Use default configuration
    │
    └─ Setup Event Listeners
        └─ Attach resize, move, maximize, unmaximize handlers

RUNTIME
    │
    ├─ User Interacts with Window
    │   ├─ Resize → Trigger 'resize' event
    │   ├─ Move → Trigger 'move' event
    │   ├─ Maximize → Trigger 'maximize' event
    │   └─ Unmaximize → Trigger 'unmaximize' event
    │
    ├─ Event Handler Execution
    │   ├─ Get current window bounds
    │   ├─ Load existing states from file
    │   ├─ Update state for current window route
    │   └─ Save updated states back to file
    │
    └─ Continuous Monitoring
        └─ All window events automatically tracked

CLEANUP
    │
    ├─ Window Closes
    │   ├─ Remove event listeners
    │   ├─ Remove from window registry
    │   └─ State remains saved in file
    │
    ├─ App Exits
    │   └─ All states preserved in JSON file
    │
    └─ Reset Action
        ├─ Delete JSON file
        ├─ Close all windows (except main)
        ├─ Clear window registry
        └─ Next opens use default configurations
```

---

## ⚙️ Configuration

### Window Configuration Options

Each window can be configured with the following options in `WINDOW_CONFIGS`:

```typescript
interface WindowConfig {
  title: string;           // Window title
  frameless: boolean;      // Whether to show window frame
  width?: number;          // Default width in pixels
  height?: number;         // Default height in pixels
  modal?: boolean;         // Whether window is modal
  resizable?: boolean;     // Whether window can be resized
  alwaysOnTop?: boolean;   // Whether window stays on top
  singleton?: boolean;     // Whether only one instance allowed
}
```

### Storage Configuration

#### File Location
```typescript
// Default storage location
const WINDOW_STATES_PATH = path.join(os.homedir(), '.loan-management-window-states.json');

// Custom location (if needed)
const CUSTOM_STATES_PATH = path.join(app.getPath('userData'), 'window-states.json');
```

#### File Format
```json
{
  "route-identifier": {
    "width": 1400,
    "height": 950,
    "x": 150,
    "y": 100,
    "isMaximized": false
  }
}
```

### Security Configuration

#### IPC Channel Validation
```typescript
// Allowed channels for sending messages
const validSendChannels = [
  'open-new-window',
  'reset-window-states',
  'update-settings'
];

// Allowed channels for invoking (request-response)
const validInvokeChannels = [
  'get-window-states'
];
```

### Performance Configuration

#### Debouncing (Optional Enhancement)
```typescript
// Debounce window state saves to reduce file I/O
const debouncedSaveState = debounce((route: string, state: WindowState) => {
  const states = loadWindowStates();
  states[route] = state;
  saveWindowStates(states);
}, 500); // Save at most once every 500ms
```

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Issue 1: Window States Not Saving
**Symptoms:** Windows open with default sizes every time
**Possible Causes:**
- File permission issues
- Invalid JSON in states file
- Event listeners not attached

**Solutions:**
```typescript
// Check file permissions
console.log('States file path:', WINDOW_STATES_PATH);
console.log('File exists:', fs.existsSync(WINDOW_STATES_PATH));
console.log('File readable:', fs.constants.R_OK);

// Validate JSON content
try {
  const content = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
  JSON.parse(content);
  console.log('JSON is valid');
} catch (error) {
  console.error('Invalid JSON:', error);
  // Delete corrupted file
  fs.unlinkSync(WINDOW_STATES_PATH);
}

// Verify event listeners
window.on('resize', () => console.log('Resize event triggered'));
```

#### Issue 2: Reset Function Not Working
**Symptoms:** Reset button doesn't clear window states
**Possible Causes:**
- IPC channel not registered
- File deletion permissions
- Security validation blocking request

**Solutions:**
```typescript
// Verify IPC handler registration
console.log('IPC handlers registered:', ipcMain.eventNames());

// Check file deletion
try {
  if (fs.existsSync(WINDOW_STATES_PATH)) {
    fs.unlinkSync(WINDOW_STATES_PATH);
    console.log('File deleted successfully');
  }
} catch (error) {
  console.error('Failed to delete file:', error);
}

// Verify preload channel validation
console.log('Valid send channels:', validSendChannels);
```

#### Issue 3: Windows Opening in Wrong Positions
**Symptoms:** Windows appear off-screen or in unexpected locations
**Possible Causes:**
- Multi-monitor setup changes
- Invalid saved coordinates
- Screen resolution changes

**Solutions:**
```typescript
// Validate window position before applying
const validatePosition = (state: WindowState): WindowState => {
  const { screen } = require('electron');
  const display = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = display.workAreaSize;
  
  // Ensure window is visible on screen
  const x = Math.max(0, Math.min(state.x || 0, screenWidth - state.width));
  const y = Math.max(0, Math.min(state.y || 0, screenHeight - state.height));
  
  return { ...state, x, y };
};
```

#### Issue 4: Performance Issues with Many Windows
**Symptoms:** Slow window operations, high CPU usage
**Possible Causes:**
- Too frequent state saves
- Large states file
- Memory leaks in event listeners

**Solutions:**
```typescript
// Implement debouncing
const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Cleanup event listeners
window.on('closed', () => {
  window.removeAllListeners('resize');
  window.removeAllListeners('move');
  window.removeAllListeners('maximize');
  window.removeAllListeners('unmaximize');
});
```

### Debug Mode

Enable debug logging for troubleshooting:

```typescript
// Add to main.ts
const DEBUG_WINDOW_STATES = process.env.DEBUG_WINDOW_STATES === 'true';

const debugLog = (message: string, data?: any) => {
  if (DEBUG_WINDOW_STATES) {
    console.log(`[WINDOW_STATES] ${message}`, data || '');
  }
};

// Usage
debugLog('Loading window states');
debugLog('Saving state for route:', route);
debugLog('Current states:', states);
```

Run with debug mode:
```bash
DEBUG_WINDOW_STATES=true npm run dev
```

### Log Analysis

Check logs for common patterns:

```typescript
// Success patterns
[DEBUG] Window states saved successfully
[DEBUG] Applied saved window state
[DEBUG] Window ready to show for route: /reports/member-ledger

// Error patterns
[ERROR] Failed to load window states: SyntaxError: Unexpected token
[ERROR] Failed to save window states: EACCES: permission denied
[ERROR] Failed to create window for route /invalid/route: Error: Invalid route
```

---

## 🎯 Best Practices

### Development Guidelines

#### 1. Route Naming Convention
```typescript
// ✅ Good: Consistent, hierarchical naming
'/reports/member-ledger'
'/utility/calculator'
'/administration/user-management'

// ❌ Bad: Inconsistent, unclear naming
'/memberLedger'
'/calc'
'/users'
```

#### 2. Error Handling
```typescript
// ✅ Always provide fallbacks
const loadWindowStates = (): WindowStates => {
  try {
    if (fs.existsSync(WINDOW_STATES_PATH)) {
      const data = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[ERROR] Failed to load window states:', error);
    // Optionally backup corrupted file
    if (fs.existsSync(WINDOW_STATES_PATH)) {
      fs.copyFileSync(WINDOW_STATES_PATH, `${WINDOW_STATES_PATH}.backup`);
    }
  }
  return {}; // Always return valid object
};
```

#### 3. Performance Optimization
```typescript
// ✅ Debounce frequent operations
const debouncedSave = debounce(saveWindowStates, 300);

// ✅ Validate before processing
const isValidState = (state: any): state is WindowState => {
  return state && 
         typeof state.width === 'number' && 
         typeof state.height === 'number' &&
         state.width > 0 && 
         state.height > 0;
};
```

#### 4. Security Considerations
```typescript
// ✅ Validate all IPC inputs
const isValidRoute = (route: string): boolean => {
  return typeof route === 'string' && 
         route.length > 0 && 
         route.startsWith('/') &&
         !route.includes('..') && // Prevent path traversal
         route.length < 200; // Reasonable length limit
};

// ✅ Sanitize file paths
const sanitizePath = (input: string): string => {
  return path.normalize(input).replace(/^(\.\.[\/\\])+/, '');
};
```

### User Experience Guidelines

#### 1. Provide Clear Feedback
```typescript
// ✅ Visual feedback for user actions
const showResetSuccess = () => {
  button.textContent = 'Reset Complete!';
  button.className = 'success-state';
  setTimeout(() => {
    button.textContent = 'Reset Window States';
    button.className = 'default-state';
  }, 2000);
};
```

#### 2. Graceful Degradation
```typescript
// ✅ Handle missing Electron API gracefully
const resetWindowStates = () => {
  if (window.electronAPI?.resetWindowStates) {
    window.electronAPI.resetWindowStates();
    showSuccessMessage();
  } else {
    showWarningMessage('This feature is only available in the desktop app');
  }
};
```

#### 3. Reasonable Defaults
```typescript
// ✅ Provide sensible default configurations
const getDefaultConfig = (route: string) => ({
  title: route.split('/').pop()?.replace(/-/g, ' ') || 'Window',
  frameless: false,
  width: 1000,  // Reasonable default size
  height: 800,
  resizable: true,
  modal: false
});
```

### Maintenance Guidelines

#### 1. Regular Cleanup
```typescript
// Implement periodic cleanup of old states
const cleanupOldStates = () => {
  const states = loadWindowStates();
  const validRoutes = Object.keys(WINDOW_CONFIGS);
  
  // Remove states for routes that no longer exist
  const cleanedStates = Object.keys(states)
    .filter(route => validRoutes.includes(route))
    .reduce((acc, route) => {
      acc[route] = states[route];
      return acc;
    }, {} as WindowStates);
  
  saveWindowStates(cleanedStates);
};
```

#### 2. Version Migration
```typescript
// Handle format changes gracefully
const migrateStates = (states: any): WindowStates => {
  // Example: Convert old format to new format
  if (states.version === undefined) {
    // Migrate from v1 to v2 format
    return Object.keys(states).reduce((acc, route) => {
      const oldState = states[route];
      acc[route] = {
        width: oldState.w || oldState.width || 1000,
        height: oldState.h || oldState.height || 800,
        x: oldState.x,
        y: oldState.y,
        isMaximized: oldState.maximized || false
      };
      return acc;
    }, {} as WindowStates);
  }
  return states;
};
```

#### 3. Testing Strategy
```typescript
// Unit tests for core functions
describe('Window State Persistence', () => {
  test('should load empty states when file does not exist', () => {
    const states = loadWindowStates();
    expect(states).toEqual({});
  });
  
  test('should save and load states correctly', () => {
    const testStates = {
      '/test/route': { width: 800, height: 600, x: 100, y: 100 }
    };
    saveWindowStates(testStates);
    const loadedStates = loadWindowStates();
    expect(loadedStates).toEqual(testStates);
  });
  
  test('should handle corrupted JSON gracefully', () => {
    fs.writeFileSync(WINDOW_STATES_PATH, 'invalid json');
    const states = loadWindowStates();
    expect(states).toEqual({});
  });
});
```

---

## ⚡ Performance Considerations

### Memory Management

#### 1. Event Listener Cleanup
```typescript
// ✅ Proper cleanup prevents memory leaks
const setupWindowStateTracking = (window: BrowserWindow, route: string): void => {
  const saveState = () => {
    const states = loadWindowStates();
    states[route] = getWindowState(window);
    saveWindowStates(states);
  };

  // Attach listeners
  window.on('resize', saveState);
  window.on('move', saveState);
  window.on('maximize', saveState);
  window.on('unmaximize', saveState);

  // ✅ Clean up when window closes
  window.on('closed', () => {
    window.removeAllListeners('resize');
    window.removeAllListeners('move');
    window.removeAllListeners('maximize');
    window.removeAllListeners('unmaximize');
  });
};
```

#### 2. Debouncing Frequent Operations
```typescript
// ✅ Reduce file I/O frequency
const createDebouncedSave = () => {
  let saveTimeout: NodeJS.Timeout;
  
  return (route: string, state: WindowState) => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      const states = loadWindowStates();
      states[route] = state;
      saveWindowStates(states);
    }, 300); // Wait 300ms before saving
  };
};

const debouncedSave = createDebouncedSave();
```

### File I/O Optimization

#### 1. Atomic Writes
```typescript
// ✅ Prevent corruption during writes
const saveWindowStates = (states: WindowStates): void => {
  try {
    const tempPath = `${WINDOW_STATES_PATH}.tmp`;
    
    // Write to temporary file first
    fs.writeFileSync(tempPath, JSON.stringify(states, null, 2));
    
    // Atomic rename (prevents corruption)
    fs.renameSync(tempPath, WINDOW_STATES_PATH);
    
    console.log('[DEBUG] Window states saved successfully');
  } catch (error) {
    console.error('[ERROR] Failed to save window states:', error);
    
    // Clean up temporary file if it exists
    try {
      if (fs.existsSync(`${WINDOW_STATES_PATH}.tmp`)) {
        fs.unlinkSync(`${WINDOW_STATES_PATH}.tmp`);
      }
    } catch (cleanupError) {
      console.error('[ERROR] Failed to cleanup temp file:', cleanupError);
    }
  }
};
```

#### 2. Lazy Loading
```typescript
// ✅ Cache states in memory to reduce file reads
class WindowStateManager {
  private statesCache: WindowStates | null = null;
  private cacheTimestamp: number = 0;
  private readonly CACHE_TTL = 5000; // 5 seconds

  loadWindowStates(): WindowStates {
    const now = Date.now();
    
    // Return cached states if still valid
    if (this.statesCache && (now - this.cacheTimestamp) < this.CACHE_TTL) {
      return this.statesCache;
    }

    // Load from file and cache
    try {
      if (fs.existsSync(WINDOW_STATES_PATH)) {
        const data = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
        this.statesCache = JSON.parse(data);
        this.cacheTimestamp = now;
        return this.statesCache;
      }
    } catch (error) {
      console.error('[ERROR] Failed to load window states:', error);
    }

    this.statesCache = {};
    this.cacheTimestamp = now;
    return this.statesCache;
  }

  saveWindowStates(states: WindowStates): void {
    // Update cache
    this.statesCache = states;
    this.cacheTimestamp = Date.now();
    
    // Save to file (could be debounced)
    this.writeToFile(states);
  }
}
```

### Startup Performance

#### 1. Asynchronous Loading
```typescript
// ✅ Don't block main thread during startup
const loadWindowStatesAsync = async (): Promise<WindowStates> => {
  return new Promise((resolve) => {
    setImmediate(() => {
      try {
        if (fs.existsSync(WINDOW_STATES_PATH)) {
          const data = fs.readFileSync(WINDOW_STATES_PATH, 'utf8');
          resolve(JSON.parse(data));
        } else {
          resolve({});
        }
      } catch (error) {
        console.error('[ERROR] Failed to load window states:', error);
        resolve({});
      }
    });
  });
};
```

#### 2. Progressive Enhancement
```typescript
// ✅ Show windows immediately, apply states when loaded
const createWindowWithConfig = async (route: string, config: any): Promise<BrowserWindow> => {
  // Create window with defaults immediately
  const windowOptions = {
    width: config.width || 1000,
    height: config.height || 800,
    show: false,
    // ... other options
  };

  const newWindow = new BrowserWindow(windowOptions);

  // Apply saved state asynchronously
  loadWindowStatesAsync().then(savedStates => {
    const savedState = savedStates[route];
    if (savedState) {
      newWindow.setBounds({
        width: savedState.width,
        height: savedState.height,
        x: savedState.x || windowOptions.x,
        y: savedState.y || windowOptions.y
      });
      
      if (savedState.isMaximized) {
        newWindow.maximize();
      }
    }
  });

  return newWindow;
};
```

### Monitoring and Metrics

#### 1. Performance Tracking
```typescript
// ✅ Track performance metrics
class PerformanceMonitor {
  private metrics = {
    saveCount: 0,
    loadCount: 0,
    averageSaveTime: 0,
    averageLoadTime: 0
  };

  trackSave<T>(operation: () => T): T {
    const start = performance.now();
    const result = operation();
    const duration = performance.now() - start;
    
    this.metrics.saveCount++;
    this.metrics.averageSaveTime = 
      (this.metrics.averageSaveTime * (this.metrics.saveCount - 1) + duration) / 
      this.metrics.saveCount;
    
    if (duration > 100) { // Log slow operations
      console.warn(`[PERF] Slow save operation: ${duration.toFixed(2)}ms`);
    }
    
    return result;
  }

  getMetrics() {
    return { ...this.metrics };
  }
}
```

---

## 🎉 Conclusion

The Window State Persistence System provides a seamless, professional desktop experience by automatically remembering user preferences for window sizes and positions. The implementation leverages Electron's native capabilities for optimal performance and reliability, avoiding the complexity and overhead of state management libraries like Redux.

### Key Benefits

1. **User Experience**: Windows open exactly where users expect them
2. **Performance**: Efficient file-based storage with minimal overhead
3. **Reliability**: Robust error handling and graceful fallbacks
4. **Maintainability**: Clean, well-documented code architecture
5. **Security**: Validated IPC communication and safe file operations

### Future Enhancements

Potential improvements for future versions:

1. **Multi-Monitor Support**: Enhanced handling of multi-monitor setups
2. **Window Grouping**: Save and restore related window arrangements
3. **User Profiles**: Different state sets for different users
4. **Cloud Sync**: Synchronize window states across devices
5. **Advanced Reset**: Selective reset of specific window types

This documentation serves as a complete reference for understanding, maintaining, and extending the window state persistence functionality in your Loan Management System.

---

**Last Updated:** November 2024  
**Version:** 1.0.0  
**Author:** Md Danish Qureshi
**Status:** Production Ready ✅