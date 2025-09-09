# Unit Testing Documentation

## Test Commands

### Running Tests
- Run all tests once:
  ```bash
  npm test
  ```

- Run tests in watch mode (automatically re-runs on file changes):
  ```bash
  npm run test:watch
  ```

- Run tests with coverage report:
  ```bash
  npm run test:coverage
  ```

- Run a specific test file:
  ```bash
  npx jest src/service/Administration/CertificateSettingAndPrinting/CertificateParameterSetting/page/__tests__/CertificateParameterSetting.test.tsx
  ```

- Update snapshots (if using snapshot testing):
  ```bash
  npm run test:update
  ```

## Tested Components

### SettingsPage
- **Component Path**: `/src/components/settings/SettingsPage.tsx`
- **Test File**: `/src/tests/unit/components/SettingsPage.test.tsx`
- **Test Coverage**:
  - Renders with default settings
  - Toggles theme between light and dark
  - Toggles notifications
  - Changes background type
  - Updates welcome text
  - Changes text color
  - Resets background settings
  - Saves settings with animation
  - Handles file upload for background
- **Last Tested**: 2025-09-09

### SubNavbar
- **Component Path**: `/src/components/navigation/SubNavbar.tsx`
- **Test File**: `/src/tests/unit/components/SubNavbar.test.tsx`
- **Test Coverage**:
  - Renders all navigation items
  - Calls handler functions when buttons are clicked
  - Uses default settings handler when no onSettings prop is provided
  - Uses custom settings handler when provided
  - Disables buttons when no handler is provided
  - Handles development mode when electronAPI is not available
- **Last Tested**: 2025-09-09

### Navbar
- **Component Path**: `/src/components/navigation/Navbar.tsx`
- **Test File**: `/src/tests/unit/components/Navbar.test.tsx`
- **Test Coverage**:
  - Renders all main menu items
  - Opens and closes dropdown menu on menu item click
  - Handles menu item click with action
  - Handles submenu items
  - Closes menu when clicking outside
- **Last Tested**: 2025-09-09

### CertificateParameterSetting
- **Component Path**: `/src/service/Administration/CertificateSettingAndPrinting/CertificateParameterSetting/page/CertificateParameterSetting.tsx`
- **Test File**: `/src/tests/unit/components/CertificateParameterSetting.test.tsx`
- **Test Coverage**:
  - Renders with default tab
  - Switches between tabs
  - Handles format name input change
- **Last Tested**: 2025-09-09

### LoginPage
- **Component Path**: `/src/pages/LoginPage.tsx`
- **Test File**: `/src/tests/unit/pages/LoginPage.test.tsx`
- **Test Coverage**:
  - Renders login page with login form
  - Has the correct container styling
- **Last Tested**: 2025-09-09

### Dashboard
- **Component Path**: `/src/pages/dashboard/Dashboard.tsx`
- **Test File**: `/src/tests/unit/pages/Dashboard.test.tsx`
- **Test Coverage**:
  - Renders with default settings
  - Loads settings from localStorage on mount
  - Handles settings update from CustomEvent
  - Handles settings update from postMessage
  - Cleans up event listeners on unmount
- **Last Tested**: 2025-09-09

### App
- **Component Path**: `/src/renderer/App.tsx`
- **Test File**: `/src/tests/unit/App.test.tsx`
- **Test Coverage**:
  - Renders login page at /login
  - Redirects to dashboard for root path
  - Renders protected routes when authenticated
  - Handles 404 routes
  - Renders DayEnd component at /day-end
- **Last Tested**: 2025-09-09

### Main
- **File Path**: `/src/renderer/main.tsx`
- **Test File**: `/src/tests/unit/main.test.tsx`
- **Test Coverage**:
  - Renders App inside StrictMode
  - Uses StyleProvider with correct props
  - Sets up React root correctly
- **Last Tested**: 2025-09-09

### DayEnd
- **Component Path**: `/src/service/Administration/DayEnd/page/DayEnd.tsx`
- **Test File**: `/src/tests/unit/pages/DayEnd.test.tsx`
- **Test Coverage**:
  - Renders with default data
  - Displays formatted dates and amounts
  - Handles process day end button click
  - Handles refresh button click
  - Shows loading state during processing
  - Displays error state
  - Shows unbalanced state when calculations don't match
- **Last Tested**: 2025-09-09

## Adding New Tests

1. Create a test file in the appropriate directory under `src/tests/unit/`
2. Follow the naming convention: `ComponentName.test.tsx`
3. Update this document with the component's test information
4. Run tests using the commands above

## Test Structure Guidelines

```typescript
// Example test structure
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Component from 'path/to/component';

describe('ComponentName', () => {
  test('should do something', () => {
    // Test implementation
  });
});
```

## Best Practices
- Test one thing per test case
- Use descriptive test names
- Follow the Arrange-Act-Assert pattern
- Keep tests independent and isolated
- Mock external dependencies
- Test both happy paths and edge cases
