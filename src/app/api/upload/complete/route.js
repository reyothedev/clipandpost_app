import { NextResponse } from 'next/server';
import { resolveAuthenticatedUser, persistClipMetadata } from '@/lib/supabaseServer';

export async function POST(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const body = await request.json();

    const {
      clipId,
      id = clipId,
      projectId,
      clipName,
      storageKey,
      fileSize,
      duration,
      mimeType = 'video/mp4'
    } = body || {};

    if (!id || !projectId || !storageKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required metadata: id, projectId, and storageKey must be provided.'
        },
        { status: 400 }
      );
    }

    const result = await persistClipMetadata({
      id,
      userId,
      projectId,
      clipName: clipName || id,
      storageKey,
      fileSize: Number(fileSize) || 0,
      duration: Number(duration) || 0,
      mimeType,
      uploadStatus: 'uploaded'
    });

    return NextResponse.json({
      success: true,
      clip: result.clip
    });
  } catch (err) {
    console.error('[API /api/upload/complete] Error persisting metadata:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to save clip metadata in Supabase.'
      },
      { status: 500 }
    );
  }
}
