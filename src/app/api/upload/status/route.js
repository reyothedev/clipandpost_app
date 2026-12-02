import { NextResponse } from 'next/server';
import { isR2Configured, verifyR2Bucket } from '@/lib/r2';
import {
  isSupabaseConfigured,
  resolveAuthenticatedUser,
  fetchProjectClipsMetadata
} from '@/lib/supabaseServer';

export async function GET(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    let uploadedClips = [];
    if (projectId) {
      uploadedClips = await fetchProjectClipsMetadata(projectId, userId);
    }

    const bucketVerification = await verifyR2Bucket();

    return NextResponse.json({
      success: true,
      isR2Configured: bucketVerification.isConfigured,
      isR2Ready: bucketVerification.bucketExists,
      r2Bucket: {
        name: bucketVerification.bucketName,
        exists: bucketVerification.bucketExists,
        availableBuckets: bucketVerification.availableBuckets || [],
        error: bucketVerification.error
      },
      isSupabaseConfigured: isSupabaseConfigured(),
      uploadedClips
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to check upload status.'
      },
      { status: 500 }
    );
  }
}
