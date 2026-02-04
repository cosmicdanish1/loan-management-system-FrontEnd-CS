import React, { useState, useEffect, useRef } from 'react';
import {
  ConfigProvider,
  Input,
  Button,
  Switch,
  ColorPicker,
  message,
  Modal,
  Badge,
  Slider
} from 'antd';
import {
  Settings,
  Save,
  X,
  Monitor,
  Palette,
  Image as ImageIcon,
  Type,
  Lock,
  Unlock,
  Code,
  BarChart2,
  RotateCcw,
  UploadCloud,
  ShieldCheck,
  Terminal,
  Activity,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setTheme } from '../../store/slices/themeSlice';
import { apiService } from '../../services/api';

// --- Types & Defaults ---

interface AppSettings {
  // Appearance
  themeMode: 'light' | 'dark' | 'system';
  accentColor: string;
  density: 'compact' | 'comfortable';
  borderRadius: number;

  // Typography
  fontSize: 'small' | 'medium' | 'large';
  fontFamily: string; // Future proofing

  // Background
  backgroundType: 'image' | 'gradient' | 'solid';
  backgroundColor1: string;
  backgroundColor2: string;
  backgroundImage: string | null;

  // Content
  welcomeText: string;
  textColor: string;

  // System
  notifications: boolean;
  syncAcrossWindows: boolean;
  soundEffects: boolean;
  inactivityLogout: boolean;
  inactivityTimeoutMinutes: number;
}

const defaultSettings: AppSettings = {
  themeMode: 'light',
  accentColor: '#6366f1',
  density: 'comfortable',
  borderRadius: 8,

  fontSize: 'medium',
  fontFamily: 'Inter',

  backgroundType: 'solid',
  backgroundColor1: '#ffffff',
  backgroundColor2: '#000000',
  backgroundImage: null,

  welcomeText: 'Welcome to the Loan Management System',
  textColor: '#1f2937',

  notifications: true,
  syncAcrossWindows: true,
  soundEffects: true,
  inactivityLogout: true,
  inactivityTimeoutMinutes: 60
};

// Preset Palettes
const ACCENT_PRESETS = [
  '#6366f1', // Indigo (Default)
  '#0ea5e9', // Sky
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Rose
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#1f2937', // Gray
];

const BG_PRESETS = [
  '#ffffff', // White
  '#f8fafc', // Slate 50
  '#f1f5f9', // Slate 100
  '#e2e8f0', // Slate 200
  '#fff1f2', // Rose 50
  '#f0fdf4', // Green 50
  '#eff6ff', // Blue 50
  '#fafafa', // Zinc
];

const DEVELOPER_PIN = '0786';
const MAX_ATTEMPTS = 3;

// --- Main Component ---

