# 🔐 Session Management Guide

Complete guide for the enhanced session management system.

## 📋 Overview

The application implements a secure session management system with the following features:

### Key Features:
1. ✅ **Login Required on Every App Launch** - No persistent sessions
2. ✅ **6-Hour Session Timeout** - Automatic logout after 6 hours
3. ✅ **Session Monitoring** - Real-time session time display
4. ✅ **Warning Before Expiry** - Alert 30 minutes before timeout
5. ✅ **Automatic Logout** - Clean session termination

---

## 🚀 How It Works

### 1. App Launch Behavior

**Every time the app is opened:**
- All previous session data is cleared
- User is redirected to login page
- Must enter credentials to access the app

**No exceptions:**
- Even if user closed app 1 minute ago
- Even if browser was just refreshed
- Even if user was previously logged in

### 2. Session Duration

**After successful login:**
- Session starts immediately
- Session lasts for **6 hours** maximum
- Timer starts counting down
- Session time is displayed in the UI

### 3. Session Timeout

**After 6 hours:**
- User is automatically logged out
- Alert message: "Your session has expired after 6 hours. Please login again."
- Redirected to login page
- Must login again to continue

### 4. Warning System

**30 minutes before expiry:**
- Warning indicator appears
- Shows remaining time in orange/red
- Gives user time to save work

---

## 💻 Implementation Details

### Frontend Changes

#### 1. AuthContext.tsx
```typescript
// Session timeout: 6 hours
const SESSION_TIMEOUT = 6 * 60 * 60 * 1000;

// Always start logged out on app launch
const getInitialState = (): AuthState => {
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('user');
  localStorage.removeItem('sessionStartTime');
  
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };
};
```

#### 2. Session Timeout Monitor
```typescript
useEffect(() => {
  if (!state.isAuthenticated) return;

  const checkSessionTimeout = () => {
    const sessionStartTime = localStorage.getItem('sessionStartTime');
    const startTime = parseInt(sessionStartTime, 10);
    const currentTime = Date.now();
    const elapsedTime = currentTime - startTime;

    if (elapsedTime >= SESSION_TIMEOUT) {
      alert('Your session has expired. Please login again.');
      logout();
    }
  };

  // Check every minute
  const intervalId = setInterval(checkSessionTimeout, 60 * 1000);
  return () => clearInterval(intervalId);
}, [state.isAuthenticated]);
```

#### 3. Session Start Time Tracking
```typescript
// On successful login
localStorage.setItem('sessionStartTime', Date.now().toString());
```

### SessionMonitor Component

**Location:** `Frontend/src/components/SessionMonitor.tsx`

**Features:**
- Displays remaining session time
- Shows warning when < 30 minutes remaining
- Updates every minute
- Auto-logout on expiry

**Usage:**
```tsx
import { SessionMonitor } from './components/SessionMonitor';

// In your navbar or header
<SessionMonitor />
```

---

## 🎯 User Experience

### Login Flow

1. **User opens app**
   ```
   App Launch → Clear Session → Show Login Page
   ```

2. **User enters credentials**
   ```
   Username: admin
   Password: admin123
   ```

3. **Successful login**
   ```
   Login → Create Session → Start Timer → Redirect to Dashboard
   ```

4. **Session active**
   ```
   Dashboard → Session Timer Running → Work Normally
   ```

5. **After 6 hours**
   ```
   Timer Expires → Alert User → Logout → Show Login Page
   ```

### Session Display

**Normal State (> 30 min remaining):**
```
🕐 5h 45m remaining
```

**Warning State (< 30 min remaining):**
```
⚠️ Session expires in 0h 25m
```

**Expired State:**
```
Alert: "Your session has expired. Please login again."
→ Redirect to login
```

---

## 🔧 Configuration

### Adjust Session Timeout

**File:** `Frontend/src/auth/context/AuthContext.tsx`

```typescript
// Change this value to adjust timeout
const SESSION_TIMEOUT = 6 * 60 * 60 * 1000; // 6 hours

// Examples:
// 1 hour:  1 * 60 * 60 * 1000
// 4 hours: 4 * 60 * 60 * 1000
// 8 hours: 8 * 60 * 60 * 1000
// 12 hours: 12 * 60 * 60 * 1000
```

