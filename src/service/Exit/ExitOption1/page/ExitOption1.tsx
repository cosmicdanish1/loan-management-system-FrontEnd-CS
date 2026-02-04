import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [showConfirmation, setShowConfirmation] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExit = () => {
    setIsExiting(true);
    setShowConfirmation(false);
    
    // Start progress animation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          // Use the exposed electronAPI if available
          if (window.electronAPI) {
            // Try to quit gracefully first
            window.electronAPI.quitApp();
            
            // Force quit after a delay if still running
            setTimeout(() => {
              if (window.electronAPI) {
                window.electronAPI.forceQuitApp();
              }
            }, 1000);
          } 
          // Fallback to window.electron.ipcRenderer for backward compatibility
          else if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('app-quit');
            setTimeout(() => {
              if (window.electron?.ipcRenderer) {
                window.electron.ipcRenderer.send('app-quit-force');
              }
            }, 1000);
          }
          // Fallback for development or browser
          else if (window.opener) {
            window.close();
          } else {
            try {
              window.open('', '_self', '');
              window.close();
            } catch (e) {
              console.error('Could not close window:', e);
            }
          }
          
          return 100;
        }
        return prev + 2;
      });
    }, 20);

    return () => clearInterval(interval);
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 to-indigo-900 p-3">
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="bg-white rounded-xl shadow-2xl p-4 max-w-md w-full mx-4"
          >
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                <svg
                  className="h-8 w-8 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Exit Application</h3>
              <p className="text-gray-600 mb-3">
                Are you sure you want to exit Bican Loan Management System?
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExit}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Exit
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {isExiting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center max-w-md w-full"
          >
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                transition: { repeat: Infinity, duration: 1.5 },
              }}
              className="mb-3"
            >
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
            </motion.div>

            <h1 className="text-4xl font-bold text-white mb-4">Goodbye!</h1>
            <p className="text-xl text-gray-300 mb-3">
              Thank you for using Bican Loan Management System
            </p>

            <div className="w-full h-2 bg-indigo-700 rounded-full mx-auto overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: 'linear' }}
                className="h-full bg-white rounded-full"
              />
            </div>

            <p className="text-gray-400 text-sm mt-4">
              {progress < 100 ? 'Closing application...' : 'See you soon!'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExitOption1;
