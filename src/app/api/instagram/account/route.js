import { NextResponse } from 'next/server';
import { isInstagramConfigured } from '@/lib/instagram';
import {
  resolveAuthenticatedUser,
  getConnectedInstagramAccount
} from '@/lib/supabaseServer';

export async function GET(request) {
  try {
    const configured = isInstagramConfigured();
    const { userId } = await resolveAuthenticatedUser(request);

    if (!configured) {
      return NextResponse.json({
        success: true,
        configured: false,
        connected: false,
        account: null,
        message: 'Instagram App ID / Secret not configured in server environment.'
      });
    }

    const account = await getConnectedInstagramAccount(userId);

    return NextResponse.json({
      success: true,
      configured: true,
      connected: Boolean(account && account.username),
      account: account || null
    });
  } catch (err) {
    console.error('[API /api/instagram/account] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to check connected Instagram account.'
      },
      { status: 500 }
    );
  }
}
