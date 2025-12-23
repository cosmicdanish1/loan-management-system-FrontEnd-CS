import React from 'react';
import { useOutletContext } from 'react-router-dom';
import ConnectionStatus from '../../components/ConnectionStatus';
import { AppSettings } from '../../components/layout/MainLayout';

const Dashboard: React.FC = () => {
  console.log('📍 [DASHBOARD] Component rendering');
  console.log('📍 [DASHBOARD] Current URL:', window.location.href);
  console.log('📍 [DASHBOARD] Current hash:', window.location.hash);
  console.log('📍 [DASHBOARD] Current pathname:', window.location.pathname);

  // Use useOutletContext to access settings passed from MainLayout
  const context = useOutletContext<{ settings: AppSettings }>();

  // Fallback if context is missing (though it shouldn't be if used correctly)
  const settings = context?.settings || {
    welcomeText: 'Welcome to the Loan Management System',
    textColor: '#1f2937'
  };

  return (
    <div className="flex-grow flex items-center justify-center">
      <main className="px-5 py-10 text-center">
        <h2
          className="text-3xl font-bold mb-4"
          style={{ color: settings.textColor }}
        >
          {settings.welcomeText}
        </h2>

        {/* Connection Status */}
        <div className="mt-8">
          <ConnectionStatus />
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
