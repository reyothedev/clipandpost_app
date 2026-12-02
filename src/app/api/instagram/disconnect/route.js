import { NextResponse } from 'next/server';
import {
  resolveAuthenticatedUser,
  disconnectInstagramAccount
} from '@/lib/supabaseServer';

export async function POST(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const body = await request.json().catch(() => ({}));
    const { instagramUserId } = body || {};

    const res = await disconnectInstagramAccount(userId, instagramUserId);

    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error || 'Failed to disconnect account.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Instagram account successfully disconnected.'
    });
  } catch (err) {
    console.error('[API /api/instagram/disconnect] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to disconnect Instagram account.'
      },
      { status: 500 }
    );
  }
}
