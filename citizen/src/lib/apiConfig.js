/**
 * Resolves the backend API base URL from `VITE_SERVER_URL` (or `__SERVER_URL__`).
 * - In local dev (`import.meta.env.DEV`), uses relative `/api/...` so Vite's dev proxy handles it.
 * - In production builds, uses `VITE_SERVER_URL` (stripping any trailing slash).
 */
export function getApiOrigin() {
  const isDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
  if (isDev) return '';

  const envUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SERVER_URL) ||
    '';

  if (envUrl) {
    return String(envUrl).replace(/\/+$/, '');
  }

  if (typeof __SERVER_URL__ !== 'undefined' && __SERVER_URL__) {
    return String(__SERVER_URL__).replace(/\/+$/, '');
  }

  return '';
}

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const origin = getApiOrigin();
  return origin ? `${origin}${cleanPath}` : cleanPath;
}

/**
 * Resolves the WebSocket origin from `VITE_SERVER_URL` (or `__SERVER_URL__`).
 */
export function getWsOrigin() {
  const envUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SERVER_URL) ||
    (typeof __SERVER_URL__ !== 'undefined' ? __SERVER_URL__ : '');

  if (envUrl) {
    return String(envUrl).replace(/\/+$/, '').replace(/^http/, 'ws');
  }

  return '';
}

export function wsUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const origin = getWsOrigin();
  return origin ? `${origin}${cleanPath}` : cleanPath;
}
