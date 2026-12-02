import { NextResponse } from 'next/server';
import { deleteR2Object, deleteProjectR2Files } from '@/lib/r2';
import {
  resolveAuthenticatedUser,
  deleteProjectClipsMetadata,
  deleteClipMetadata,
  deleteScheduleByProjectId
} from '@/lib/supabaseServer';

export async function POST(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const body = await request.json().catch(() => ({}));
    const { projectId, clipId, storageKey, storageKeys = [] } = body || {};

    if (!projectId && !clipId && !storageKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Either projectId, clipId, or storageKey must be provided for deletion.'
        },
        { status: 400 }
      );
    }

    let deletedR2Count = 0;
    let deletedSupabaseCount = 0;

    // 1. Project-level cleanup: delete all project files from R2 and metadata from Supabase
    if (projectId) {
      const r2Res = await deleteProjectR2Files(userId, projectId, storageKeys);
      deletedR2Count = r2Res.deletedCount || 0;

      const supaRes = await deleteProjectClipsMetadata(projectId, userId);
      deletedSupabaseCount = supaRes.count || 0;

      // Delete schedule and cascade its entries in Supabase
      await deleteScheduleByProjectId(projectId, userId);
    } else if (clipId || storageKey) {
      // 2. Single clip cleanup: delete the object from R2 and row from Supabase
      if (storageKey) {
        await deleteR2Object(storageKey);
        deletedR2Count = 1;
      }

      if (clipId) {
        await deleteClipMetadata(clipId, userId);
        deletedSupabaseCount = 1;
      }
    }

    return NextResponse.json({
      success: true,
      deletedR2Count,
      deletedSupabaseCount
    });
  } catch (err) {
    console.error('[API /api/upload/delete] Error deleting remote artifacts:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to delete remote artifacts.'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  return POST(request);
}
