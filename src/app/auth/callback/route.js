import { NextResponse } from 'next/server';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  createServerSupabaseClient,
  sanitizeRedirectPath,
} from '@/lib/serverAuth';

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const nextPath = sanitizeRedirectPath(url.searchParams.get('next'), '/app/dashboard');

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=missing_auth_code', url.origin));
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/login?error=auth_not_configured', url.origin));
  }

  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data?.session?.access_token) {
      return NextResponse.redirect(new URL('/login?error=auth_callback_failed', url.origin));
    }

    const response = NextResponse.redirect(new URL(nextPath, url.origin));
    const cookieOpts = {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    };

    response.cookies.set(ACCESS_TOKEN_COOKIE, data.session.access_token, {
      ...cookieOpts,
      maxAge: 60 * 60 * 24 * 7,
    });
    if (data.session.refresh_token) {
      response.cookies.set(REFRESH_TOKEN_COOKIE, data.session.refresh_token, {
        ...cookieOpts,
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  } catch {
    return NextResponse.redirect(new URL('/login?error=auth_callback_failed', url.origin));
  }
}
