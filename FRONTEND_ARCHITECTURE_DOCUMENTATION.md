# Frontend Architecture & Window Management Documentation

## 🏗️ **Architecture Overview**

This is a comprehensive Electron + React application with a sophisticated window management system. The frontend follows a modular service-based architecture with extensive routing and component organization.

## 📁 **Project Structure**

```
Frontend/
├── src/
│   ├── main/                    # Electron Main Process
│   │   ├── main.ts             # Main Electron process & window management
│   │   └── preload.ts          # Secure IPC bridge
│   ├── renderer/               # React Renderer Process
│   │   ├── App.tsx             # Main React app with routing
│   │   ├── main.tsx            # React entry point
│   │   └── input.css           # Tailwind CSS input
│   ├── components/             # Reusable UI components
│   │   ├── navigation/         # Navigation components
│   │   └── settings/           # Settings components
│   ├── service/                # Business logic modules
│   │   ├── Administration/     # Admin features
│   │   ├── Masters/           # Master data management
│   │   ├── Transaction/       # Transaction processing
│   │   ├── Reports/           # Report generation
│   │   ├── Utility/           # Utility functions
│   │   ├── Help/              # Help system
│   │   └── Exit/              # Exit handlers
│   ├── auth/                   # Authentication system
│   ├── pages/                  # Page components
│   ├── types/                  # TypeScript definitions
│   └── utils/                  # Utility functions
```

## 🪟 **Window Management System**

### **Window Types Available**

The application supports multiple window types through Electron's BrowserWindow API:

#### **1. Main Application Window**
- **Size**: 1200x800 pixels
- **Type**: Primary application window
- **Features**: Full navigation, dashboard, main UI
- **Security**: Sandboxed with context isolation

#### **2. Modal Windows** ⭐ **(Current Configuration)**
- **Size**: 1000x800 pixels  
- **Type**: Modal dialogs
- **Features**: 
  - Blocks parent window interaction
  - Always on top of parent
  - No minimize/maximize buttons
  - Resizable for better UX
- **Use Cases**: All service windows (forms, reports, utilities)

#### **3. Settings Window**
- **Size**: 800x600 pixels
- **Type**: Modal settings dialog
- **Features**: Application configuration

#### **4. Available Window Types in Electron**

The system can be configured to use any of these window types:

```typescript
// Regular Window
new BrowserWindow({
  width: 1000,
  height: 800,
  show: false
})

// Modal Window (Current)
new BrowserWindow({
  width: 1000,
  height: 800,
  modal: true,
  parent: mainWindow,
  minimizable: false,
  maximizable: false
})

// Frameless Window
new BrowserWindow({
  frame: false,
  titleBarStyle: 'hidden'
})

// Always On Top
new BrowserWindow({
  alwaysOnTop: true,
  skipTaskbar: true
})

// Transparent Window
new BrowserWindow({
  transparent: true,
  frame: false
})

// Fullscreen/Kiosk
new BrowserWindow({
  kiosk: true,
  // OR
  fullscreen: true
})
```

## 🔄 **Component-to-Window Mapping**

### **How Components Open Windows**

1. **Navigation Trigger**: User clicks menu item in `Navbar.tsx`
2. **Action Mapping**: Menu action maps to route + electron method
3. **IPC Communication**: `window.electronAPI.openNewWindow(route)` called
4. **Main Process**: `main.ts` receives IPC and creates BrowserWindow
5. **Route Loading**: New window loads React app with specific route
6. **Component Rendering**: Target component renders in new window

### **Service Categories & Windows**

#### **Administration Services** (11 components)
- **Loan Management**: 3 components
  - Loan Application
  - Change Loan Surety  
  - Interest Calculation Posting
- **Security**: 4 components
  - User Management
  - Role Management
  - Change Password
  - Logout User
- **Financial Year**: 4 components
  - Transfer Entries
  - Financial Year Closing
  - Balance Transfer
  - P&L Year End Process

#### **Masters Services** (14 components)
- **Account Management**: 6 components
- **Member Management**: 4 components  
- **Data Entry**: 4 components

