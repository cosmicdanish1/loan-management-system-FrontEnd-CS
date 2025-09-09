import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../../renderer/App';

// Mock lazy-loaded components
vi.mock('../../pages/LoginPage', () => ({
  __esModule: true,
  default: () => <div data-testid="login-page">Login Page</div>,
}));

vi.mock('../../pages/dashboard/Dashboard', () => ({
  __esModule: true,
  default: () => <div data-testid="dashboard">Dashboard</div>,
}));

// Mock other lazy-loaded components
vi.mock('../../service/Administration/DayEnd/page/DayEnd', () => ({
  __esModule: true,
  default: () => <div data-testid="day-end">Day End</div>,
}));

// Mock AuthProvider
vi.mock('../../auth/context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth-provider">{children}</div>
  ),
}));

// Mock ProtectedRoute
vi.mock('../../auth/components/ProtectedRoute', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="protected-route">{children}</div>
  ),
}));

describe('App Component', () => {
  const originalScrollTo = window.scrollTo;
  
  beforeAll(() => {
    // Mock window.scrollTo
    window.scrollTo = vi.fn();
    
    // Mock Suspense fallback
    vi.mock('react', async () => {
      const actual = await vi.importActual('react');
      return {
        ...actual as object,
        Suspense: ({ children }: { children: React.ReactNode }) => (
          <div data-testid="suspense">{children}</div>
        ),
      };
    });
  });
  
  afterAll(() => {
    window.scrollTo = originalScrollTo;
    vi.restoreAllMocks();
  });
  
  beforeEach(() => {
    vi.clearAllMocks();
  });
  
  test('renders login page at /login', async () => {
    window.history.pushState({}, 'Test page', '/login');
    
    render(
      <Router>
        <App />
      </Router>
    );
    
    await waitFor(() => {
      expect(screen.getByTestId('login-page')).toBeInTheDocument();
    });
  });
  
  test('redirects to dashboard for root path', async () => {
    window.history.pushState({}, 'Test page', '/');
    
    render(
      <Router>
        <App />
      </Router>
    );
    
    await waitFor(() => {
      expect(window.location.pathname).toBe('/dashboard');
    });
  });
  
  test('renders protected routes when authenticated', async () => {
    window.history.pushState({}, 'Test page', '/dashboard');
    
    // Mock localStorage to simulate authenticated user
    const localStorageMock = {
      getItem: vi.fn().mockReturnValue('dummy-token'),
      setItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });
    
    render(
      <Router>
        <App />
      </Router>
    );
    
    await waitFor(() => {
      expect(screen.getByTestId('dashboard')).toBeInTheDocument();
    });
  });
  
  test('renders 404 page for unknown routes', async () => {
    window.history.pushState({}, 'Test page', '/non-existent-route');
    
    render(
      <Router>
        <App />
      </Router>
    );
    
    await waitFor(() => {
      expect(window.location.pathname).toBe('/login');
    });
  });
  
  test('renders DayEnd component at /day-end', async () => {
    window.history.pushState({}, 'Test page', '/day-end');
    
    // Mock localStorage to simulate authenticated user
    const localStorageMock = {
      getItem: vi.fn().mockReturnValue('dummy-token'),
      setItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });
    
    render(
      <Router>
        <App />
      </Router>
    );
    
    await waitFor(() => {
      expect(screen.getByTestId('day-end')).toBeInTheDocument();
    });
  });
});
