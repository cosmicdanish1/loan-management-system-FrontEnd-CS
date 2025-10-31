import React, { ReactNode, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spin } from 'antd';

interface ProtectedRouteProps {
  children?: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Only show loading on initial mount or when auth state changes
    if (!isLoading) {
      console.log('[ProtectedRoute] Auth state resolved:', { isAuthenticated });
      setIsCheckingAuth(false);
    }
  }, [isLoading, isAuthenticated]);

  // Show loading spinner while checking auth state
  if (isLoading || isCheckingAuth) {
    console.log('[ProtectedRoute] Checking authentication status...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" tip="Verifying session...">
          <div className="w-full h-32" />
        </Spin>
      </div>
    );
  }

  // If not authenticated, redirect to login with the return URL
  if (!isAuthenticated) {
    console.log('[ProtectedRoute] Not authenticated, redirecting to login');
    return (
      <Navigate 
        to="/login" 
        state={{ 
          from: location,
          message: 'Please log in to continue'
        }} 
        replace 
      />
    );
  }

  // If authenticated, render the protected content
  console.log('[ProtectedRoute] User authenticated, rendering protected content');

  // Render protected content
  console.log('[ProtectedRoute] Rendering protected content');
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
