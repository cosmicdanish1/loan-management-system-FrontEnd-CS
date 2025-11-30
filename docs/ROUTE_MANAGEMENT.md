# Route Management Guide

## Problem We Solved

Previously, routes were hardcoded in three different places:
1. `Navbar.tsx` - Menu items with route strings
2. `main.ts` - Electron window configurations with route strings  
3. `App.tsx` - React Router route definitions

This caused mismatches where clicking a menu item would open a window with one route, but React Router expected a different route, resulting in the Dashboard showing instead of the intended page.

## Solution: Centralized Route Configuration

We created `src/config/routes.ts` as the **SINGLE SOURCE OF TRUTH** for all routes.

## How to Use

### 1. Adding a New Route

**Step 1:** Add the route to `src/config/routes.ts`

```typescript
export const ROUTES = {
  // ... existing routes ...
  
  // Add your new route here
  MY_NEW_FEATURE: '/my-new-feature',
} as const;
```

**Step 2:** Use the route constant in `Navbar.tsx`

```typescript
import { ROUTES } from '../../config/routes';

const serviceMap: Record<string, { route: string; electronMethod: string }> = {
  'MY_NEW_FEATURE': { route: ROUTES.MY_NEW_FEATURE, electronMethod: 'openNewWindow' },
  // ... other routes ...
};
```

**Step 3:** Use the route constant in `main.ts` (Electron)

```typescript
import { ROUTES } from '../config/routes';

const WINDOW_CONFIGS: Record<string, {...}> = {
  [ROUTES.MY_NEW_FEATURE]: { 
    title: 'My New Feature', 
    frameless: false, 
    width: 1000, 
    height: 800 
  },
  // ... other configs ...
};
```

**Step 4:** Use the route constant in `App.tsx` (React Router)

```typescript
import { ROUTES } from '../config/routes';

<Route path={ROUTES.MY_NEW_FEATURE} element={<MyNewFeature />} />
```

### 2. Modifying an Existing Route

**NEVER** change the route string in multiple files. Instead:

1. Change it **ONLY** in `src/config/routes.ts`
2. The change automatically applies everywhere the constant is used
3. TypeScript will catch any issues at compile time

### 3. Best Practices

✅ **DO:**
- Always import routes from `src/config/routes.ts`
- Use the `ROUTES` constant for all route references
- Add new routes to the centralized config first
- Use descriptive constant names (e.g., `LOAN_APPLICATION` not `LA`)

❌ **DON'T:**
- Hardcode route strings like `'/loan-application'`
- Create route strings in multiple files
- Modify routes without updating the central config
- Use string concatenation to build routes

### 4. Type Safety

The routes configuration provides TypeScript type safety:

```typescript
import { ROUTES, RouteValue, isValidRoute } from '../config/routes';

// Type-safe route access
const route: RouteValue = ROUTES.LOAN_APPLICATION;

// Runtime validation
if (isValidRoute(someString)) {
  // someString is guaranteed to be a valid route
}
```

## Migration Checklist

To fully prevent routing mismatches, we need to update existing files:

### Phase 1: Update Navbar.tsx ✅ (To Do)
- [ ] Import `ROUTES` from `config/routes`
- [ ] Replace all hardcoded route strings with `ROUTES.CONSTANT_NAME`
- [ ] Test all menu items

### Phase 2: Update main.ts ✅ (To Do)
- [ ] Import `ROUTES` from `config/routes`
- [ ] Replace all hardcoded route strings in `WINDOW_CONFIGS`
- [ ] Test window opening

### Phase 3: Update App.tsx ✅ (To Do)
- [ ] Import `ROUTES` from `config/routes`
- [ ] Replace all hardcoded route strings in `<Route path="...">`
- [ ] Test routing

### Phase 4: Validation
- [ ] Add ESLint rule to prevent hardcoded route strings
- [ ] Add tests to verify route consistency
- [ ] Document the pattern for new developers

## Example: Complete Flow

Here's how a route flows through the system:

```typescript
// 1. Define in routes.ts
export const ROUTES = {
  LOAN_APPLICATION: '/loan-application',
};

// 2. Use in Navbar.tsx
const serviceMap = {
  'LOAN_APP': { route: ROUTES.LOAN_APPLICATION, electronMethod: 'openNewWindow' }
};

// 3. Configure in main.ts
const WINDOW_CONFIGS = {
  [ROUTES.LOAN_APPLICATION]: { title: 'Loan Application', width: 1100, height: 800 }
};

// 4. Route in App.tsx
<Route path={ROUTES.LOAN_APPLICATION} element={<LoanApplication />} />
```

## Troubleshooting

### Issue: Route not working after adding to config

**Solution:** Make sure you:
1. Added the route to `routes.ts`
2. Imported `ROUTES` in the file you're using it
3. Used the constant, not a string: `ROUTES.MY_ROUTE` not `'/my-route'`
4. Restarted the dev server if changes aren't reflected

### Issue: TypeScript error "Property does not exist"

**Solution:** The route constant might not exist in `routes.ts`. Check:
1. Is the constant name spelled correctly?
2. Did you export it from `routes.ts`?
3. Did you save the `routes.ts` file?

## Future Enhancements

Consider adding:
1. **Route parameters**: Support for dynamic routes like `/user/:id`
2. **Route groups**: Organize routes by feature/module
3. **Route metadata**: Add permissions, titles, icons to route definitions
4. **Validation script**: Pre-commit hook to ensure route consistency
5. **Auto-generation**: Generate route constants from a schema

## Summary

By using centralized route configuration:
- ✅ Routes are defined in ONE place
- ✅ Changes propagate automatically
- ✅ TypeScript catches errors at compile time
- ✅ No more routing mismatches
- ✅ Easier to maintain and refactor
- ✅ Self-documenting code
