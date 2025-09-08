import React, { ReactNode, useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spin } from 'antd';

interface ProtectedRouteProps {
  children?: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [initialCheck, setInitialCheck] = useState(true);

  console.log('[ProtectedRoute] Render -', {
    isAuthenticated,
    isLoading,
    initialCheck,
    path: location.pathname
  });

  // Handle initial loading state
  useEffect(() => {
    if (!isLoading) {
      console.log('[ProtectedRoute] Initial auth check complete');
      setInitialCheck(false);
    }
  }, [isLoading]);

  // Show loading spinner during initial check
  if (isLoading || initialCheck) {
    console.log('[ProtectedRoute] Showing loading state');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  // Handle unauthenticated access
  if (!isAuthenticated) {
    console.log('[ProtectedRoute] Not authenticated, redirecting to login');
    return (
      <Navigate 
        to="/login" 
        state={{ from: location }} 
        replace 
      />
    );
  }

  // Render protected content
  console.log('[ProtectedRoute] Rendering protected content');
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
