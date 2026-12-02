import { NextResponse } from 'next/server';
import {
  generatePresignedPutUrl,
  isR2Configured,
  verifyR2Bucket,
  buildClipStorageKey,
  buildThumbnailStorageKey
} from '@/lib/r2';
import { resolveAuthenticatedUser } from '@/lib/supabaseServer';

export async function POST(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const body = await request.json();

    const {
      type = 'clip',
      projectId,
      clipId,
      clipName,
      fileSize,
      mimeType = 'video/mp4'
    } = body || {};

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'Missing required field: projectId must be provided.' },
        { status: 400 }
      );
    }

    const isThumbnail = type === 'thumbnail' || mimeType.startsWith('image/');
    let storageKey;

    if (isThumbnail) {
      // Validate image format
      const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validImageTypes.includes(mimeType)) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid image type '${mimeType}'. Supported formats: JPEG, PNG, WebP.`
          },
          { status: 400 }
        );
      }
      const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
      storageKey = buildThumbnailStorageKey(userId, projectId, ext);
    } else {
      if (!clipId) {
        return NextResponse.json(
          { success: false, error: 'Missing required field: clipId must be provided for video uploads.' },
          { status: 400 }
        );
      }
      if (!mimeType.startsWith('video/')) {
        return NextResponse.json(
          { success: false, error: `Invalid MIME type '${mimeType}'. Only video file uploads are accepted.` },
          { status: 400 }
        );
      }
      storageKey = buildClipStorageKey(userId, projectId, clipId);
    }

    // Verify Cloudflare R2 bucket and credentials
    const bucketCheck = await verifyR2Bucket();
    if (!bucketCheck.bucketExists) {
      return NextResponse.json(
        {
          success: false,
          isConfigured: bucketCheck.isConfigured,
          storageKey,
          error: bucketCheck.error || 'Cloudflare R2 bucket does not exist or credentials lack access.'
        },
        { status: bucketCheck.isConfigured ? 400 : 503 }
      );
    }

    const result = await generatePresignedPutUrl({
      userId,
      projectId,
      clipId: isThumbnail ? undefined : clipId,
      storageKey,
      mimeType,
      expiresIn: 900 // 15 minutes
    });

    if (result.error) {
      return NextResponse.json(
        {
          success: false,
          isConfigured: result.isConfigured,
          storageKey,
          error: result.error
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      isConfigured: true,
      storageKey: result.storageKey,
      uploadUrl: result.uploadUrl,
      method: result.method || 'PUT',
      headers: result.headers || { 'Content-Type': mimeType }
    });
  } catch (err) {
    console.error('[API /api/upload/presign] Unexpected error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Internal server error while generating presigned URL.'
      },
      { status: 500 }
    );
  }
}
