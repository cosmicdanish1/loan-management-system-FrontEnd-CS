import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { RootState } from '../../store';
import { setTheme } from '../../store/slices/themeSlice';
import { useAuth } from '../../auth/context/AuthContext';
import { apiService } from '../../services/api';

interface ThemeProviderProps {
    children: React.ReactNode;
}

const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const dispatch = useDispatch();
    const theme = useSelector((state: RootState) => state.theme);
    const { isAuthenticated } = useAuth();
    const isFirstMount = React.useRef(true);

    // 1. Fetch preferences on login (Only on first mount)
    useEffect(() => {
        const fetchPrefs = async () => {
            if (isAuthenticated && isFirstMount.current) {
                try {
                    console.log('[ThemeProvider] Fetching initial settings from DB...');
                    const [prefRes, welcomeRes] = await Promise.all([
                        apiService.getUserPreferences(),
                        apiService.getSystemSetting('welcomeText')
                    ]);

                    const newTheme: any = {};
                    if (prefRes.success && prefRes.data) {
                        Object.assign(newTheme, prefRes.data);
                    }
                    if (welcomeRes.success && welcomeRes.data) {
                        newTheme.welcomeText = typeof welcomeRes.data === 'string'
                            ? welcomeRes.data
                            : welcomeRes.data.value;
                    }

                    if (Object.keys(newTheme).length > 0) {
                        console.log('[ThemeProvider] Applying remote settings to local store:', newTheme);
                        dispatch(setTheme(newTheme));
                    }
                    isFirstMount.current = false;
                } catch (error) {
                    console.error('[ThemeProvider] Failed to fetch settings:', error);
                }
            }
        };
        fetchPrefs();
    }, [isAuthenticated, dispatch]);

    // 2. Apply CSS Variables to Document Root
    useEffect(() => {
        const root = document.documentElement;
        console.log('[ThemeProvider] Theme state updated, applying CSS variables:', theme.accentColor, theme.cornerRadius);

        // Interface Mode (Dark/Light)
        if (theme.interfaceMode === 'dark' || (theme.interfaceMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }

        // Custom Properties for Density, Scale, Accent, and Radius
        root.style.setProperty('--accent-color', theme.accentColor);
        root.style.setProperty('--font-scale', theme.fontScale.toString());
        root.style.setProperty('--ui-density', theme.density.toString());
        root.style.setProperty('--corner-radius', `${theme.cornerRadius}px`);

        // Apply Extended Preferences
        if (theme.fontFamily) root.style.setProperty('--font-family', theme.fontFamily);
        if (theme.textColor) root.style.setProperty('--text-color', theme.textColor);
        if (theme.backgroundColor1) root.style.setProperty('--bg-color-1', theme.backgroundColor1);
        if (theme.backgroundColor2) root.style.setProperty('--bg-color-2', theme.backgroundColor2);

        // Derived variables for scaling
        root.style.setProperty('--base-font-size', `${14 * theme.fontScale}px`);
        root.style.setProperty('--base-padding', `${1 * theme.density}rem`);
        root.style.setProperty('--base-gap', `${0.75 * theme.density}rem`);

    }, [theme]);

    // 3. Listen for IPC and BroadcastChannel updates (Multi-window sync)
    useEffect(() => {
        console.log('[ThemeProvider] Initializing multi-channel sync listener...');

        // Electron IPC sync
        let removeIpcListener: (() => void) | undefined;
        if (window.electronAPI?.on) {
            removeIpcListener = window.electronAPI.on('settings-updated', (_event: any, newTheme: any) => {
                console.log('[ThemeProvider] IPC Sync Received:', newTheme);
                if (newTheme) dispatch(setTheme(newTheme));
            });
        }

        // Web BroadcastChannel sync (Secondary fallback)
        const bc = new BroadcastChannel('theme_sync');
        bc.onmessage = (event) => {
            console.log('[ThemeProvider] BroadcastChannel Sync Received:', event.data);
            if (event.data) dispatch(setTheme(event.data));
        };

        return () => {
            console.log('[ThemeProvider] Cleaning up sync listeners...');
            if (removeIpcListener) removeIpcListener();
            bc.close();
        };
    }, [dispatch]);

    // 4. Dynamic Ant Design Configuration
    return (
        <ConfigProvider
            theme={{
                algorithm: theme.interfaceMode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
                token: {
                    colorPrimary: theme.accentColor,
                    borderRadius: theme.cornerRadius,
                    fontSize: 14 * theme.fontScale,
                    fontFamily: theme.fontFamily || "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    motionDurationFast: '0ms',
                    motionDurationMid: '0ms',
                    motionDurationSlow: '0ms',
                },
            }}
        >
            <div
                className="theme-transition-wrapper h-full w-full"
                style={{
                    fontSize: 'var(--base-font-size)',
                    '--accent-color': theme.accentColor,
                    '--corner-radius': `${theme.cornerRadius}px`,
                    '--accent-bg': `${theme.accentColor}10`,
                } as React.CSSProperties}
            >
                {children}
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
        :root {
          --accent-color: ${theme.accentColor};
          --accent-glow: ${theme.accentColor}33;
          --corner-radius: ${theme.cornerRadius}px;
          --font-family: ${theme.fontFamily || 'Inter, sans-serif'};
        }
        
        html {
          font-size: calc(100% * ${theme.fontScale});
          font-family: var(--font-family);
        }

        body {
          font-family: var(--font-family);
          color: ${theme.textColor || 'inherit'};
        }

        .density-pad { padding: calc(1rem * ${theme.density}); }
        .density-gap { gap: calc(0.75rem * ${theme.density}); }
        
        .ant-btn, .ant-input, .ant-select-selector, .ant-picker, .ant-modal-content {
          border-radius: ${theme.cornerRadius}px !important;
          font-family: var(--font-family) !important;
        }

        .theme-transition-wrapper {
          /* transitions removed for instant theme application */
        }
      `}} />
        </ConfigProvider>
    );
};

export default ThemeProvider;
