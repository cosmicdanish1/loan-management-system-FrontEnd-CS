import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSave, FiX, FiImage, FiMessageSquare, FiSun, FiMoon, FiBell, FiMonitor, FiRotateCcw, FiBarChart, FiActivity, FiCode, FiLock, FiUnlock } from 'react-icons/fi';
import { useComponentAnalytics } from '../../hooks/useAnalytics';
import { AnalyticsErrorBoundary } from '../analytics/AnalyticsErrorBoundary';
import DeveloperAnalytics from '../../service/Administration/DeveloperAnalytics/page/DeveloperAnalytics';
import AnalyticsDashboard from '../../service/Administration/AnalyticsDashboard/page/AnalyticsDashboard';

interface AppSettings {
  theme: string;
  notifications: boolean;
  fontSize: string;
  backgroundType: 'image' | 'gradient' | 'solid';
  backgroundColor1: string;
  backgroundColor2: string;
  backgroundImage: string | null;
  welcomeText: string;
  textColor: string;
}

const defaultSettings: AppSettings = {
  theme: 'light',
  notifications: true,
  fontSize: 'medium',
  backgroundType: 'solid',
  backgroundColor1: '#ffffff',
  backgroundColor2: '#000000',
  backgroundImage: null,
  welcomeText: 'Welcome to the Loan Management System',
  textColor: '#1f2937'
};

