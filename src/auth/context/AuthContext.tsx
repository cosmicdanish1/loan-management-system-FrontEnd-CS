import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { AuthContextType, AuthState, User, LoginCredentials } from '../types/auth.types';
import { apiService } from '../../services/api';

type AuthAction =
  | { type: 'LOGIN_REQUEST' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' };

// Session timeout: 6 hours in milliseconds
const SESSION_TIMEOUT = 6 * 60 * 60 * 1000; // 6 hours
// Activity timeout: 5 minutes of inactivity means app was likely closed
const ACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes

// Check authentication state
const getInitialState = (): AuthState => {
  // Check last activity time to detect if app was closed
  const lastActivity = localStorage.getItem('lastActivity');
  const currentTime = Date.now();
  
  if (lastActivity) {
    const timeSinceActivity = currentTime - parseInt(lastActivity, 10);
    
    // If more than 5 minutes since last activity, assume app was closed
    if (timeSinceActivity > ACTIVITY_TIMEOUT) {
      console.log('[Auth] App was closed (inactive for', Math.floor(timeSinceActivity / 1000 / 60), 'minutes) - clearing session');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('user');
      localStorage.removeItem('sessionStartTime');
      localStorage.removeItem('lastActivity');
      
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    }
  }
  
  // Update last activity
  localStorage.setItem('lastActivity', currentTime.toString());
  
  // Check if session is valid (within 6 hours)
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userData = localStorage.getItem('user');
  const sessionStartTime = localStorage.getItem('sessionStartTime');
  
  if (isAuthenticated && userData && sessionStartTime) {
    try {
      const startTime = parseInt(sessionStartTime, 10);
      const elapsedTime = currentTime - startTime;

      // Check if session is still valid (within 6 hours)
      if (elapsedTime < SESSION_TIMEOUT) {
        const user = JSON.parse(userData);
        console.log('[Auth] Found valid session for user:', user.username);
        console.log('[Auth] Session time remaining:', Math.floor((SESSION_TIMEOUT - elapsedTime) / 1000 / 60), 'minutes');
        
        return {
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        };
      } else {
        // Session expired
        console.log('[Auth] Session expired (6 hours), clearing data');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('user');
        localStorage.removeItem('sessionStartTime');
        localStorage.removeItem('lastActivity');
      }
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
  
  // Dummy user credentials for development
  const dummyUsers = [
    { 
      id: 1, 
      username: 'admin', 
      password: 'admin123', 
      name: 'Administrator', 
      email: 'admin@example.com',
      role: 'admin',
      permissions: ['all']
    },
    { 
      id: 2, 
      username: 'user', 
      password: 'user123', 
      name: 'Regular User',
      email: 'user@example.com',
      role: 'user',
      permissions: ['read']
    }
  ];

  // Initialize state with loading true
  const [state, dispatch] = useReducer(authReducer, {
    ...initialState,
    isLoading: true
  });
  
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
            const startTime = parseInt(sessionStartTime, 10);
            const currentTime = Date.now();
            const elapsedTime = currentTime - startTime;

            // Check if session is still valid
            if (elapsedTime < SESSION_TIMEOUT) {
              const user = JSON.parse(userData);
              console.log('[Auth] Restoring valid session for user:', user.username);
              dispatch({ type: 'LOGIN_SUCCESS', payload: user });
              return;
            } else {
              console.log('[Auth] Session expired');
              clearSession();
            }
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

  // Session timeout checker - auto logout after 6 hours
  useEffect(() => {
    if (!state.isAuthenticated) return;

    console.log('[Auth] Starting session timeout monitor (6 hours)');
    
    const checkSessionTimeout = () => {
      const sessionStartTime = localStorage.getItem('sessionStartTime');
      if (!sessionStartTime) {
        console.warn('[Auth] No session start time found, logging out');
        logout();
        return;
      }

      const startTime = parseInt(sessionStartTime, 10);
      const currentTime = Date.now();
      const elapsedTime = currentTime - startTime;

      if (elapsedTime >= SESSION_TIMEOUT) {
        console.log('[Auth] Session timeout reached (6 hours), logging out');
        alert('Your session has expired after 6 hours. Please login again.');
        logout();
      }
    };

    // Check every minute
    const intervalId = setInterval(checkSessionTimeout, 60 * 1000);

    // Check immediately
    checkSessionTimeout();

    return () => {
      clearInterval(intervalId);
    };
  }, [state.isAuthenticated]);

  // Login function
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    console.log('[Auth] Login attempt with credentials:', { username: credentials.username });
    dispatch({ type: 'LOGIN_REQUEST' });
    
    try {
      // Try to login with the backend API first
      console.log('[Auth] Attempting backend API login...');
      const apiResponse = await apiService.login(credentials);
      
      if (apiResponse.success && apiResponse.data) {
        const userData = apiResponse.data.user;
        console.log('[Auth] Backend API login successful!', {
          username: userData.username,
          role: userData.role,
          permissions: userData.permissions
        });
        
        // Store session data with start time
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('sessionStartTime', Date.now().toString());
        
        console.log('[Auth] Session started at:', new Date().toLocaleString());
        console.log('[Auth] Session will expire after 6 hours');
        
        dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
        return true;
      } else {
        throw new Error(apiResponse.error || 'Backend login failed');
      }
    } catch (backendError) {
      console.warn('[Auth] Backend API login failed, falling back to dummy users:', backendError);
      
      // Fallback to dummy users for development
      try {
        console.log('[Auth] Using dummy user authentication...');
        const user = dummyUsers.find(
          u => u.username === credentials.username && u.password === credentials.password
        );

        if (!user) {
          console.error('[Auth] Login failed: Invalid credentials for user:', credentials.username);
          throw new Error('Invalid username or password');
        }

        // Store user data without password
        const { password, ...userData } = user;
        console.log('[Auth] Storing user session in localStorage...');
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('sessionStartTime', Date.now().toString());
        
        console.log('[Auth] Dummy login successful!', {
          username: userData.username,
          role: userData.role,
          permissions: userData.permissions
        });
        console.log('[Auth] Session started at:', new Date().toLocaleString());
        console.log('[Auth] Session will expire after 6 hours');
        
        dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Login failed';
        console.error('[Auth] Login error:', errorMessage);
        dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
        throw error;
      }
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
