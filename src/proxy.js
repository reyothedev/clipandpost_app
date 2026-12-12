import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '@/lib/serverAuth';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/app/create',
  '/create',
  '/projects',
  '/schedule',
  '/published',
  '/automations',
  '/conversations',
  '/contacts',
  '/settings',
  '/link-in-bio',
];

function getSupabaseForProxy() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function buildLoginRedirect(request, clearCookies = false) {
  const loginUrl = new URL('/login', request.url);
  const nextTarget = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  if (nextTarget && nextTarget !== '/') {
    loginUrl.searchParams.set('next', nextTarget);
  }
  const res = NextResponse.redirect(loginUrl);
  if (clearCookies) {
    res.cookies.delete(ACCESS_TOKEN_COOKIE);
    res.cookies.delete(REFRESH_TOKEN_COOKIE);
  }
  return res;
}

function isProtectedWorkspacePath(pathname) {
  if (pathname === '/') return true;
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (isProtectedWorkspacePath(pathname)) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value || '';
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value || '';

    if (!accessToken && !refreshToken) {
      return buildLoginRedirect(request, false);
    }

    const supabase = getSupabaseForProxy();
    if (!supabase) {
      return buildLoginRedirect(request, true);
    }

    if (accessToken) {
      const { data, error } = await supabase.auth.getUser(accessToken);
      if (!error && data?.user) {
        return NextResponse.next();
      }
    }

    if (refreshToken) {
      const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });

      if (!refreshErr && refreshed?.session?.access_token) {
        const nextAccess = refreshed.session.access_token;
        const nextRefresh = refreshed.session.refresh_token || refreshToken;

        const requestHeaders = new Headers(request.headers);
        const cookieMap = new Map(
          request.cookies.getAll().map((c) => [c.name, c.value])
        );
        cookieMap.set(ACCESS_TOKEN_COOKIE, nextAccess);
        cookieMap.set(REFRESH_TOKEN_COOKIE, nextRefresh);
        requestHeaders.set(
          'cookie',
          Array.from(cookieMap.entries())
            .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
            .join('; ')
        );

        const response = NextResponse.next({ request: { headers: requestHeaders } });
        const cookieOpts = {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
        };
        response.cookies.set(ACCESS_TOKEN_COOKIE, nextAccess, {
          ...cookieOpts,
          maxAge: 60 * 60 * 24 * 7,
        });
        response.cookies.set(REFRESH_TOKEN_COOKIE, nextRefresh, {
          ...cookieOpts,
          maxAge: 60 * 60 * 24 * 30,
        });
        return response;
      }
    }

    return buildLoginRedirect(request, true);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/app/create',
    '/app/create/:path*',
    '/create',
    '/create/:path*',
    '/dashboard',
    '/dashboard/:path*',
    '/projects',
    '/projects/:path*',
    '/schedule',
    '/schedule/:path*',
    '/published',
    '/published/:path*',
    '/automations',
    '/automations/:path*',
    '/conversations',
    '/conversations/:path*',
    '/contacts',
    '/contacts/:path*',
    '/settings',
    '/settings/:path*',
    '/link-in-bio',
    '/link-in-bio/:path*',
  ],
};