#### **Transaction Services** (18 components)
- **Receipt & Payment**: 4 components
- **Fixed Deposit**: 3 components
- **Demand & Recovery**: 6 components
- **Other Transactions**: 5 components

#### **Reports Services** (45+ components)
- **Daily Reports**: 5 components
- **Monthly Reports**: 7 components
- **Yearly Reports**: 20+ components
- **Account Reports**: 5 components
- **Member Statements**: 9 components

#### **Utility Services** (9 components)
- **Information Tools**: 2 components
- **Calculation Tools**: 3 components
- **System Tools**: 4 components

## 🔧 **IPC Communication Architecture**

### **Secure IPC Bridge** (`preload.ts`)

```typescript
// Exposed API Methods
window.electronAPI = {
  // Window Management
  openNewWindow: (route: string) => void
  openLoanAppWindow: () => void
  openSettingsWindow: () => void
  
  // Application Control  
  quitApp: () => void
  forceQuitApp: () => void
  
  // Settings Management
  onSettingsUpdate: (callback) => void
  
  // File System (for DatabaseBackup)
  getDrives: () => Promise<Drive[]>
  getFolders: (path: string) => Promise<Folder[]>
  selectFolder: () => Promise<string>
  checkPath: (path: string) => Promise<PathInfo>
  createBackup: (source, dest) => Promise<BackupResult>
}
```

### **Main Process Handlers** (`main.ts`)

```typescript
// Window Creation Handlers
ipcMain.on('open-new-window', (event, route) => {
  // Creates modal BrowserWindow with route
})

ipcMain.on('open-loan-app-window', () => {
  // Creates loan application window
})

ipcMain.on('open-settings-window', () => {
  // Creates settings modal window
})

// Application Control
ipcMain.on('app-quit', () => {
  // Graceful application shutdown
})
```

## 🎯 **Routing System**

### **Route Structure**

The application uses React Router with 100+ routes organized by service:

```typescript
// Administration Routes
/loan-application
/change-loan-surety
/interest-calculation-posting
/user-management
/role-management

// Masters Routes  
/masters/member
/masters/signature-scanning
/masters/rd-account/opening

// Transaction Routes
/transaction/receipt-payment/payment-voucher-creation
/transaction/fixed-deposit/receipt
/transaction/journal-transfer

// Reports Routes
/reports/daily/cash-book
/reports/monthly/detail-ledger
/reports/yearly/pl-balance-sheet

// Utility Routes
/utility/database-backup
/utility/calculator
/utility/find
```

### **Route-to-Component Mapping**

Each route is lazy-loaded and maps to a specific service component:

```typescript
const DatabaseBackup = lazy(() => 
  import('../service/Utility/DatabaseBackup/page/DatabaseBackup')
);

<Route path="/utility/database-backup" element={<DatabaseBackup />} />
```

## 🔐 **Security Architecture**

### **Context Isolation & Sandboxing**

```typescript
// Main Window Security
new BrowserWindow({
  webPreferences: {
    nodeIntegration: false,        // Disable Node.js in renderer
    contextIsolation: true,        // Isolate context
    sandbox: true,                 // Enable sandbox
    webSecurity: true,             // Enable web security
    preload: path.join(__dirname, 'preload.js')
  }
})
```

### **Content Security Policy**

```typescript
// Dynamic CSP based on environment
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "connect-src 'self' " + (isDev ? "http://localhost:* ws://localhost:*" : "http://localhost:3000")
].join('; ');
```

## 📊 **Component Architecture Patterns**

### **Service Component Structure**

Each service follows a consistent pattern:

```
ServiceName/
├── page/
│   └── ServiceName.tsx         # Main component
├── hooks/                      # Custom React hooks
├── interfaces/                 # TypeScript interfaces
├── types/                      # Type definitions
├── api/                        # API service layer
└── components/                 # Sub-components
```

### **Common Component Features**

1. **Lazy Loading**: All components are lazy-loaded for performance
2. **Error Boundaries**: Protected route structure with error handling
3. **Authentication**: All routes require authentication via ProtectedRoute
4. **Responsive Design**: Tailwind CSS for responsive layouts
5. **State Management**: React hooks for local state, Context for global state

## 🎨 **UI/UX Architecture**

