import React from 'react';
import { AuthProvider } from '../auth/context/AuthContext';
import LoginForm from '../auth/components/LoginForm';

const LoginPage: React.FC = () => {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <LoginForm />
      </div>
    </AuthProvider>
  );
};

export default LoginPage;