const SettingsPage: React.FC = () => {
  const analytics = useComponentAnalytics('SettingsPage');
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState('appearance');
  const [isSaving, setIsSaving] = useState(false);
  
  // Developer Mode State
  const [isDeveloperMode, setIsDeveloperMode] = useState(false);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const DEVELOPER_PIN = '0786';
  const MAX_ATTEMPTS = 3;

  useEffect(() => {
    // Check if developer mode was previously enabled (session storage)
    const devModeEnabled = sessionStorage.getItem('developerModeEnabled');
    if (devModeEnabled === 'true') {
      setIsDeveloperMode(true);
    }
  }, []);

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem('appSettings', JSON.stringify(settings));
    
    // Dispatch event to update other windows in the same renderer process
    const event = new CustomEvent('settings-updated', { detail: settings });
    window.dispatchEvent(event);
    
    // If in Electron, notify the main process
    if (window.electronAPI) {
      // Send settings to main process
      if (window.electronAPI.send) {
        window.electronAPI.send('update-settings', settings);
      }
      // Also use the exposed IPC method if available
      if (window.electronAPI.onSettingsUpdate) {
        window.electronAPI.onSettingsUpdate(settings);
      }
    }
    
    // Also try window.postMessage as a fallback
    try {
      window.opener?.postMessage({ type: 'settings-updated', settings }, '*');
    } catch (e) {
      console.debug('Could not post message to opener:', e);
    }
  }, [settings]);

  const handleDeveloperModeToggle = () => {
    if (isDeveloperMode) {
      // Disable developer mode
      setIsDeveloperMode(false);
      sessionStorage.removeItem('developerModeEnabled');
      setActiveTab('appearance'); // Switch back to appearance tab
    } else {
      // Show PIN dialog to enable developer mode
      setShowPinDialog(true);
      setPinInput('');
      setPinError('');
    }
  };

  const openAnalyticsWindow = () => {
    console.log('🔍 Opening Analytics Dashboard...');
    
    if (window.electronAPI?.openNewWindow) {
      // Use the simpler openNewWindow method
      window.electronAPI.openNewWindow('/analytics-dashboard');
    } else if (window.electronAPI?.openWindow) {
      // Fallback to openWindow method
      window.electronAPI.openWindow({
        url: '/analytics-dashboard',
        title: 'Analytics Dashboard',
        width: 1200,
        height: 850,
        minWidth: 1000,
        minHeight: 700,
        maximizable: true,
        resizable: true,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      });
    } else {
      // Fallback: Open in new browser window
      const analyticsWindow = window.open(
        '/#/analytics-dashboard',
        'AnalyticsDashboard',
        'width=1200,height=850,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,location=no,status=no'
      );
      
      if (analyticsWindow) {
        analyticsWindow.focus();
      } else {
        alert('Please allow popups to open the Analytics Dashboard in a new window.');
      }
    }
  };

  const openDashboardWindow = () => {
    console.log('🔍 Opening Real-time Monitor...');
    
    if (window.electronAPI?.openNewWindow) {
      // Use the simpler openNewWindow method
      window.electronAPI.openNewWindow('/analytics-realtime');
    } else if (window.electronAPI?.openWindow) {
      // Fallback to openWindow method
      window.electronAPI.openWindow({
        url: '/analytics-realtime',
        title: 'Real-time Analytics Dashboard',
        width: 1600,
        height: 1000,
        minWidth: 1400,
        minHeight: 900,
        maximizable: true,
        resizable: true,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      });
    } else {
      // Fallback: Open in new browser window
      const dashboardWindow = window.open(
        '/#/analytics-realtime',
        'RealtimeDashboard',
        'width=1600,height=1000,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,location=no,status=no'
      );
      
      if (dashboardWindow) {
        dashboardWindow.focus();
      } else {
        alert('Please allow popups to open the Real-time Dashboard in a new window.');
      }
    }
  };

  const handlePinSubmit = () => {
    if (pinInput === DEVELOPER_PIN) {
      // Correct PIN
      setIsDeveloperMode(true);
      sessionStorage.setItem('developerModeEnabled', 'true');
      setShowPinDialog(false);
      setPinInput('');
      setPinError('');
      setAttempts(0);
      setActiveTab('analytics'); // Switch to analytics tab
    } else {
      // Incorrect PIN
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      
      if (newAttempts >= MAX_ATTEMPTS) {
        setPinError(`Too many failed attempts. Please try again later.`);
        setShowPinDialog(false);
        setPinInput('');
        setAttempts(0);
        // Could add a timeout here if needed
      } else {
        setPinError(`Incorrect PIN. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`);
        setPinInput('');
      }
    }
  };

  const handlePinKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handlePinSubmit();
    } else if (e.key === 'Escape') {
      setShowPinDialog(false);
      setPinInput('');
      setPinError('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setSettings(prev => ({
          ...prev,
          backgroundImage: imageUrl,
          backgroundType: 'image'
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetBackground = () => {
    const updatedSettings: AppSettings = {
      ...settings,
      backgroundType: 'solid' as const,
      backgroundColor1: '#ffffff',
      backgroundColor2: '#000000',
      backgroundImage: null,
      theme: settings.theme,
      notifications: settings.notifications,
      fontSize: settings.fontSize,
      welcomeText: settings.welcomeText,
      textColor: settings.textColor
    };
    
    setSettings(updatedSettings);
    
    // Save immediately
    localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
    const event = new CustomEvent('settings-updated', { detail: updatedSettings });
    window.dispatchEvent(event);
    
    if (window.electronAPI?.send) {
      window.electronAPI.send('update-settings', updatedSettings);
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveSettings = () => {
    // Force update by creating a new object
    const updatedSettings = { ...settings };
    
    // Update local storage
    localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
    
    // Dispatch event
    const event = new CustomEvent('settings-updated', { detail: updatedSettings });
    window.dispatchEvent(event);
    
    // Notify main process in Electron
    if (window.electronAPI?.send) {
      window.electronAPI.send('update-settings', updatedSettings);
    }
    
    // Show success message
    alert('Settings saved successfully!');
  };

  // Handle welcome text changes
  const handleWelcomeTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const updatedSettings = {
      ...settings,
      welcomeText: e.target.value
    };
    
    setSettings(updatedSettings);
    
    // Save immediately
    localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
    const event = new CustomEvent('settings-updated', { detail: updatedSettings });
    window.dispatchEvent(event);
    
    if (window.electronAPI?.send) {
      window.electronAPI.send('update-settings', updatedSettings);
    }
  };

  const handleColorChange = (color: string, type: 'color1' | 'color2' | 'text') => {
    const updatedSettings = {
      ...settings,
      ...(type === 'text' 
        ? { textColor: color }
        : { [`backgroundColor${type === 'color1' ? '1' : '2'}`]: color })
    };
    
    setSettings(updatedSettings);
    
    // Save immediately
    localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
    const event = new CustomEvent('settings-updated', { detail: updatedSettings });
    window.dispatchEvent(event);
    
    if (window.electronAPI?.send) {
      window.electronAPI.send('update-settings', updatedSettings);
    }
  };

  const handleSaveWithAnimation = () => {
    setIsSaving(true);
    handleSaveSettings();
    setTimeout(() => setIsSaving(false), 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Application Settings</h1>
              <p className="text-gray-500 mt-1">Customize your application experience</p>
            </div>
            
            {/* Developer Mode Toggle Button */}
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDeveloperModeToggle}
                className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isDeveloperMode
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isDeveloperMode ? (
                  <>
                    <FiUnlock className="w-4 h-4 mr-2" />
                    Developer Mode: ON
                  </>
                ) : (
                  <>
                    <FiLock className="w-4 h-4 mr-2" />
                    Developer Mode
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row">
          {/* Sidebar Navigation */}
          <div className="w-full md:w-48 bg-gray-50 p-4 border-r border-gray-200">
            <button
              onClick={() => setActiveTab('appearance')}
              className={`w-full text-left px-4 py-2 rounded-lg mb-1 transition-colors ${
                activeTab === 'appearance' 
                  ? 'bg-blue-100 text-blue-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Appearance
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`w-full text-left px-4 py-2 rounded-lg mb-1 transition-colors ${
                activeTab === 'notifications' 
                  ? 'bg-blue-100 text-blue-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Notifications
            </button>
            
            {/* Developer Mode Tabs */}
            {isDeveloperMode && (
              <>
                <div className="border-t border-gray-300 my-2 pt-2">
                  <div className="flex items-center px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <FiCode className="w-3 h-3 mr-1" />
                    Developer Tools
                  </div>
                </div>
                <button
                  onClick={openAnalyticsWindow}
                  className="w-full text-left px-4 py-2 rounded-lg mb-1 transition-colors text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                >
                  <div className="flex items-center">
                    <FiBarChart className="w-4 h-4 mr-2" />
                    Analytics Dashboard
                    <span className="ml-auto text-xs text-gray-400">↗</span>
                  </div>
                </button>
                <button
                  onClick={openDashboardWindow}
                  className="w-full text-left px-4 py-2 rounded-lg mb-1 transition-colors text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                >
                  <div className="flex items-center">
                    <FiActivity className="w-4 h-4 mr-2" />
                    Real-time Monitor
                    <span className="ml-auto text-xs text-gray-400">↗</span>
                  </div>
                </button>
              </>
            )}
          </div>
          
          {/* Main Content */}
          <div className="flex-1 p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'appearance' && (
                <motion.div
                  key="appearance"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="space-y-6">
                    {/* Background Settings */}
                    <div className="border-b pb-4">
                      <h2 className="text-lg font-medium text-gray-900 mb-3">Background</h2>
                      
                      <div className="space-y-4">
                        {/* Background Type Selection */}
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-700 w-32">Background Type:</span>
                          <div className="flex space-x-4">
                            {['solid', 'gradient', 'image'].map((type) => (
                              <label key={type} className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  checked={settings.backgroundType === type}
                                  onChange={() => setSettings(prev => ({ ...prev, backgroundType: type as any }))}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span className="text-gray-700 capitalize">{type}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Color Picker */}
                        {settings.backgroundType === 'solid' && (
                          <div className="flex items-center space-x-4">
                            <span className="text-gray-700 w-32">Color:</span>
                            <input
                              type="color"
                              value={settings.backgroundColor1}
                              onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor1: e.target.value }))}
                              className="h-10 w-16 rounded border border-gray-300"
                            />
                          </div>
                        )}

                        {/* Gradient Picker */}
                        {settings.backgroundType === 'gradient' && (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-4">
                              <span className="text-gray-700 w-32">Color 1:</span>
                              <input
                                type="color"
                                value={settings.backgroundColor1}
                                onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor1: e.target.value }))}
                                className="h-10 w-16 rounded border border-gray-300"
                              />
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="text-gray-700 w-32">Color 2:</span>
                              <input
                                type="color"
                                value={settings.backgroundColor2}
                                onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor2: e.target.value }))}
                                className="h-10 w-16 rounded border border-gray-300"
                              />
                            </div>
                          </div>
                        )}

                        {/* Image Upload */}
                        {settings.backgroundType === 'image' && (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-4">
                              <span className="text-gray-700 w-32">Background Image:</span>
                              <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                                id="background-upload"
                              />
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm font-medium text-gray-700"
                              >
                                Choose Image
                              </button>
                              <button
                                type="button"
                                onClick={handleResetBackground}
                                className="px-3 py-2 bg-red-50 hover:bg-red-100 rounded-md text-sm font-medium text-red-600"
                              >
                                Reset
                              </button>
                            </div>
                            {settings.backgroundImage && (
                              <div className="mt-2 w-32 h-32 border rounded-md overflow-hidden">
                                <img 
                                  src={settings.backgroundImage} 
                                  alt="Background preview" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Welcome Text Settings */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6"
                    >
                      <div className="flex items-center mb-4">
                        <div className="bg-blue-100 p-2 rounded-lg mr-3">
                          <FiMessageSquare className="w-5 h-5 text-blue-600" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Welcome Message</h2>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Welcome Text
                          </label>
                          <input
                            type="text"
                            value={settings.welcomeText}
                            onChange={handleWelcomeTextChange}
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm p-2.5 border"
                            placeholder="Enter welcome message"
                          />
                          <p className="mt-1 text-xs text-gray-500">
                            This text will be displayed on the dashboard
                          </p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Text Color
                          </label>
                          <div className="flex items-center space-x-4">
                            <input
                              type="color"
                              value={settings.textColor}
                              onChange={(e) => handleColorChange(e.target.value, 'text')}
                              className="h-10 w-16 rounded-lg border border-gray-300 cursor-pointer"
                            />
                            <span className="text-sm text-gray-600">
                              {settings.textColor.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Preview Section */}
                        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <h3 className="text-sm font-medium text-gray-700 mb-3">Preview</h3>
                          <div 
                            className="p-4 rounded-lg text-center"
                            style={{
                              background: settings.backgroundType === 'solid' 
                                ? settings.backgroundColor1 
                                : settings.backgroundType === 'gradient'
                                  ? `linear-gradient(135deg, ${settings.backgroundColor1}, ${settings.backgroundColor2})`
                                  : 'white',
                              color: settings.textColor,
                              minHeight: '100px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid #e5e7eb'
                            }}
                          >
                            <p className="text-xl font-semibold">
                              {settings.welcomeText || "Welcome to the application!"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Window Management Settings */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6"
                    >
                      <div className="flex items-center mb-4">
                        <div className="bg-purple-100 p-2 rounded-lg mr-3">
                          <FiMonitor className="w-5 h-5 text-purple-600" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Window Management</h2>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                          <div className="flex items-start space-x-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                              <FiRotateCcw className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-sm font-medium text-blue-800 mb-2">Window State Memory</h3>
                              <p className="text-sm text-blue-700 mb-3">
                                The application automatically remembers the size and position of each window. 
                                You can reset all windows to their default sizes and positions.
                              </p>
                              <button
                                onClick={(e) => {
                                  if (window.electronAPI?.send) {
                                    window.electronAPI.send('reset-window-states');
                                    // Show success message with better UX
                                    const button = e.target as HTMLButtonElement;
                                    const originalText = button.textContent;
                                    button.textContent = 'Reset Complete!';
                                    button.className = button.className.replace('bg-red-600 hover:bg-red-700', 'bg-green-600 hover:bg-green-700');
                                    setTimeout(() => {
                                      button.textContent = originalText;
                                      button.className = button.className.replace('bg-green-600 hover:bg-green-700', 'bg-red-600 hover:bg-red-700');
                                    }, 2000);
                                  } else {
                                    alert('Window reset is only available in the desktop application.');
                                  }
                                }}
                                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 shadow-sm"
                              >
                                <FiRotateCcw className="w-4 h-4 mr-2" />
                                Reset All Window Sizes & Positions
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                            <FiMonitor className="w-4 h-4 mr-2 text-gray-500" />
                            How Window Memory Works
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-start space-x-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-gray-600">Each window remembers its last size and position</span>
                            </div>
                            <div className="flex items-start space-x-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-gray-600">Changes are saved automatically when you resize or move</span>
                            </div>
                            <div className="flex items-start space-x-2">
                              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-gray-600">Windows restore to their saved state when reopened</span>
                            </div>
                            <div className="flex items-start space-x-2">
                              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-gray-600">Use reset button to return all windows to defaults</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        onClick={() => window.close()}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveWithAnimation}
                        disabled={isSaving}
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? 'Saving...' : 'Save Settings'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="space-y-6">
                    <div className="border-b pb-4">
                      <h2 className="text-lg font-medium text-gray-900 mb-3">Notifications</h2>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Enable notifications</span>
                        <label className="inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={settings.notifications}
                            onChange={(e) => setSettings(prev => ({ ...prev, notifications: e.target.checked }))}
                            className="sr-only peer"
                          />
                          <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>

                    <div className="border-b pb-4">
                      <h2 className="text-lg font-medium text-gray-900 mb-3">Display</h2>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <span className="text-gray-700 w-32">Font Size:</span>
                          <select 
                            value={settings.fontSize}
                            onChange={(e) => setSettings(prev => ({ ...prev, fontSize: e.target.value }))}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                          >
                            <option value="small">Small</option>
                            <option value="medium">Medium</option>
                            <option value="large">Large</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* PIN Dialog Modal */}
      <AnimatePresence>
        {showPinDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowPinDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-96 max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                  <FiLock className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">Enter Developer PIN</h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                Please enter the developer PIN to access analytics and dashboard features.
              </p>
              
              <div className="mb-4">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  onKeyPress={handlePinKeyPress}
                  placeholder="Enter PIN"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-widest"
                  maxLength={4}
                  autoFocus
                />
              </div>
              
              {pinError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{pinError}</p>
                </div>
              )}
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowPinDialog(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePinSubmit}
                  disabled={pinInput.length !== 4}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Unlock
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPage;
