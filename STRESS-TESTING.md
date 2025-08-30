# UI Stress Testing Guide

This guide explains how to set up and use the stress testing tools for the Electron React TypeScript application.

## Setup

1. **Install Dependencies**
   ```bash
   npm install -D @playwright/test
   npx playwright install
   ```

2. **Run the Setup Script**
   ```bash
   .\setup-stress-testing.ps1
   ```
   This will:
   - Install required dependencies
   - Create test directories
   - Set up configuration files
   - Add test scripts to package.json

## Running Tests

### Basic Test Run
```bash
npm run test:e2e
```

### Interactive UI Mode
```bash
npm run test:e2e:ui
```

### Debug Mode
```bash
npm run test:e2e:debug
```

## Performance Monitoring

### Using the Performance Monitor Component
1. Import and add the `PerformanceMonitor` component to your app:
   ```tsx
   import PerformanceMonitor from './components/dev/PerformanceMonitor';
   
   function App() {
     return (
       <>
         {/* Your app content */}
         <PerformanceMonitor />
       </>
     );
   }
   ```

2. Click the performance icon in the bottom-right corner to open the monitor
3. Click "Start" to begin monitoring

### Available Metrics
- **FPS**: Frames per second (aim for >30)
- **DOM Nodes**: Total number of DOM elements (aim for <1500)
- **Memory Used**: Current JavaScript heap usage
- **Memory Limit**: Maximum available heap size
- **Style Recalc**: Time taken for style recalculations
- **Layout Shifts**: Count of unexpected layout shifts

## Writing Stress Tests

### Example Test Structure
```typescript
import { test, expect } from '@playwright/test';

const STRESS_TEST_CONFIG = {
  largeDatasetSize: 1000,
  acceptableRenderTime: 2000, // 2 seconds
};

test.describe('Component Stress Tests', () => {
  test('should handle large dataset', async ({ page }) => {
    // Test implementation
  });
});
```

### Best Practices
1. **Test Realistic Scenarios**:
   - Large datasets (1000+ items)
   - Rapid interactions
   - Long sessions

2. **Measure Performance**:
   - Track render times
   - Monitor memory usage
   - Check for memory leaks

3. **Set Performance Budgets**:
   ```typescript
   // Example performance assertion
   expect(renderTime).toBeLessThan(2000); // 2 seconds
   ```

## CI/CD Integration

Add this to your GitHub Actions workflow:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright
        run: npx playwright install --with-deps
      - name: Run tests
        run: npm run test:e2e
```

## Troubleshooting

### Common Issues
1. **Tests are slow**
   - Increase timeouts in `playwright.config.js`
   - Run tests in headful mode for debugging
   ```bash
   npx playwright test --headed
   ```

2. **Memory Leaks**
   - Check for event listeners that aren't removed
   - Look for circular references
   - Use Chrome DevTools Memory tab

3. **Flaky Tests**
   - Add proper waiting strategies
   - Use test retries
   - Make selectors more specific

## Performance Optimization Tips

1. **React Optimization**
   - Use `React.memo()` for expensive components
   - Implement `useMemo` and `useCallback`
   - Avoid inline function definitions in render

2. **Rendering**
   - Virtualize long lists
   - Implement windowing for large datasets
   - Use `React.lazy` for code splitting

3. **Memory Management**
   - Clean up event listeners
   - Clear intervals/timeouts
   - Use WeakMap/WeakSet for caches

## License

This project is licensed under the MIT License - see the LICENSE file for details.
