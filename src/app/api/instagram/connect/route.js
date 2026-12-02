import { NextResponse } from 'next/server';
import {
  isInstagramConfigured,
  generateOAuthState,
  buildAuthorizationUrl
} from '@/lib/instagram';

export async function GET(request) {
  try {
    if (!isInstagramConfigured()) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          message:
            'Instagram OAuth credentials are not configured. Please set INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET in .env.local.'
        },
        { status: 400 }
      );
    }

    const state = generateOAuthState();
    const origin = new URL(request.url).origin;
    const authUrl = buildAuthorizationUrl(state, origin);

    const isJson = request.nextUrl.searchParams.get('json') === 'true';

    if (isJson) {
      const response = NextResponse.json({
        success: true,
        configured: true,
        authUrl
      });

      response.cookies.set('ig_oauth_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 // 15 minutes
      });

      return response;
    }

    const response = NextResponse.redirect(authUrl);
    response.cookies.set('ig_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60
    });

    return response;
  } catch (err) {
    console.error('[API /api/instagram/connect] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to initiate Instagram connection.'
      },
      { status: 500 }
    );
  }
}
