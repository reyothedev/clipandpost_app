import { createClient } from '@supabase/supabase-js';

let browserClient = null;
let authListenerBound = false;
let lastSyncedAccessToken = null;
let inFlightSyncToken = null;
let inFlightSyncPromise = null;

export function isAccessTokenSynced(token) {
  return Boolean(token && lastSyncedAccessToken === token);
}

export function getSupabaseBrowserClient() {
  if (typeof window === 'undefined') return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  if (!authListenerBound) {
    authListenerBound = true;
    browserClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        lastSyncedAccessToken = null;
        return;
      }
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.access_token) {
        syncAuthCookies(session);
      }
    });
  }

  return browserClient;
}

export async function syncAuthCookies(session) {
  const accessToken = session?.access_token;
  if (!accessToken) return false;
  if (lastSyncedAccessToken === accessToken) return true;
  if (inFlightSyncPromise && inFlightSyncToken === accessToken) {
    return inFlightSyncPromise;
  }

  inFlightSyncToken = accessToken;
  inFlightSyncPromise = (async () => {
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          accessToken,
          refreshToken: session.refresh_token || '',
          expiresAt: session.expires_at || null,
        }),
      });
      if (res.ok) {
        lastSyncedAccessToken = accessToken;
      }
      return res.ok;
    } catch {
      return false;
    } finally {
      if (inFlightSyncToken === accessToken) {
        inFlightSyncToken = null;
        inFlightSyncPromise = null;
      }
    }
  })();

  return inFlightSyncPromise;
}

export async function clearAuthCookies() {
  lastSyncedAccessToken = null;
  inFlightSyncToken = null;
  inFlightSyncPromise = null;
  try {
    await fetch('/api/auth/session', {
      method: 'DELETE',
      credentials: 'include',
    });
  } catch {
    // ignore
  }
}
