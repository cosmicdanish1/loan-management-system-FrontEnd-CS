import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiService } from '../../services/api';

export type LicenseStatus = 'checking' | 'not_activated' | 'active' | 'grace' | 'expired';

interface LicenseState {
  status: LicenseStatus;
  daysRemaining: number;
  graceDaysRemaining: number;
  message: string;
  customerName: string | null;
  expiresAt: string | null;
}

interface LicenseContextValue extends LicenseState {
  refresh: () => Promise<void>;
}

const defaultState: LicenseState = {
  status: 'checking',
  daysRemaining: 0,
  graceDaysRemaining: 0,
  message: '',
  customerName: null,
  expiresAt: null,
};

const LicenseContext = createContext<LicenseContextValue>({
  ...defaultState,
  refresh: async () => {},
});

export const useLicense = () => useContext(LicenseContext);

function mapPayload(payload: any): LicenseState {
  return {
    status: payload?.status ?? 'not_activated',
    daysRemaining: payload?.days_remaining ?? 0,
    graceDaysRemaining: payload?.grace_days_remaining ?? 0,
    message: payload?.message ?? '',
    customerName: payload?.customer_name ?? null,
    expiresAt: payload?.expires_at ?? null,
  };
}

/**
 * Always fetches fresh status directly from the backend API.
 * This is the single source of truth — IPC cache is only used on
 * initial app load (before the first API call completes).
 */
async function fetchFreshStatus(): Promise<LicenseState> {
  try {
    const res = await apiService.getLicenseStatus();
    if (res.success && res.data) {
      const payload = (res.data as any).data || res.data;
      return mapPayload(payload);
    }
    return { ...defaultState, status: 'not_activated' };
  } catch {
    return { ...defaultState, status: 'not_activated' };
  }
}

export const LicenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LicenseState>(defaultState);

  /**
   * refresh() — always hits the backend API for a fresh result.
   * Called on mount AND after activation.
   * After fetching, also updates the main-process IPC cache so
   * subsequent windows get the correct status without an extra API call.
   */
  const refresh = useCallback(async () => {
    const fresh = await fetchFreshStatus();
    setState(fresh);

    // Update the main-process cache so other windows benefit
    // (fire-and-forget via a custom IPC channel if available)
    try {
      const electronAPI = (window as any).electronAPI;
      if (electronAPI?.updateLicenseCache) {
        electronAPI.updateLicenseCache(fresh);
      }
    } catch {
      // not in Electron or channel not available — ignore
    }
  }, []);

  useEffect(() => {
    // On mount: always fetch fresh from API — don't rely on IPC cache
    // The IPC cache can be stale if the backend wasn't ready at launch
    // or if activation happened after the app started.
    refresh();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <LicenseContext.Provider value={{ ...state, refresh }}>
      {children}
    </LicenseContext.Provider>
  );
};
