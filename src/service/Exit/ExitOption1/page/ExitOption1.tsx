import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Extend the Window interface to include Electron API
declare global {
  interface Window {
    electron?: {
      ipcRenderer: {
        send: (channel: string, ...args: any[]) => void;
        on: (channel: string, func: (...args: any[]) => void) => void;
        removeAllListeners: (channel: string) => void;
      };
    };
  }
}

const ExitOption1: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Close the application after a short delay
    const timer = setTimeout(() => {
      if (window.electron) {
        window.electron.ipcRenderer.send('app-quit');
      } else {
        // For development/testing
        console.log('Would close the application now');
        window.close(); // This won't work in all browsers
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [navigate]);

  // Inline styles for the progress animation
  const progressStyle = {
    width: '0%',
    height: '100%',
    backgroundColor: 'white',
    borderRadius: '9999px',
    transition: 'all 1s ease-out',
    animation: 'progress 1s ease-out forwards',
  } as React.CSSProperties;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 to-indigo-900 p-6">
      <style>
        {`
          @keyframes progress {
            from { width: 0%; }
            to { width: 100%; }
          }
        `}
      </style>
      <div className="text-center">
        <div className="animate-bounce mb-8">
          <svg 
            className="w-24 h-24 mx-auto text-white" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth="2" 
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
            />
          </svg>
        </div>
        
        <h1 className="text-4xl font-bold text-white mb-4">Goodbye!</h1>
        <p className="text-xl text-gray-300 mb-8">Thank you for using Bican Loan Management System</p>
        
        <div className="w-64 h-2 bg-indigo-600 rounded-full mx-auto overflow-hidden">
          <div style={progressStyle} />
        </div>
        
        <p className="text-gray-400 text-sm mt-4">Closing application...</p>
      </div>
    </div>
  );
};

export default ExitOption1;
