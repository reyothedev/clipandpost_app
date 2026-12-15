import {
  getSupabaseBrowserClient,
  isAccessTokenSynced,
  syncAuthCookies,
} from '@/lib/supabaseClient';

/**
 * Centralized API client for communicating with the clipandpost_api Express backend.
 */

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000'
).replace(/\/+$/, '');

export const apiUrl = (path) => {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
};

export const apiFetch = async (path, options = {}) => {
  const headers = new Headers(options.headers || {});

  if (typeof window !== 'undefined' && !headers.has('Authorization')) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      try {
        const { data } = await supabase.auth.getSession();
        const token = data?.session?.access_token;
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
          if (!isAccessTokenSynced(token)) {
            syncAuthCookies(data.session);
          }
        }
      } catch {
        // Proceed without Bearer header if session lookup fails
      }
    }
  }

  return fetch(apiUrl(path), {
    credentials: 'include',
    ...options,
    headers,
  });
};
