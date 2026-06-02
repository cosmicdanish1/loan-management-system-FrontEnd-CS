/**
 * serverConfig.ts
 *
 * Single source of truth for the backend base URL.
 *
 * - Dev/browser:    reads /server-config.json when present, then localhost
 * - Production (client PC): reads server IP saved by the first-run
 *   ServerSetup screen from userData/server-config.json via Electron IPC.
 *
 * Usage:
 *   import { getApiBaseUrl } from '../../../../services/serverConfig';
 *   const url = `${await getApiBaseUrl()}/your/endpoint`;
 */

const DEV_FALLBACK = 'http://localhost:3001/api/v1';
const BROWSER_DEV_PROXY = '/api/v1';
const BROWSER_CONFIG_PATH = '/server-config.json';

let _resolvedUrl: string = DEV_FALLBACK;
let _ready = false;

async function readBrowserServerConfig(): Promise<string | null> {
  try {
    const response = await fetch(BROWSER_CONFIG_PATH, { cache: 'no-store' });
    if (!response.ok) return null;

    const parsed = await response.json();
    const serverIP = typeof parsed?.serverIP === 'string' ? parsed.serverIP.trim() : '';
    return serverIP ? BROWSER_DEV_PROXY : null;
  } catch {
    return null;
  }
}

/**
 * Kicked off immediately on module load — resolves in <1ms in dev,
 * reads the config file (disk) in production.  All callers await this
 * same promise, so the IPC call happens exactly once.
 */
const _initPromise: Promise<void> = (async () => {
  try {
    const eAPI = (window as any).electronAPI;
    if (eAPI?.getServerUrl) {
      const result: { url: string | null; configured: boolean } =
        await eAPI.getServerUrl();
      if (result?.url) {
        // In Electron dev mode the renderer is served from Vite (localhost).
        // Direct cross-origin requests to the LAN backend are blocked by CORS,
        // so use the Vite proxy path instead — it forwards without CORS issues.
        const isViteDev = window.location.hostname === 'localhost' && !!window.location.port;
        _resolvedUrl = isViteDev ? BROWSER_DEV_PROXY : result.url;
        _ready = true;
        return;
      }
    }
  } catch {
    /* Not running inside Electron — try browser-served config below */
  }

  const browserUrl = await readBrowserServerConfig();
  if (browserUrl) {
    _resolvedUrl = browserUrl;
    _ready = true;
    return;
  }

  _resolvedUrl = DEV_FALLBACK;
  _ready = true;
})();

/**
 * Async getter — always correct, awaits config load on first call.
 * Use this inside async functions (fetch handlers, hooks, etc.).
 *
 * @example
 *   const base = await getApiBaseUrl();
 *   const res  = await fetch(`${base}/members`);
 */
export async function getApiBaseUrl(): Promise<string> {
  if (!_ready) await _initPromise;
  return _resolvedUrl;
}

/**
 * Sync getter — returns the best-known URL without waiting.
 * Safe to call AFTER the first async call has resolved (i.e. after
 * component mount). Returns localhost fallback if called too early.
 * Prefer getApiBaseUrl() wherever possible.
 */
export function getApiBaseUrlSync(): string {
  return _resolvedUrl;
}
