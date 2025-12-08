# User Application Flows Documentation

This document describes all user interaction flows, window communications, and data flows in the application. This is a living document that gets updated whenever new flows are implemented.

---

## Table of Contents

1. [Member Lookup Flow](#1-member-lookup-flow)
2. [Architecture Overview](#architecture-overview)
3. [Adding New IPC Flows](#adding-new-ipc-flows)

---

## Architecture Overview

### IPC Communication Pattern

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│  Child Window   │         │  Main Process   │         │  Parent Window  │
│  (Renderer)     │         │  (Electron)     │         │  (Renderer)     │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │                           │                           │
        │  1. send('event', data)   │                           │
        ├──────────────────────────>│                           │
        │                           │                           │
        │                           │  2. forward to parent     │
        │                           ├──────────────────────────>│
        │                           │                           │
        │                           │  3. parent processes data │
        │                           │<──────────────────────────┤
        │                           │                           │
        │  4. close child window    │                           │
        │<──────────────────────────┤                           │
        │                           │                           │
```

### Key Components

1. **preload.ts** - Exposes secure IPC channels to renderer processes
2. **main.ts** - Handles IPC events and routes messages between windows
3. **electron.d.ts** - TypeScript definitions for window APIs
4. **Component files** - Send/receive IPC messages

---

## 1. Member Lookup Flow

### Purpose
Allow users to select a member from a lookup table and automatically populate the member data in the Loan Application form.

### User Flow
1. User opens Loan Application window
2. User clicks on "Member No." field
3. Member Lookup window opens on top (Loan Application stays open)
4. User sees a searchable table of all members
5. User clicks on a member row
6. Member data is sent to Loan Application
7. Member No. field is automatically filled
8. Lookup window closes

### Technical Flow

```
┌──────────────────────┐
│  LoanDetailsTab.tsx  │
│  (Loan Application)  │
└──────────────────────┘
          │
          │ 1. User clicks Member No. field
          │    handleMemberLookup()
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│  window.electronAPI.openNewWindow()                      │
│  Route: '/loan-application/member-lookup'                │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────┐
│  MemberLookup.tsx    │
│  (Lookup Window)     │
└──────────────────────┘
          │
          │ 2. User clicks member row
          │    handleSelect(member)
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│  window.electronAPI.send('member-selected', memberData)  │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────┐
│  main.ts             │
│  IPC Handler         │
└──────────────────────┘
          │
          │ 3. ipcMain.on('member-selected')
          │    - Find loan application window
          │    - Forward data to it
          │    - Close lookup window
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│  loanAppWindow.webContents.send('member-selected', data) │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────┐
│  LoanApplication.tsx │
│  (Receives Data)     │
└──────────────────────┘
          │
          │ 4. useEffect listener
          │    window.electronAPI.ipcRenderer.on('member-selected')
          │    updateLoanDetails('memberNo', memberData.memberNo)
          │
          ▼
    ✓ Member No. field updated
    ✓ Lookup window closed
```

### Implementation Details

#### 1. Preload Configuration (`preload.ts`)

```typescript
// Valid channels for sending
const validSendChannels = [
  'member-selected',  // ← Added for member lookup
  // ... other channels
];

// Valid channels for receiving
const validReceiveChannels = [
  'member-selected',  // ← Added for member lookup
  // ... other channels
];
```

#### 2. Main Process Handler (`main.ts`)

```typescript
// Handle member selection from lookup window
ipcMain.on('member-selected', (_event, memberData) => {
  console.log('[DEBUG] Member selected:', memberData);
  
  // Find the loan application window and send the data to it
  const loanAppWindow = windowRegistry.get('/loan-application');
  if (loanAppWindow && !loanAppWindow.isDestroyed()) {
    loanAppWindow.webContents.send('member-selected', memberData);
  }
  
  // Close the lookup window
  const lookupWindow = windowRegistry.get('/loan-application/member-lookup');
  if (lookupWindow && !lookupWindow.isDestroyed()) {
    lookupWindow.close();
  }
});
```

#### 3. Sender Component (`MemberLookup.tsx`)

```typescript
const handleSelect = (member: Member) => {
  console.log('Member selected:', member);
  
  // Send member data to parent window via IPC
  if (window.electronAPI) {
    window.electronAPI.send('member-selected', member);
  }
};
```

#### 4. Receiver Component (`LoanApplication.tsx`)

```typescript
React.useEffect(() => {
  if (window.electronAPI) {
    const handleMemberSelected = (memberData: any) => {
      console.log('Received member data:', memberData);
      updateLoanDetails('memberNo', memberData.memberNo);
    };

    // Subscribe to member-selected events
    window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

    // Cleanup on unmount
    return () => {
      window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
    };
  }
}, [updateLoanDetails]);
```

#### 5. TypeScript Types (`electron.d.ts`)

```typescript
interface Window {
  electronAPI?: {
    // ... other methods
    
    // IPC Communication
    ipcRenderer?: {
      send: (channel: string, ...args: any[]) => void;
      on: (channel: string, func: (...args: any[]) => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  };
}
```

### Data Structure

```typescript
interface Member {
  memberNo: string;      // Primary identifier
  name: string;          // Member full name
  basicPay: string;      // Salary information
  dateOfRetire: string;  // Retirement date
  officeNo: string;      // Office/branch number
  address: string;       // Full address
}
```

### Window Configuration

```typescript
// main.ts - Window configurations
'/loan-application': { 
  title: 'Loan Application', 
  frameless: false, 
  width: 1100, 
  height: 800 
},
'/loan-application/member-lookup': { 
  title: 'Tabular Listing', 
  frameless: false, 
  width: 900, 
  height: 600, 
  modal: true,        // Allows opening on top of parent
  alwaysOnTop: true   // Stays on top
}
```

### Exception Rules

The Loan Application has a special exception in the single-window logic:

```typescript
// main.ts - Exception for loan-application child windows
const isLoanApplicationChild = route.startsWith('/loan-application/');
const hasLoanApplicationParent = windowRegistry.has('/loan-application');

// Allow loan-application child windows to open
if (!isModal && !(isLoanApplicationChild && hasLoanApplicationParent)) {
  // ... blocking logic
}
```

### Files Modified

- ✅ `Frontend/src/main/preload.ts` - Added IPC channels
- ✅ `Frontend/src/main/main.ts` - Added IPC handler and exception
- ✅ `Frontend/src/types/electron.d.ts` - Added TypeScript types
- ✅ `Frontend/src/service/Administration/loan/Loan Application/components/MemberLookup.tsx` - Sends data
- ✅ `Frontend/src/service/Administration/loan/Loan Application/page/LoanApplication.tsx` - Receives data
- ✅ `Frontend/src/service/Administration/loan/Loan Application/components/tabs/LoanDetailsTab.tsx` - Opens lookup

### Testing Checklist

- [ ] Loan Application window opens successfully
- [ ] Clicking Member No. field opens lookup window
- [ ] Both windows are visible simultaneously
- [ ] Lookup window displays member data from API
- [ ] Search functionality works in lookup
- [ ] Clicking a member row sends data
- [ ] Member No. field updates in Loan Application
- [ ] Lookup window closes automatically
- [ ] No console errors
- [ ] Works after app restart

---

## Adding New IPC Flows

### Step-by-Step Guide

When you need to add a new IPC communication flow, follow these steps:

#### 1. Define the Channel Name
Choose a descriptive channel name (e.g., `'account-selected'`, `'document-uploaded'`)

#### 2. Update `preload.ts`
```typescript
const validSendChannels = [
  'your-new-channel',  // Add here
];

const validReceiveChannels = [
  'your-new-channel',  // Add here
];
```

#### 3. Add Handler in `main.ts`
```typescript
ipcMain.on('your-new-channel', (_event, data) => {
  // Find target window
  const targetWindow = windowRegistry.get('/target-route');
  
  // Send data to target
  if (targetWindow && !targetWindow.isDestroyed()) {
    targetWindow.webContents.send('your-new-channel', data);
  }
  
  // Optional: Close sender window
  const senderWindow = windowRegistry.get('/sender-route');
  if (senderWindow && !senderWindow.isDestroyed()) {
    senderWindow.close();
  }
});
```

#### 4. Send from Component
```typescript
// In sender component
const handleAction = (data: any) => {
  if (window.electronAPI) {
    window.electronAPI.send('your-new-channel', data);
  }
};
```

#### 5. Receive in Component
```typescript
// In receiver component
React.useEffect(() => {
  if (window.electronAPI) {
    const handleData = (data: any) => {
      // Process received data
      console.log('Received:', data);
    };

    window.electronAPI.ipcRenderer?.on('your-new-channel', handleData);

    return () => {
      window.electronAPI.ipcRenderer?.removeAllListeners('your-new-channel');
    };
  }
}, []);
```

#### 6. Update This Documentation
Add a new section describing your flow with:
- Purpose
- User flow
- Technical flow diagram
- Implementation details
- Data structure
- Files modified
- Testing checklist

---

## Best Practices

### Security
- ✅ Always validate channel names in preload.ts
- ✅ Use `contextBridge` to expose APIs securely
- ✅ Never expose full `ipcRenderer` directly
- ✅ Validate data received from IPC

### Performance
- ✅ Clean up event listeners on component unmount
- ✅ Avoid sending large data objects (use references/IDs)
- ✅ Debounce frequent IPC calls

### Debugging
- ✅ Add console.log statements in IPC handlers
- ✅ Use `[DEBUG]` prefix for main process logs
- ✅ Check both sender and receiver console outputs
- ✅ Verify window registry has correct windows

### Error Handling
- ✅ Check if window exists before sending
- ✅ Check if window is destroyed before accessing
- ✅ Provide fallback behavior if IPC fails
- ✅ Log errors for debugging

---

## Troubleshooting

### Window Not Receiving Data
1. Check if channel is in `validReceiveChannels`
2. Verify window is in `windowRegistry`
3. Check if listener is properly attached
4. Look for console errors in both windows

### Data Not Sending
1. Check if channel is in `validSendChannels`
2. Verify `window.electronAPI` exists
3. Check if data is properly serialized
4. Look for console errors in sender window

### Window Not Closing
1. Check if window reference is correct
2. Verify window is not already destroyed
3. Check if window has unsaved changes blocking close
4. Look for errors in main process console

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-12-01 | Initial documentation with Member Lookup flow |

---

---

## 📝 Document Guidelines

**This is a LIVING DOCUMENT** - It will be continuously updated as new flows are added.

### When to Update:
- ✅ New window-to-window communication added
- ✅ New user interaction flow implemented
- ✅ Data flow patterns changed
- ✅ IPC channels added or modified

### How to Update:
1. Add new flow as a numbered section
2. Follow the same structure as existing flows
3. Update Table of Contents
4. Update Version History
5. Keep all flows in this single file

---

**Last Updated:** December 1, 2024  
**Maintained By:** Development Team  
**File Location:** `Frontend/docs/USER_APPLICATION_FLOWS.md`

**Related Docs:** 
- [Window State Implementation](../WINDOW_STATE_IMPLEMENTATION.md)
- [Frontend Architecture](../FRONTEND_ARCHITECTURE_DOCUMENTATION.md)
