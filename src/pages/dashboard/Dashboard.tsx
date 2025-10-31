import React, { useState, useEffect } from 'react';
import Navbar from '../../components/navigation/Navbar';
import SubNavbar from '../../components/navigation/SubNavbar';
import ConnectionStatus from '../../components/ConnectionStatus';

interface AppSettings {
  backgroundType: 'image' | 'gradient' | 'solid';
  backgroundColor1: string;
  backgroundColor2: string;
  backgroundImage: string | null;
  welcomeText: string;
  textColor: string;
}

const defaultSettings: AppSettings = {
  backgroundType: 'solid',
  backgroundColor1: '#ffffff',
  backgroundColor2: '#000000',
  backgroundImage: null,
  welcomeText: 'Welcome to the Loan Management System',
  textColor: '#1f2937'
};

const Dashboard: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  // Use a ref to track current settings to avoid stale closures
  const settingsRef = React.useRef<AppSettings>(defaultSettings);
  
  // Update the ref whenever settings change
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    // Load settings from localStorage
    const loadSettings = () => {
      const savedSettings = localStorage.getItem('appSettings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
        settingsRef.current = parsedSettings;
      }
    };

    // Handle settings update from CustomEvent (same window)
    const handleSettingsUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AppSettings>;
      if (customEvent.detail) {
        // Force update by creating a new object
        setSettings({...customEvent.detail});
        settingsRef.current = customEvent.detail;
      }
    };

    // Handle settings update from postMessage (cross-window)
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'settings-updated' && event.data?.settings) {
        // Force update by creating a new object
        setSettings({...event.data.settings});
        settingsRef.current = event.data.settings;
      }
    };

    // Handle settings update from main process (Electron IPC)
    const handleIpcSettingsUpdate = (_event: any, newSettings: AppSettings) => {
      // Force update by creating a new object
      setSettings({...newSettings});
      settingsRef.current = newSettings;
    };

    // Load initial settings
    loadSettings();

    // Set up event listeners
    window.addEventListener('settings-updated', handleSettingsUpdate as EventListener);
    window.addEventListener('message', handleMessage);
    
    // Set up IPC listener if in Electron
    if (window.electronAPI?.onSettingsUpdate) {
      window.electronAPI.onSettingsUpdate(handleIpcSettingsUpdate);
    }

    // Clean up
    return () => {
      window.removeEventListener('settings-updated', handleSettingsUpdate as EventListener);
      window.removeEventListener('message', handleMessage);
      
      // Clean up IPC listener
      if (window.electronAPI?.removeAllListeners) {
        window.electronAPI.removeAllListeners('settings-updated');
      }
    };
  }, []);

  // Generate background style based on settings
  const getBackgroundStyle = () => {
    switch (settings.backgroundType) {
      case 'solid':
        return { backgroundColor: settings.backgroundColor1 };
      case 'gradient':
        return {
          background: `linear-gradient(135deg, ${settings.backgroundColor1}, ${settings.backgroundColor2})`
        };
      case 'image':
        return settings.backgroundImage
          ? { 
              backgroundImage: `url(${settings.backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }
          : {};
      default:
        return {};
    }
  };

  return (
    <div 
      className="relative flex flex-col min-h-screen font-sans overflow-hidden"
      style={getBackgroundStyle()}
    >
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Sub Navigation Bar */}
      <SubNavbar />

      {/* Main Content Area */}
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

      {/* Watermark */}
      <div className="absolute bottom-4 right-4 text-sm font-medium"
           style={{ color: settings.textColor, opacity: 0.7 }}>
        Bican Pvt Ltd
      </div>
    </div>
  )
}

export default Dashboard
