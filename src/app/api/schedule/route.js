import { NextResponse } from 'next/server';
import {
  resolveAuthenticatedUser,
  persistSchedule,
  fetchScheduleByProjectId,
  deleteScheduleByProjectId
} from '@/lib/supabaseServer';

export async function GET(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'projectId parameter is required.' },
        { status: 400 }
      );
    }

    const data = await fetchScheduleByProjectId(projectId, userId);
    return NextResponse.json({
      success: true,
      schedule: data.schedule,
      entries: data.entries
    });
  } catch (err) {
    console.error('[API /api/schedule GET] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch schedule.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const body = await request.json();
    const { schedule, entries } = body || {};

    if (!schedule || !schedule.projectId) {
      return NextResponse.json(
        { success: false, error: 'Missing schedule data or projectId.' },
        { status: 400 }
      );
    }

    const result = await persistSchedule(
      {
        ...schedule,
        userId
      },
      entries || []
    );

    return NextResponse.json({
      success: true,
      schedule: result.schedule,
      entries: result.entries
    });
  } catch (err) {
    console.error('[API /api/schedule POST] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to save schedule.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'projectId parameter is required.' },
        { status: 400 }
      );
    }

    const result = await deleteScheduleByProjectId(projectId, userId);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API /api/schedule DELETE] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to delete schedule.' },
      { status: 500 }
    );
  }
}
