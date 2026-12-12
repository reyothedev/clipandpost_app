import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

export const ACCESS_TOKEN_COOKIE = 'cp_access_token';
export const REFRESH_TOKEN_COOKIE = 'cp_refresh_token';

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000'
).replace(/\/+$/, '');

export function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getServerAuthContext() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value || null;
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value || null;

  if (!accessToken) {
    return { user: null, accessToken: null, refreshToken };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return { user: null, accessToken: null, refreshToken };
  }

  try {
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (!error && data?.user) {
      return { user: data.user, accessToken, refreshToken };
    }
  } catch {
    // Token invalid or expired
  }

  return { user: null, accessToken: null, refreshToken };
}

export async function getServerInstagramStatus(accessToken) {
  if (!accessToken) {
    return {
      configured: true,
      connected: false,
      account: null,
      accounts: [],
      previousAccounts: [],
      error: null,
    };
  }

  try {
    const cookieStore = await cookies();
    const igSessionCookie = cookieStore.get('ig_session_id')?.value;
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'Cache-Control': 'no-cache',
    };
    if (igSessionCookie) {
      headers.Cookie = `ig_session_id=${encodeURIComponent(igSessionCookie)}`;
    }

    const res = await fetch(`${API_BASE_URL}/api/instagram/account`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`Unable to verify Instagram status (HTTP ${res.status})`);
    }

    const data = await res.json();
    const accounts = Array.isArray(data.accounts)
      ? data.accounts
      : data.account
      ? [data.account]
      : [];
    return {
      configured: data.configured !== false,
      connected: Boolean(data.connected && data.account),
      account: data.account || null,
      accounts,
      previousAccounts: Array.isArray(data.previousAccounts) ? data.previousAccounts : [],
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      account: null,
      accounts: [],
      previousAccounts: [],
      error: err.message || 'Failed to check Instagram connection status.',
    };
  }
}

export function sanitizeRedirectPath(rawPath, fallback = '/') {
  if (!rawPath || typeof rawPath !== 'string') return fallback;
  if (!rawPath.startsWith('/') || rawPath.startsWith('//')) return fallback;
  return rawPath;
}

export async function requireConnectedWorkspace(nextPath = '/') {
  const { user, accessToken } = await getServerAuthContext();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const instagramStatus = await getServerInstagramStatus(accessToken);
  if (!instagramStatus.connected) {
    redirect('/');
  }

  return { user, accessToken, instagramStatus };
}
