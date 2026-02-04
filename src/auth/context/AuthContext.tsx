import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { AuthContextType, AuthState, User, LoginCredentials } from '../types/auth.types';
import { apiService } from '../../services/api';

type AuthAction =
  | { type: 'LOGIN_REQUEST' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' };

// Inactivity timeout logic remains

// Helper to get dynamic inactivity timeout from settings
const getInactivityTimeout = () => {
  try {
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.inactivityLogout === false) return Infinity; // Disabled
      return (settings.inactivityTimeoutMinutes || 60) * 60 * 1000;
    }
  } catch (e) {
    console.warn('[Auth] Error reading inactivity settings, using default 1h');
  }
  return 60 * 60 * 1000; // Default 1 hour
};

// Check authentication state
const getInitialState = (): AuthState => {
  const currentTime = Date.now();

  // Update last activity immediately (this window is now active)
  localStorage.setItem('lastActivity', currentTime.toString());

  // Check if session is valid (within 6 hours)
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userData = localStorage.getItem('user');
  const sessionStartTime = localStorage.getItem('sessionStartTime');

  if (isAuthenticated && userData && sessionStartTime) {
    try {
      // Check if session is still valid (Absolute limit removed)
      const user = JSON.parse(userData);
      console.log('[Auth] Found valid session for user:', user.username);

      return {
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    } catch (error) {
      console.error('[Auth] Error parsing session data:', error);
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('user');
      localStorage.removeItem('sessionStartTime');
      localStorage.removeItem('lastActivity');
    }
  }

  // No valid session found
  console.log('[Auth] No valid session found');
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };
};

const initialState: AuthState = getInitialState();

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  console.log('[AuthReducer] Processing action:', action.type, { payload: action.type === 'LOGIN_SUCCESS' ? { ...action.payload, password: '***' } : action });

  switch (action.type) {
    case 'LOGIN_REQUEST':
      return { ...state, isLoading: true, error: null };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        isLoading: false,
        user: action.payload,
        error: null
      };

    case 'LOGIN_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: action.payload,
      };

    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false
      };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  console.log('[AuthProvider] Initializing AuthProvider');

  // Initialize state with loading true
  const [state, dispatch] = useReducer(authReducer, {
    ...initialState,
    isLoading: true
  });

  // Update activity on user interaction (for all windows)
  useEffect(() => {
    const updateActivity = () => {
      localStorage.setItem('lastActivity', Date.now().toString());
    };

    // Update activity on any user interaction
    window.addEventListener('click', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('scroll', updateActivity);

    return () => {
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('scroll', updateActivity);
    };
  }, []);

  // Clear any existing session
  const clearSession = () => {
    console.log('[Auth] Clearing existing session');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    localStorage.removeItem('sessionStartTime');
  };

  // Initialize auth state on component mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('[Auth] Initializing auth state');

        // Check if we have a valid session from getInitialState
        const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
        const userData = localStorage.getItem('user');
        const sessionStartTime = localStorage.getItem('sessionStartTime');

        if (isAuthenticated && userData && sessionStartTime) {
          try {
            // Session is valid if authenticated (Absolute limit removed)
            const user = JSON.parse(userData);
            console.log('[Auth] Restoring valid session for user:', user.username);
            dispatch({ type: 'LOGIN_SUCCESS', payload: user });
            return;
          } catch (error) {
            console.error('[Auth] Error restoring session:', error);
            clearSession();
          }
        }

        // No valid session
        console.log('[Auth] No valid session - showing login form');
        dispatch({ type: 'LOGOUT' });
      } catch (error) {
        console.error('[Auth] Error during initialization:', error);
        dispatch({
          type: 'LOGIN_FAILURE',
          payload: 'Failed to initialize authentication'
        });
      }
    };

    initializeAuth();
  }, []);

  // Session timeout checker - handles both absolute session limit and inactivity
  useEffect(() => {
    if (!state.isAuthenticated) return;

    console.log('[Auth] Starting activity & session monitors');

    const checkTimeouts = () => {
      const sessionStartTime = localStorage.getItem('sessionStartTime');
      const lastActivity = localStorage.getItem('lastActivity');

      if (!sessionStartTime || !lastActivity) {
        console.warn('[Auth] Missing session metadata, logging out for safety');
        logout();
        return;
      }

      const currentTime = Date.now();

      // Absolute Session Limit (6 hours) removed as per user request

      // 2. Check Inactivity Limit (Configurable, e.g., 1 hour)
      const INACTIVITY_TIMEOUT = getInactivityTimeout();
      const elapsedInactivity = currentTime - parseInt(lastActivity, 10);

      if (INACTIVITY_TIMEOUT !== Infinity && elapsedInactivity >= INACTIVITY_TIMEOUT) {
        console.log(`[Auth] Inactivity timeout reached (${Math.floor(INACTIVITY_TIMEOUT / 60000)}m)`);
        alert(`You have been logged out due to inactivity for ${Math.floor(INACTIVITY_TIMEOUT / 60000)} minutes.`);
        logout();
      }
    };

    // Check every 30 seconds for better responsiveness to inactivity
    const intervalId = setInterval(checkTimeouts, 30 * 1000);

    // Check immediately on mount
    checkTimeouts();

    return () => {
      clearInterval(intervalId);
    };
  }, [state.isAuthenticated]);

  // Login function
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    console.log('[Auth] Login attempt with credentials:', { username: credentials.username });
    dispatch({ type: 'LOGIN_REQUEST' });

    try {
      // Login with the backend API
      console.log('[Auth] Attempting backend API login...');
      const apiResponse = await apiService.login(credentials);

      if (apiResponse.success && apiResponse.data) {
        // The response.data contains the auth response with user, accessToken, etc.
        const userData = apiResponse.data.user;

        if (!userData) {
          console.error('[Auth] No user data in response:', apiResponse.data);
          throw new Error('Invalid response structure: missing user data');
        }

        console.log('[Auth] Backend API login successful!', {
          username: userData.username,
          role: userData.role,
          permissions: userData.permissions
        });

        // Store session data with start time
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('sessionStartTime', Date.now().toString());
        localStorage.setItem('lastActivity', Date.now().toString());

        console.log('[Auth] Session started at:', new Date().toLocaleString());
        // Absolute expiry removed

        dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
        return true;
      } else {
        throw new Error(apiResponse.error || 'Backend login failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : 'Unable to connect to server. Please ensure the backend is running.';

      console.error('[Auth] Login error:', errorMessage);
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  // Logout function
  const logout = (): void => {
    console.log('[Auth] Logging out');
    const currentUser = state.user?.username || 'unknown';
    console.log(`[Auth] Logging out user: ${currentUser}`);

    clearSession();
    dispatch({ type: 'LOGOUT' });

    console.log('[Auth] User session cleared');
  };

  // Clear error function
  const clearError = (): void => {
    console.log('[Auth] Clearing error');
    dispatch({ type: 'CLEAR_ERROR' });
  };

  console.log('[AuthProvider] Rendering with state:', state);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