const SettingsPage: React.FC = () => {
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.theme);

  // State
  const [settings, setSettings] = useState<AppSettings>(() => {
    // Merge Redux theme into the structure
    return {
      ...defaultSettings,
      themeMode: theme.interfaceMode,
      accentColor: theme.accentColor,
      borderRadius: theme.cornerRadius,
      welcomeText: typeof theme.welcomeText === 'string' ? theme.welcomeText : (theme.welcomeText as any)?.value || '',
      fontSize: theme.fontScale <= 0.9 ? 'small' : theme.fontScale >= 1.2 ? 'large' : 'medium',
      density: theme.density <= 0.9 ? 'compact' : 'comfortable'
    };
  });

  const [activeTab, setActiveTab] = useState('appearance');
  const [isSaving, setIsSaving] = useState(false);

  // Developer Mode State
  const [isDeveloperMode, setIsDeveloperMode] = useState(false);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Effects ---

  useEffect(() => {
    const devModeEnabled = sessionStorage.getItem('developerModeEnabled');
    if (devModeEnabled === 'true') {
      setIsDeveloperMode(true);
    }
  }, []);

  useEffect(() => {
    // 1. Fetch latest settings from server ensures we display the "Truth"
    const fetchLatestSettings = async () => {
      try {
        const [prefRes, welcomeRes] = await Promise.all([
          apiService.getUserPreferences(),
          apiService.getSystemSetting('welcomeText')
        ]);

        if (prefRes.success && prefRes.data) {
          const remotePrefs = prefRes.data;
          setSettings(prev => ({
            ...prev,
            themeMode: remotePrefs.interfaceMode || prev.themeMode,
            accentColor: remotePrefs.accentColor || prev.accentColor,
            fontScale: remotePrefs.fontScale !== undefined ? (remotePrefs.fontScale <= 0.9 ? 'small' : remotePrefs.fontScale >= 1.2 ? 'large' : 'medium') : prev.fontSize,
            density: remotePrefs.density !== undefined ? (remotePrefs.density <= 0.9 ? 'compact' : 'comfortable') : prev.density,
            borderRadius: remotePrefs.cornerRadius !== undefined ? remotePrefs.cornerRadius : prev.borderRadius,

            // Map New Fields
            fontFamily: remotePrefs.fontFamily || prev.fontFamily,
            backgroundType: remotePrefs.backgroundType || prev.backgroundType,
            backgroundColor1: remotePrefs.backgroundColor1 || prev.backgroundColor1,
            backgroundColor2: remotePrefs.backgroundColor2 || prev.backgroundColor2,
            backgroundImage: remotePrefs.backgroundImage || prev.backgroundImage,
            textColor: remotePrefs.textColor || prev.textColor,
            notifications: remotePrefs.notifications !== undefined ? remotePrefs.notifications : prev.notifications,
            syncAcrossWindows: remotePrefs.syncAcrossWindows !== undefined ? remotePrefs.syncAcrossWindows : prev.syncAcrossWindows,
            soundEffects: remotePrefs.soundEffects !== undefined ? remotePrefs.soundEffects : prev.soundEffects,
            inactivityLogout: remotePrefs.inactivityLogout !== undefined ? remotePrefs.inactivityLogout : prev.inactivityLogout,
            inactivityTimeoutMinutes: remotePrefs.inactivityTimeoutMinutes !== undefined ? remotePrefs.inactivityTimeoutMinutes : prev.inactivityTimeoutMinutes
          }));

          // Also sync global Redux state as a side effect
          dispatch(setTheme(remotePrefs));
        }

        if (welcomeRes.success && welcomeRes.data) {
          const text = typeof welcomeRes.data === 'string' ? welcomeRes.data : (welcomeRes.data as any).value;
          setSettings(prev => ({ ...prev, welcomeText: text || prev.welcomeText }));
        }

      } catch (error) {
        console.error('Failed to load settings in SettingsPage', error);
      }
    };

    fetchLatestSettings();
  }, []); // Run ONCE on mount

  useEffect(() => {
    // 2. Also listen for Redux updates (e.g., from other windows via BroadcastChannel/IPC)
    setSettings(prev => ({
      ...prev,
      themeMode: theme.interfaceMode,
      accentColor: theme.accentColor,
      borderRadius: theme.cornerRadius,
      welcomeText: typeof theme.welcomeText === 'string' ? theme.welcomeText : (theme.welcomeText as any)?.value || theme.welcomeText || '',
      fontSize: theme.fontScale <= 0.9 ? 'small' : theme.fontScale >= 1.2 ? 'large' : 'medium',
      density: theme.density <= 0.9 ? 'compact' : 'comfortable'
    }));
  }, [theme]);

  // --- Handlers ---

  const handleDeveloperModeToggle = () => {
    if (isDeveloperMode) {
      setIsDeveloperMode(false);
      sessionStorage.removeItem('developerModeEnabled');
      setActiveTab('appearance');
      message.info('Developer mode deactivated');
    } else {
      setShowPinDialog(true);
      setPinInput('');
      setPinError('');
    }
  };

  const handlePinSubmit = () => {
    if (pinInput === DEVELOPER_PIN) {
      setIsDeveloperMode(true);
      sessionStorage.setItem('developerModeEnabled', 'true');
      setShowPinDialog(false);
      setPinInput('');
      setPinError('');
      setAttempts(0);
      message.success('Developer mode activated');
      setActiveTab('developer');
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts >= MAX_ATTEMPTS) {
        setPinError(`Too many failed attempts.`);
        setTimeout(() => setShowPinDialog(false), 1500);
        setPinInput('');
        setAttempts(0);
      } else {
        setPinError(`Incorrect PIN. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`);
        setPinInput('');
      }
    }
  };

  const handleSaveWithAnimation = async () => {
    setIsSaving(true);

    // Map local UI settings back to the global ThemeState
    const userPreferences = {
      interfaceMode: settings.themeMode,
      accentColor: settings.accentColor,
      fontScale: settings.fontSize === 'small' ? 0.9 : settings.fontSize === 'large' ? 1.2 : 1.0,
      density: settings.density === 'compact' ? 0.8 : 1.0,
      cornerRadius: settings.borderRadius,

      // New Fields
      fontFamily: settings.fontFamily,
      backgroundType: settings.backgroundType,
      backgroundColor1: settings.backgroundColor1,
      backgroundColor2: settings.backgroundColor2,
      backgroundImage: settings.backgroundImage,
      textColor: settings.textColor,
      notifications: settings.notifications,
      syncAcrossWindows: settings.syncAcrossWindows,
      soundEffects: settings.soundEffects,
      inactivityLogout: settings.inactivityLogout,
      inactivityTimeoutMinutes: settings.inactivityTimeoutMinutes
    };

    const systemSettings = {
      welcomeText: settings.welcomeText
    };

    try {
      const [prefRes, welcomeRes] = await Promise.all([
        apiService.updateUserPreferences(userPreferences),
        apiService.updateSystemSetting('welcomeText', systemSettings.welcomeText)
      ]);

      if (prefRes.success && welcomeRes.success) {
        const fullThemeState = { ...userPreferences, ...systemSettings };
        dispatch(setTheme(fullThemeState));
        if (window.electronAPI?.send) {
          window.electronAPI.send('update-settings', fullThemeState);
        }

        // Secondary broadcast (cross-window sync fallback)
        try {
          const bc = new BroadcastChannel('theme_sync');
          bc.postMessage(fullThemeState);
          bc.close();
        } catch (e) {
          console.warn('BroadcastChannel sync failed:', e);
        }

        const CheckCircle2 = ({ className }: { className?: string }) => (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>
        );
        message.success({ content: 'Configuration saved & broadcasted', icon: <CheckCircle2 className="text-emerald-500" /> });
      } else {
        message.error('Failed to persist settings to server');
      }
    } catch (error) {
      console.error('Save error:', error);
      message.error('Connection error while saving');
    } finally {
      setIsSaving(false);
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

  // --- Electron / Window Handlers ---
  const openWindow = (url: string, title: string, width: number = 1200, height: number = 850) => {
    if (window.electronAPI?.openNewWindow) {
      window.electronAPI.openNewWindow(url);
    } else {
      window.open(`/#${url}`, title, `width=${width},height=${height},scrollbars=yes,resizable=yes`);
    }
  };

  const resetWindowStates = () => {
    if (window.electronAPI?.send) {
      window.electronAPI.send('reset-window-states');
      message.success('Window layouts reset to default');
    } else {
      message.warning('Only available in desktop app');
    }
  };

  // --- Render Sections ---

  const renderAppearance = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Theme & Typography Group */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Theme & Accent */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              <Palette size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Theme & Colors</h3>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Global palette settings</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Theme Mode */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Interface Mode</label>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                {['light', 'dark', 'system'].map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSettings(prev => ({ ...prev, themeMode: mode as any }))}
                    className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${settings.themeMode === mode
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-400 hover:text-slate-600'
                      }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accent Color</label>
              <div className="flex flex-wrap gap-3">
                {ACCENT_PRESETS.map(color => (
                  <button
                    key={color}
                    onClick={() => setSettings(prev => ({ ...prev, accentColor: color }))}
                    className={`w-8 h-8 rounded-full transition-all flex items-center justify-center ${settings.accentColor?.toLowerCase() === color.toLowerCase()
                      ? 'ring-2 ring-offset-2 ring-slate-300 scale-110'
                      : 'hover:scale-105'
                      }`}
                    style={{ backgroundColor: color }}
                  >
                    {settings.accentColor?.toLowerCase() === color.toLowerCase() && <Check size={14} className="text-white" />}
                  </button>
                ))}
                <div className="w-px h-8 bg-slate-200 mx-2"></div>
                <ColorPicker
                  value={settings.accentColor}
                  onChange={(c) => setSettings(prev => ({ ...prev, accentColor: c.toHexString() }))}
                />
              </div>
            </div>

            {/* Content Logic */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Welcome Text</label>
              <div className="flex gap-2">
                <Input
                  value={settings.welcomeText}
                  onChange={e => setSettings({ ...settings, welcomeText: e.target.value })}
                  size="small"
                  className="text-xs font-semibold"
                />
                <ColorPicker
                  value={settings.textColor}
                  onChange={(c) => setSettings(prev => ({ ...prev, textColor: c.toHexString() }))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Layout & Type */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="bg-pink-100 p-2 rounded-lg text-pink-600">
              <Type size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Layout & Type</h3>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Density and scaling</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Text Size */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Text Size</label>
                <span className="text-[10px] font-bold text-indigo-600 uppercase bg-indigo-50 px-2 rounded-full">{settings.fontSize}</span>
              </div>
              <div className="px-2">
                <Slider
                  min={0}
                  max={2}
                  step={1}
                  tooltip={{ formatter: null }}
                  value={settings.fontSize === 'small' ? 0 : settings.fontSize === 'medium' ? 1 : 2}
                  onChange={(v) => {
                    const sizes: AppSettings['fontSize'][] = ['small', 'medium', 'large'];
                    setSettings(prev => ({ ...prev, fontSize: sizes[v] as AppSettings['fontSize'] }));
                  }}
                  marks={{ 0: 'A', 1: 'AA', 2: 'AAA' }}
                />
              </div>
            </div>

            {/* Density Toggle */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Layout Density</label>
              <div className="grid grid-cols-2 gap-3">
                {['compact', 'comfortable'].map(d => (
                  <div
                    key={d}
                    onClick={() => setSettings(prev => ({ ...prev, density: d as any }))}
                    className={`cursor-pointer border rounded-xl p-3 flex flex-col items-center gap-2 transition-all ${settings.density === d
                      ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500'
                      : 'border-slate-200 hover:border-slate-300'
                      }`}
                  >
                    <div className={`w-full bg-white border border-slate-200 rounded-md ${d === 'compact' ? 'space-y-1 p-1' : 'space-y-2 p-2'}`}>
                      <div className="h-1.5 w-2/3 bg-slate-200 rounded-full"></div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full"></div>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">{d}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Border Radius */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Corner Radius: {settings.borderRadius}px</label>
              </div>
              <Slider
                min={0}
                max={16}
                value={settings.borderRadius}
                onChange={(v) => setSettings(prev => ({ ...prev, borderRadius: v }))}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Background Config */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
          <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
            <ImageIcon size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Background</h3>
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Canvas appearance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-5">
            {/* Background Mode */}
            <div className="space-y-2">
              <div className="flex gap-2">
                {['solid', 'gradient', 'image'].map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSettings(prev => ({ ...prev, backgroundType: mode as any }))}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all ${settings.backgroundType === mode
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-white'
                      }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Solid/Gradient Controls */}
            {settings.backgroundType !== 'image' && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {settings.backgroundType === 'gradient' ? 'Colors' : 'Color Selection'}
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {BG_PRESETS.map(color => (
                    <button
                      key={color}
                      onClick={() => setSettings(prev => ({ ...prev, backgroundColor1: color }))}
                      className={`w-6 h-6 rounded border transition-all ${settings.backgroundColor1 === color ? 'ring-2 ring-emerald-500 border-emerald-500' : 'border-slate-200'
                        }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex gap-4 items-center">
                  <ColorPicker
                    value={settings.backgroundColor1}
                    onChange={(c) => setSettings(prev => ({ ...prev, backgroundColor1: c.toHexString() }))}
                    showText
                  />
                  {settings.backgroundType === 'gradient' && (
                    <>
                      <span className="text-slate-300">to</span>
                      <ColorPicker
                        value={settings.backgroundColor2}
                        onChange={(c) => setSettings(prev => ({ ...prev, backgroundColor2: c.toHexString() }))}
                        showText
                      />
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Image Controls */}
            {settings.backgroundType === 'image' && (
              <div className="space-y-2">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                <div className="flex gap-2">
                  <Button onClick={() => fileInputRef.current?.click()} icon={<UploadCloud size={14} />}>
                    Upload
                  </Button>
                  {settings.backgroundImage && (
                    <Button danger onClick={() => setSettings(prev => ({ ...prev, backgroundImage: null, backgroundType: 'solid' }))}>
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Preview */}
          <div
            className="rounded-xl border border-slate-200 shadow-inner flex items-center justify-center relative overflow-hidden h-40"
            style={{
              background: settings.backgroundType === 'image' && settings.backgroundImage
                ? `url(${settings.backgroundImage}) center/cover`
                : settings.backgroundType === 'gradient'
                  ? `linear-gradient(135deg, ${settings.backgroundColor1}, ${settings.backgroundColor2})`
                  : settings.backgroundColor1,
              borderRadius: settings.borderRadius
            }}
          >
<<<<<<< HEAD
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

          {/* Notifications Setting */}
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

          {/* Font Size Setting */}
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

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => window.close()}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancels
                </button>
                <button
                  onClick={handleSaveSettings}
                  disabled={isSaving}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
=======
            <div className="bg-white/90 backdrop-blur-sm px-4 py-2 shadow-sm border border-white/50" style={{ borderRadius: settings.borderRadius }}>
              <span style={{ color: settings.textColor, fontFamily: settings.fontFamily, fontSize: settings.fontSize === 'small' ? 12 : settings.fontSize === 'large' ? 16 : 14 }} className="font-bold">
                {settings.welcomeText || 'Preview Text'}
              </span>
>>>>>>> recover-merge
            </div>
          </div>
        </div>
      </div>

    </div>
  );

  const renderSystem = () => (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
        <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
          <Monitor size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">System & Windows</h3>
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Global behavior</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-700 block">Sync All Windows</span>
            <span className="text-[10px] text-slate-400 block">Apply settings updates to all open windows immediately</span>
          </div>
          <Switch
            checked={settings.syncAcrossWindows}
            onChange={(c) => setSettings(prev => ({ ...prev, syncAcrossWindows: c }))}
          />
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-700 block">Notifications</span>
            <span className="text-[10px] text-slate-400 block">Enable system alerts and toast messages</span>
          </div>
          <Switch
            checked={settings.notifications}
            onChange={(c) => setSettings(prev => ({ ...prev, notifications: c }))}
          />
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-700 block">Sound Effects</span>
            <span className="text-[10px] text-slate-400 block">Play audio cues for interactions</span>
          </div>
          <Switch
            checked={settings.soundEffects}
            onChange={(c) => setSettings(prev => ({ ...prev, soundEffects: c }))}
          />
        </div>

        <div className="flex flex-col p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-700 block">Inactivity Auto-Logout</span>
              <span className="text-[10px] text-slate-400 block">Logout if no mouse or keyboard activity is detected</span>
            </div>
            <Switch
              checked={settings.inactivityLogout}
              onChange={(c) => setSettings(prev => ({ ...prev, inactivityLogout: c }))}
            />
          </div>

          {settings.inactivityLogout && (
            <div className="space-y-2 animate-in fade-in duration-300">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Timeout (Minutes)</label>
                <Badge count={`${settings.inactivityTimeoutMinutes}m`} color={settings.accentColor} />
              </div>
              <Slider
                min={5}
                max={480}
                step={5}
                value={settings.inactivityTimeoutMinutes}
                onChange={(v) => setSettings(prev => ({ ...prev, inactivityTimeoutMinutes: v }))}
                marks={{ 5: '5m', 60: '1h', 240: '4h', 480: '8h' }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDeveloper = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Code size={120} className="text-indigo-400" />
        </div>

        <div className="flex items-center gap-3 mb-8 relative z-10">
          <div className="bg-emerald-500/20 border border-emerald-500/30 p-2 rounded-lg text-emerald-400">
            <Terminal size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wide">Developer Console</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge status="processing" color="#10b981" />
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Access Granted: Root Level</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          <button
            onClick={() => openWindow('/analytics-dashboard', 'Analytics Dashboard')}
            className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-indigo-500/50 p-4 rounded-xl text-left transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-500/30 transition-colors">
                <BarChart2 size={18} />
              </div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 py-1 bg-slate-900 rounded">Analysis</span>
            </div>
            <h4 className="text-white font-bold text-sm mb-1">Analytics Dashboard</h4>
            <p className="text-slate-400 text-xs text-opacity-80">View aggregated metrics.</p>
          </button>

          <button
            onClick={() => openWindow('/analytics-realtime', 'Real-time Monitor', 1600, 1000)}
            className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/50 p-4 rounded-xl text-left transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400 group-hover:text-emerald-300 group-hover:bg-emerald-500/30 transition-colors">
                <Activity size={18} />
              </div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 py-1 bg-slate-900 rounded">Live</span>
            </div>
            <h4 className="text-white font-bold text-sm mb-1">Real-time Monitor</h4>
            <p className="text-slate-400 text-xs text-opacity-80">Watch live transaction streams.</p>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
          <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
            <Monitor size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Environment State</h3>
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Window geometry & layout</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-700 block">Reset Window Layouts</span>
            <span className="text-[10px] text-slate-400 block">Restore all windows to default dimensions</span>
          </div>
          <Button
            onClick={resetWindowStates}
            icon={<RotateCcw size={14} />}
            className="text-[10px] font-bold uppercase tracking-widest border-slate-300 text-slate-600"
          >
            Reset Geometry
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: settings.accentColor,
          borderRadius: settings.borderRadius,
          fontFamily: settings.fontFamily || "'Inter', sans-serif"
        }
      }}
    >
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-100 overflow-hidden"
        style={{ fontFamily: settings.fontFamily }}
      >

        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between shrink-0 shadow-lg z-20">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-600/20" style={{ backgroundColor: settings.accentColor }}>
              <Settings size={20} />
            </div>
            <div>
              <h1 className="text-base font-black text-white uppercase tracking-tight leading-none">System Configuration</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={10} className="text-emerald-400" /> Administrative Panel
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={handleDeveloperModeToggle}
              className={`h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${isDeveloperMode
                ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5'
                }`}
            >
              {isDeveloperMode ? <Unlock size={14} /> : <Lock size={14} />}
              {isDeveloperMode ? 'Dev Active' : 'Dev Locked'}
            </button>

            <div className="h-5 w-px bg-slate-700 mx-1" />

            <button
              onClick={handleSaveWithAnimation}
              disabled={isSaving}
              className="h-9 px-5 text-white rounded-lg text-[10px] font-black shadow-lg transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
              style={{ backgroundColor: settings.accentColor }}
            >
              {isSaving ? <RotateCcw className="animate-spin" size={14} /> : <Save size={14} />}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              onClick={() => window.close()}
              className="h-9 px-4 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-rose-500/10"
            >
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Main Layout */}
        <div className="flex-1 overflow-hidden flex">
          {/* Sidebar */}
          <div className="w-60 bg-white border-r border-slate-200 flex flex-col pt-6 shrink-0 z-10">
            <nav className="flex-1 px-4 space-y-1">
              <button
                onClick={() => setActiveTab('appearance')}
                className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${activeTab === 'appearance'
                  ? 'bg-slate-50 text-indigo-600 shadow-sm ring-1 ring-slate-100'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                  }`}
                style={activeTab === 'appearance' ? { color: settings.accentColor } : {}}
              >
                <Palette size={16} /> Appearance
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${activeTab === 'system'
                  ? 'bg-slate-50 text-indigo-600 shadow-sm ring-1 ring-slate-100'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                  }`}
                style={activeTab === 'system' ? { color: settings.accentColor } : {}}
              >
                <Monitor size={16} /> System & Window
              </button>

              {isDeveloperMode && (
                <>
                  <div className="my-4 px-2">
                    <div className="h-px bg-slate-100 w-full" />
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-2 block pl-2">System Core</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('developer')}
                    className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${activeTab === 'developer'
                      ? 'bg-emerald-50 text-emerald-600 shadow-sm ring-1 ring-emerald-100'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    <Code size={16} /> Developer
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 bg-slate-50/50 overflow-auto p-8 relative">
            <div className="max-w-5xl mx-auto">
              <AnimatePresence mode="wait">
                {activeTab === 'appearance' && (
                  <motion.div key="appearance" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                    {renderAppearance()}
                  </motion.div>
                )}
                {activeTab === 'system' && (
                  <motion.div key="system" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                    {renderSystem()}
                  </motion.div>
                )}
                {activeTab === 'developer' && (
                  <motion.div key="developer" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                    {renderDeveloper()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Modals */}
        <Modal
          title={
            <div className="flex items-center gap-2 text-indigo-600">
              <Lock size={18} />
              <span className="text-sm font-black uppercase tracking-wide">Security Access</span>
            </div>
          }
          open={showPinDialog}
          onCancel={() => setShowPinDialog(false)}
          footer={null}
          width={320}
          centered
          className="compact-modal"
        >
          <div className="space-y-4 pt-4">
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest text-center">
              Enter Restricted PIN to Unlock
            </p>
            <Input.Password
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              maxLength={4}
              onPressEnter={handlePinSubmit}
              className="text-center font-black text-lg tracking-[0.5em] h-12"
            />
            {pinError && <p className="text-xs text-center text-rose-500 font-bold">{pinError}</p>}
            <Button
              type="primary"
              block
              size="large"
              onClick={handlePinSubmit}
              className="bg-indigo-600 font-bold uppercase tracking-widest text-[10px]"
            >
              Authenticate
            </Button>
          </div>
        </Modal>

      </div>
    </ConfigProvider>
  );
};

export default SettingsPage;
