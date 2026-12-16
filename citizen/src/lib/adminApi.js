/**
 * adminApi.js
 * Shared utility for admin API calls.
 * Reads the admin token from localStorage and injects it as a Bearer token.
 */

import { getApiOrigin } from './apiConfig';

const API = getApiOrigin();

export function getAdminToken() {
  return localStorage.getItem('admin_token');
}

export function getAdminUser() {
  try {
    return JSON.parse(localStorage.getItem('admin_user') || 'null');
  } catch {
    return null;
  }
}

export function clearAdminSession() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
}

export async function adminFetch(path, options = {}) {
  const token = getAdminToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(`${API}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
}
