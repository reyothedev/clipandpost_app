import { NextResponse } from 'next/server';
import {
  validateOAuthState,
  exchangeCodeForToken,
  getLongLivedToken,
  getInstagramProfile
} from '@/lib/instagram';
import {
  resolveAuthenticatedUser,
  saveConnectedInstagramAccount
} from '@/lib/supabaseServer';

export async function GET(request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const searchParams = url.searchParams;

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');
  const errorReason = searchParams.get('error_reason');
  const errorDescription = searchParams.get('error_description');

  // 1. Handle user cancellation or Meta authorization errors
  if (error || errorReason) {
    const errorMsg =
      errorDescription ||
      errorReason ||
      'Instagram authorization was denied or cancelled.';
    return NextResponse.redirect(
      `${origin}/dashboard?instagram_error=${encodeURIComponent(errorMsg)}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${origin}/dashboard?instagram_error=${encodeURIComponent('No authorization code received from Instagram.')}`
    );
  }

  // 2. Validate CSRF state token
  const cookieState = request.cookies.get('ig_oauth_state')?.value;
  if (!validateOAuthState(state, cookieState)) {
    return NextResponse.redirect(
      `${origin}/dashboard?instagram_error=${encodeURIComponent(
        'Security verification failed: Invalid or expired OAuth state token. Please try again.'
      )}`
    );
  }

  try {
    // 3. Exchange authorization code for short-lived token
    const tokenData = await exchangeCodeForToken(code, origin);

    // 4. Exchange for long-lived token (60 days)
    const longLived = await getLongLivedToken(tokenData.access_token);

    // 5. Query user profile
    const profile = await getInstagramProfile(longLived.access_token);

    // 6. Resolve user and persist connected account in Supabase
    const { userId } = await resolveAuthenticatedUser(request);

    const tokenExpiresAt = new Date(
      Date.now() + (longLived.expires_in || 5184000) * 1000
    ).toISOString();

    const saveRes = await saveConnectedInstagramAccount({
      userId,
      instagramUserId: profile.user_id,
      username: profile.username,
      accountName: profile.name || profile.username,
      profilePictureUrl: profile.profile_picture_url || '',
      accessToken: longLived.access_token,
      tokenExpiresAt
    });

    if (!saveRes.success) {
      console.warn('[Instagram Callback] Warning saving account to Supabase:', saveRes.error);
    }

    const response = NextResponse.redirect(
      `${origin}/dashboard?instagram_connected=true`
    );

    // Clear state cookie
    response.cookies.delete('ig_oauth_state');

    return response;
  } catch (err) {
    console.error('[API /api/instagram/callback] Error:', err);
    const errorMsg = err.message || 'Failed to complete Instagram connection.';
    return NextResponse.redirect(
      `${origin}/dashboard?instagram_error=${encodeURIComponent(errorMsg)}`
    );
  }
}
