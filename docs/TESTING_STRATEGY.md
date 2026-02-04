# Testing Strategy

## Test Types and Structure

Our application uses a comprehensive testing approach with different types of tests organized in the `tests/` directory:

1. **Unit Tests** (`tests/unit/`)
   - Test individual components, functions, and modules in isolation
   - Use Jest and React Testing Library
   - File naming convention: `*.test.tsx` or `*.test.ts`
   - Organized by component type (components, pages, etc.)

2. **End-to-End (E2E) Tests** (`tests/e2e/`)
   - Test complete user flows and application behavior
   - Use Playwright framework
   - File naming convention: `*.spec.ts`
   - Configured in `playwright.config.ts`

3. **Integration Tests** (`tests/integration/`)
   - Test interactions between multiple components or services
   - Use Playwright framework
   - Focus on component interactions, navigation flows, and data flow between components
   - File naming convention: `*.spec.ts`

4. **Accessibility Tests** (`tests/accessibility/`)
   - Ensure application meets accessibility standards
   - Currently in planning phase

5. **Stress Tests** (`tests/stress/`)
   - Test application performance under load
   - Currently in planning phase

6. **Visual Tests** (`tests/visual/`)
   - Test for visual regressions
   - Currently in planning phase

## Running Tests

### Jest Unit Tests

Run all unit tests:
```bash
npm test
```

Run specific tests by name or pattern:
```bash
npm test -- -t "Component Name"
```

Run tests in watch mode (for development):
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm run test:coverage
```

### Playwright E2E Tests

Run all E2E tests:
```bash
npx playwright test tests/e2e
```

Run specific E2E test file:
```bash
npx playwright test tests/e2e/specific-test.spec.ts
```

Run tests with UI mode:
```bash
npx playwright test tests/e2e --ui
```

### Playwright Integration Tests

Run all integration tests:
```bash
npx playwright test tests/integration
```

Run specific integration test file:
```bash
npx playwright test tests/integration/navbar-modal.spec.ts
```

Run integration tests with UI mode:
```bash
npx playwright test tests/integration --ui
```

### Specialized Test Scripts

The project includes specialized scripts for running specific test suites:

```bash
.\run-navbar-tests.bat  # Runs both Jest and Playwright tests for the Navbar component
```

## Test Configuration

### Jest Configuration

Jest is configured in `jest.config.ts` with the following settings:
- Test environment: jsdom
- Test directory: `tests/`
- Test patterns: `**/tests/unit/**/*.test.[jt]s?(x)` and `**/tests/**/?(*.)+(test).[jt]s?(x)`
- Excludes E2E tests: `/tests/e2e/`

### Playwright Configuration

Playwright is configured in `playwright.config.ts` with the following settings:
- Test directory: `./tests/e2e`
- Browsers: Chromium, Firefox, and WebKit
- Parallel execution enabled

## Writing Tests

### Unit Test Guidelines

1. Place tests in the appropriate directory based on the component type
2. Follow the naming convention: `ComponentName.test.tsx`
3. Import components using the `src/` prefix:
   ```typescript
   import Component from '../../../src/components/Component';
   ```
4. Use React Testing Library for component testing
5. Mock external dependencies and services

### E2E Test Guidelines

1. Place tests in the `tests/e2e/` directory
2. Follow the naming convention: `feature-name.spec.ts`
3. Use Playwright's Page Object Model for complex flows
4. Focus on user journeys and critical paths

## Continuous Integration

Tests are automatically run in the CI pipeline configured in GitHub Actions:
- Unit tests: `.github/workflows/ci.yml`
- E2E tests: `.github/workflows/playwright.yml`

## Test Maintenance

1. Keep tests up to date with application changes
2. Regularly review and update test coverage
3. Address failing tests promptly
4. Document test-specific requirements in test files