import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { AuthContextType, AuthState, User, LoginCredentials } from '../types/auth.types';

type AuthAction =
  | { type: 'LOGIN_REQUEST' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' };

// Check authentication state
const getInitialState = (): AuthState => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userData = localStorage.getItem('user');
  
  if (isAuthenticated && userData) {
    try {
      const user = JSON.parse(userData);
      return {
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    } catch (error) {
      console.error('[Auth] Failed to parse user data', error);
      // Clear invalid data
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('user');
    }
  }
  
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
  
  // Check for existing session on initial load - runs only once
  useEffect(() => {
    console.log('[Auth] Starting initial auth check');
    
    const checkAuth = async () => {
      let isAuthenticated = false;
      
      try {
        isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
        const userData = localStorage.getItem('user');
        
        console.log('[Auth] Found auth data in localStorage:', { isAuthenticated, hasUserData: !!userData });
        
        if (isAuthenticated && userData) {
          try {
            const user = JSON.parse(userData) as User;
            if (!user || !user.username) {
              throw new Error('Invalid user data');
            }
            
            console.log('[Auth] Found valid session for user:', user.username);
            dispatch({ 
              type: 'LOGIN_SUCCESS', 
              payload: user 
            });
            return; // Exit early on success
          } catch (error) {
            console.error('[Auth] Failed to parse user data', error);
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('user');
            throw new Error('Session expired');
          }
        }
      } catch (error) {
        console.error('[Auth] Error during auth check:', error);
        dispatch({ 
          type: 'LOGIN_FAILURE', 
          payload: error instanceof Error ? error.message : 'Error checking authentication status' 
        });
      } finally {
        // If we get here and not authenticated, ensure we're in a clean state
        if (!isAuthenticated) {
          console.log('[Auth] No valid session found');
          dispatch({ 
            type: 'LOGOUT' // This will reset to initial state with loading: false
          });
        }
      }
    };
    
    // Add a small delay to simulate network request
    const timer = setTimeout(checkAuth, 100);
    return () => clearTimeout(timer);
  }, []);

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

  const login = async (credentials: LoginCredentials) => {
    console.log('[AuthProvider] login called with credentials:', { username: credentials.username });
    console.log('[Auth] Login attempt started for user:', credentials.username);
    dispatch({ type: 'LOGIN_REQUEST' });
    
    try {
      // Simulate API call delay
      console.log('[Auth] Simulating API call delay...');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('[Auth] Validating credentials...');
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
      
      console.log('[Auth] Login successful!', {
        username: userData.username,
        role: userData.role,
        permissions: userData.permissions
      });
      dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: error instanceof Error ? error.message : 'Login failed',
      });
      throw error;
    }
  };

  const logout = () => {
    console.log('[AuthProvider] logout called');
    const currentUser = state.user?.username || 'unknown';
    console.log(`[Auth] Logging out user: ${currentUser}`);
    
    // Clear all auth-related data
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    
    console.log('[Auth] User session cleared from localStorage');
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => {
    console.log('[AuthProvider] clearError called');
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
