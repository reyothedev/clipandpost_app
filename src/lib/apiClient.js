/**
 * Centralized API client for communicating with the clipandpost_api Express backend.
 */

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const apiUrl = (path) => {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
};

export const apiFetch = (path, options = {}) => {
  return fetch(apiUrl(path), {
    credentials: 'include',
    ...options
  });
};
