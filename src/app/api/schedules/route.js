import { NextResponse } from 'next/server';
import {
  resolveAuthenticatedUser,
  fetchAllSchedules
} from '@/lib/supabaseServer';

export async function GET(request) {
  try {
    const { userId } = await resolveAuthenticatedUser(request);
    const schedules = await fetchAllSchedules(userId);
    return NextResponse.json({
      success: true,
      schedules: schedules || []
    });
  } catch (err) {
    console.error('[API /api/schedules GET] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch schedules.' },
      { status: 500 }
    );
  }
}