### **Design System**

- **CSS Framework**: Tailwind CSS
- **Component Library**: Ant Design (antd)
- **Icons**: React Icons, Lucide React
- **Styling**: CSS-in-JS with styled components

### **Navigation System**

1. **Primary Navigation**: Top navbar with dropdown menus
2. **Breadcrumb Navigation**: Context-aware breadcrumbs
3. **Modal Navigation**: Each service opens in dedicated modal window
4. **Settings Navigation**: Dedicated settings window

## 🔄 **State Management**

### **Authentication State**

```typescript
// AuthContext provides global auth state
<AuthProvider>
  <Router>
    <ProtectedRoute>
      // All authenticated routes
    </ProtectedRoute>
  </Router>
</AuthProvider>
```

### **Settings State**

- **Local Storage**: Browser localStorage for persistence
- **IPC Sync**: Settings synchronized with main process
- **Event System**: Custom events for cross-component communication

## 🚀 **Performance Optimizations**

### **Code Splitting**

- **Lazy Loading**: All service components lazy-loaded
- **Route-based Splitting**: Each route is a separate chunk
- **Dynamic Imports**: Components loaded on-demand

### **Window Management**

- **Window Reuse**: Existing windows reused when possible
- **Memory Management**: Windows properly cleaned up on close
- **Resource Optimization**: Minimal preload script for security

## 🧪 **Testing Architecture**

### **Test Structure**

```
tests/
├── unit/                       # Unit tests
├── integration/                # Integration tests
├── e2e/                        # End-to-end tests
├── accessibility/              # Accessibility tests
├── visual/                     # Visual regression tests
└── stress/                     # Performance tests
```

### **Testing Tools**

- **Unit Testing**: Jest, Vitest
- **E2E Testing**: Playwright
- **Component Testing**: React Testing Library
- **Mocking**: Electron API mocking for tests

## 📈 **Scalability Considerations**

### **Current Capacity**

- **100+ Routes**: Efficiently managed with lazy loading
- **60+ Service Components**: Modular architecture supports growth
- **Multiple Window Types**: Flexible window management system
- **Secure IPC**: Scalable communication between processes

### **Extension Points**

1. **New Services**: Add to `/service` directory with consistent structure
2. **New Window Types**: Extend window configuration in `main.ts`
3. **New Routes**: Add to `App.tsx` with lazy loading
4. **New IPC Methods**: Extend preload.ts and main.ts handlers

## 🔧 **Development Workflow**

### **Adding New Components**

1. Create service directory structure
2. Implement component with TypeScript
3. Add route to `App.tsx`
4. Add menu item to `Navbar.tsx`
5. Add IPC mapping if needed
6. Write tests

### **Window Configuration**

To modify window behavior, update the window options in `main.ts`:

```typescript
// Current Modal Configuration
const windowOptions = {
  width: 1000,
  height: 800,
  modal: true,                    // Makes window modal
  resizable: true,               // Allows resizing
  minimizable: false,            // Removes minimize button
  maximizable: false,            // Removes maximize button
  parent: mainWindow             // Sets parent for modal behavior
};
```

## 🎯 **Key Features Summary**

### **✅ Implemented Features**

- **Multi-window Architecture**: Modal windows for all services
- **Secure IPC Communication**: Context-isolated preload script
- **Comprehensive Routing**: 100+ routes with lazy loading
- **Authentication System**: Protected routes with auth context
- **Service-based Architecture**: Modular component organization
- **Real File System Access**: Database backup with actual file operations
- **Settings Management**: Persistent settings with IPC sync
- **Error Handling**: Comprehensive error boundaries and validation
- **Performance Optimization**: Code splitting and lazy loading
- **Security**: Sandboxed renderer with CSP headers

### **🔧 Configurable Aspects**

- **Window Sizes**: Easily adjustable in `main.ts`
- **Window Types**: Can switch between modal, regular, frameless, etc.
- **Security Policies**: CSP and sandbox settings configurable
- **Route Structure**: Modular routing system supports additions
- **IPC Methods**: Extensible communication system

This architecture provides a robust, secure, and scalable foundation for the loan management system with sophisticated window management capabilities.