### Adjust Warning Time

**File:** `Frontend/src/components/SessionMonitor.tsx`

```typescript
// Show warning this many minutes before expiry
const WARNING_TIME = 30 * 60 * 1000; // 30 minutes

// Examples:
// 15 minutes: 15 * 60 * 1000
// 30 minutes: 30 * 60 * 1000
// 60 minutes: 60 * 60 * 1000
```

---

## 📊 Testing

### Test Scenario 1: App Launch

1. Login to the app
2. Close the app/browser
3. Reopen the app
4. **Expected:** Login page shown, must login again

### Test Scenario 2: Session Timeout

1. Login to the app
2. Wait 6 hours (or change timeout to 1 minute for testing)
3. **Expected:** Alert shown, automatically logged out

### Test Scenario 3: Warning Display

1. Login to the app
2. Wait until 25 minutes remaining
3. **Expected:** Warning indicator appears in orange/red

### Test Scenario 4: Multiple Tabs

1. Open app in Tab 1, login
2. Open app in Tab 2
3. **Expected:** Tab 2 shows login page (no shared session)

---

## 🐛 Troubleshooting

### Issue 1: Session persists after app close

**Cause:** Browser caching localStorage

**Solution:**
```typescript
// Verify in AuthContext.tsx
const getInitialState = (): AuthState => {
  // These lines must be present
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('user');
  localStorage.removeItem('sessionStartTime');
  // ...
};
```

### Issue 2: Session expires too quickly

**Cause:** Incorrect timeout value

**Solution:**
```typescript
// Check this value in AuthContext.tsx
const SESSION_TIMEOUT = 6 * 60 * 60 * 1000; // Must be in milliseconds
```

### Issue 3: No warning before expiry

**Cause:** SessionMonitor not added to UI

**Solution:**
```tsx
// Add to your navbar/header component
import { SessionMonitor } from './components/SessionMonitor';

<SessionMonitor />
```

### Issue 4: Timer not updating

**Cause:** Component not re-rendering

**Solution:**
```typescript
// Verify interval is set correctly
const intervalId = setInterval(updateTimer, 60 * 1000); // Every minute
```

---

## 🔒 Security Benefits

### 1. No Persistent Sessions
- Prevents unauthorized access if device is left unattended
- Forces re-authentication on every app launch
- Reduces risk of session hijacking

### 2. Automatic Timeout
- Limits exposure time of active sessions
- Prevents indefinite access
- Complies with security best practices

### 3. Session Tracking
- Records login/logout times in database
- Enables audit trail
- Helps detect suspicious activity

### 4. Clean Logout
- Properly terminates sessions
- Clears all session data
- Updates database records

---

## 📈 Future Enhancements

### Possible Improvements:

1. **Idle Timeout**
   - Logout after X minutes of inactivity
   - Reset timer on user activity

2. **Session Extension**
   - Allow user to extend session before expiry
   - Require password confirmation

3. **Multiple Device Detection**
   - Detect login from another device
   - Force logout from previous device

4. **Session History**
   - Show user their login history
   - Display active sessions
   - Allow remote logout

5. **Configurable Timeouts**
   - Admin can set timeout per user role
   - Different timeouts for different security levels

---

## 📝 Summary

### Current Behavior:

| Event | Action |
|-------|--------|
| App Launch | Clear session, show login |
| Login Success | Start 6-hour timer |
| 5h 30m elapsed | Show warning |
| 6h elapsed | Auto logout, show alert |
| App Close | Session cleared |
| Browser Refresh | Session cleared |

### Session Lifecycle:

```
App Launch
    ↓
Clear Session
    ↓
Show Login Page
    ↓
User Logs In
    ↓
Start Session Timer (6 hours)
    ↓
User Works
    ↓
[After 5h 30m] Show Warning
    ↓
[After 6h] Auto Logout
    ↓
Show Login Page
```

---

**Last Updated:** November 2024  
**Session Timeout:** 6 hours  
**Warning Time:** 30 minutes before expiry  
**Persistent Session:** Disabled
