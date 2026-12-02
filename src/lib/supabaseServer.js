import { createClient } from '@supabase/supabase-js';

let cachedServerClient = null;

const DEFAULT_SANDBOX_USER_ID = '00000000-0000-0000-0000-000000000001';

/**
 * Checks if Supabase credentials are configured.
 * @returns {boolean}
 */
export const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;
  return Boolean(url && key);
};

/**
 * Returns a server-side Supabase client using the service role key or anon key.
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export const getSupabaseServerClient = () => {
  if (cachedServerClient) {
    return cachedServerClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      'Supabase server client requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).'
    );
  }

  cachedServerClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  return cachedServerClient;
};

/**
 * Extracts and verifies the authenticated user from the incoming request.
 * Falls back to the stable sandbox user ID if user is in unauthenticated local development.
 *
 * @param {Request} request
 * @returns {Promise<{ userId: string, user: Object | null, isAuthenticated: boolean }>}
 */
export const resolveAuthenticatedUser = async (request) => {
  if (!isSupabaseConfigured()) {
    return {
      userId: DEFAULT_SANDBOX_USER_ID,
      user: null,
      isAuthenticated: false
    };
  }

  try {
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return {
        userId: DEFAULT_SANDBOX_USER_ID,
        user: null,
        isAuthenticated: false
      };
    }

    const client = getSupabaseServerClient();
    const { data, error } = await client.auth.getUser(token);

    if (error || !data?.user) {
      return {
        userId: DEFAULT_SANDBOX_USER_ID,
        user: null,
        isAuthenticated: false
      };
    }

    return {
      userId: data.user.id,
      user: data.user,
      isAuthenticated: true
    };
  } catch (err) {
    console.warn('[resolveAuthenticatedUser] Error extracting auth user:', err.message);
    return {
      userId: DEFAULT_SANDBOX_USER_ID,
      user: null,
      isAuthenticated: false
    };
  }
};

/**
 * Persists clip metadata to Supabase table `project_clips`.
 * Performs an upsert to guarantee idempotency and avoid duplicate records on retries.
 *
 * @param {{
 *   id: string,
 *   userId: string,
 *   projectId: string,
 *   clipName: string,
 *   storageKey: string,
 *   fileSize: number,
 *   duration: number,
 *   mimeType?: string,
 *   uploadStatus?: string
 * }} metadata
 * @returns {Promise<{ success: boolean, clip: Object }>}
 */
export const persistClipMetadata = async (metadata) => {
  const {
    id,
    userId,
    projectId,
    clipName,
    storageKey,
    fileSize,
    duration,
    mimeType = 'video/mp4',
    uploadStatus = 'uploaded'
  } = metadata;

  if (!id) throw new Error('Clip ID is required.');
  if (!projectId) throw new Error('Project ID is required.');
  if (!userId) throw new Error('User ID is required.');
  if (!storageKey) throw new Error('Storage key is required.');

  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase credentials are not configured in .env.local. Cannot persist clip metadata.'
    );
  }

  const client = getSupabaseServerClient();
  const now = new Date().toISOString();

  const record = {
    id,
    user_id: userId,
    project_id: projectId,
    clip_name: clipName || id,
    storage_key: storageKey,
    file_size: Number(fileSize) || 0,
    duration: Number(duration) || 0,
    mime_type: mimeType,
    upload_status: uploadStatus,
    uploaded_at: now,
    updated_at: now
  };

  const { data, error } = await client
    .from('project_clips')
    .upsert(record, { onConflict: 'project_id,id' })
    .select()
    .single();

  if (error) {
    if (
      error.message?.includes('Could not find the table') ||
      error.message?.includes('schema cache')
    ) {
      throw new Error(
        `Table 'public.project_clips' does not exist in your Supabase database yet. Please run the migration SQL file 'clipandpost_api/supabase/migrations/20261127000001_project_clips.sql' in your Supabase SQL Editor.`
      );
    }
    throw new Error(`Failed to persist clip metadata in Supabase: ${error.message}`);
  }

  return {
    success: true,
    clip: data || record
  };
};

/**
 * Fetches existing project clip metadata from Supabase.
 *
 * @param {string} projectId
 * @param {string} [userId]
 * @returns {Promise<Array<Object>>}
 */
export const fetchProjectClipsMetadata = async (projectId, userId = null) => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const client = getSupabaseServerClient();
    let query = client
      .from('project_clips')
      .select('*')
      .eq('project_id', projectId);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      console.warn('[fetchProjectClipsMetadata] Query error:', error.message);
      return [];
    }

    return data || [];
  } catch (err) {
    console.warn('[fetchProjectClipsMetadata] Unexpected error:', err.message);
    return [];
  }
};

/**
 * Deletes all clip metadata records from Supabase for a given project.
 *
 * @param {string} projectId
 * @param {string} [userId]
 * @returns {Promise<{ success: boolean, count?: number, error?: string }>}
 */
export const deleteProjectClipsMetadata = async (projectId, userId = null) => {
  if (!isSupabaseConfigured()) {
    return { success: true, count: 0 };
  }

  try {
    const client = getSupabaseServerClient();
    let query = client.from('project_clips').delete().eq('project_id', projectId);
    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { error, count } = await query;
    if (error) {
      console.warn('[deleteProjectClipsMetadata] Query error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, count };
  } catch (err) {
    console.warn('[deleteProjectClipsMetadata] Unexpected error:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Deletes a single clip metadata record from Supabase by clip ID.
 *
 * @param {string} clipId
 * @param {string} [userId]
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export const deleteClipMetadata = async (clipId, userId = null) => {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const client = getSupabaseServerClient();
    let query = client.from('project_clips').delete().eq('id', clipId);
    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { error } = await query;
    if (error) {
      console.warn('[deleteClipMetadata] Query error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.warn('[deleteClipMetadata] Unexpected error:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Persists or updates a schedule and its calculated entries in Supabase.
 *
 * @param {{
 *   id?: string,
 *   userId: string,
 *   projectId: string,
 *   startDate: string,
 *   startTime: string,
 *   intervalValue: number,
 *   intervalUnit: 'minutes' | 'hours',
 *   timezone?: string,
 *   caption?: string,
 *   thumbnailStorageKey?: string,
 *   thumbnailMetadata?: Object,
 *   status?: string
 * }} scheduleData
 * @param {Array<{
 *   id?: string,
 *   clipId: string,
 *   clipName?: string,
 *   scheduledAt: string,
 *   sequence: number,
 *   status?: string
 * }>} entriesData
 * @returns {Promise<{ success: boolean, schedule: Object, entries: Array<Object> }>}
 */
export const persistSchedule = async (scheduleData, entriesData = []) => {
  const {
    id,
    userId,
    projectId,
    startDate,
    startTime,
    intervalValue,
    intervalUnit,
    timezone = 'UTC',
    caption = '',
    thumbnailStorageKey = null,
    thumbnailMetadata = {},
    status = 'scheduled'
  } = scheduleData;

  if (!projectId) throw new Error('Project ID is required.');
  if (!userId) throw new Error('User ID is required.');
  if (!startDate || !startTime) throw new Error('Start date and time are required.');
  if (!intervalValue || intervalValue <= 0) throw new Error('Valid interval is required.');

  if (!isSupabaseConfigured()) {
    throw new Error('Supabase credentials are not configured. Cannot save schedule.');
  }

  const client = getSupabaseServerClient();
  const now = new Date().toISOString();
  const scheduleId = id || `sch_${projectId}_${Date.now()}`;

  const scheduleRecord = {
    id: scheduleId,
    user_id: userId,
    project_id: projectId,
    start_date: startDate,
    start_time: startTime,
    interval_value: Number(intervalValue),
    interval_unit: intervalUnit,
    timezone,
    caption: caption || '',
    thumbnail_storage_key: thumbnailStorageKey || null,
    thumbnail_metadata: thumbnailMetadata || {},
    status,
    updated_at: now
  };

  // 1. Upsert schedule on project_id unique constraint
  const { data: savedSchedule, error: schedErr } = await client
    .from('schedules')
    .upsert(scheduleRecord, { onConflict: 'project_id' })
    .select()
    .single();

  if (schedErr) {
    if (schedErr.message?.includes('Could not find the table') || schedErr.message?.includes('schema cache')) {
      throw new Error(
        `Table 'public.schedules' does not exist in Supabase yet. Please run migration 'clipandpost_api/supabase/migrations/20261129000002_schedules.sql' in your Supabase SQL Editor.`
      );
    }
    throw new Error(`Failed to save schedule in Supabase: ${schedErr.message}`);
  }

  const activeScheduleId = savedSchedule?.id || scheduleId;

  // 2. Clear old entries for this schedule to avoid duplicates
  await client.from('schedule_entries').delete().eq('schedule_id', activeScheduleId);

  // 3. Insert calculated entries
  let savedEntries = [];
  if (entriesData && entriesData.length > 0) {
    const recordsToInsert = entriesData.map((e, idx) => ({
      id: e.id || `se_${activeScheduleId}_${idx + 1}_${Date.now()}`,
      schedule_id: activeScheduleId,
      clip_id: e.clipId,
      clip_name: e.clipName || `Clip ${idx + 1}`,
      scheduled_at: e.scheduledAt,
      sequence: typeof e.sequence === 'number' ? e.sequence : idx + 1,
      status: e.status || 'scheduled',
      created_at: now,
      updated_at: now
    }));

    const { data: inserted, error: entriesErr } = await client
      .from('schedule_entries')
      .insert(recordsToInsert)
      .select();

    if (entriesErr) {
      console.warn('[persistSchedule] Error saving entries:', entriesErr.message);
    } else {
      savedEntries = inserted || [];
    }
  }

  return {
    success: true,
    schedule: savedSchedule,
    entries: savedEntries
  };
};

/**
 * Fetches the active schedule and its ordered entries for a given project.
 *
 * @param {string} projectId
 * @param {string} [userId]
 * @returns {Promise<{ schedule: Object | null, entries: Array<Object> }>}
 */
export const fetchScheduleByProjectId = async (projectId, userId = null) => {
  if (!isSupabaseConfigured() || !projectId) {
    return { schedule: null, entries: [] };
  }

  try {
    const client = getSupabaseServerClient();
    let query = client.from('schedules').select('*').eq('project_id', projectId);
    if (userId) query = query.eq('user_id', userId);

    const { data: schedule, error } = await query.maybeSingle();
    if (error || !schedule) return { schedule: null, entries: [] };

    const { data: entries, error: entriesErr } = await client
      .from('schedule_entries')
      .select('*')
      .eq('schedule_id', schedule.id)
      .order('sequence', { ascending: true });

    return {
      schedule,
      entries: entriesErr ? [] : (entries || [])
    };
  } catch (err) {
    console.warn('[fetchScheduleByProjectId] Error:', err.message);
    return { schedule: null, entries: [] };
  }
};

/**
 * Deletes a schedule and all associated entries for a project.
 *
 * @param {string} projectId
 * @param {string} [userId]
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export const deleteScheduleByProjectId = async (projectId, userId = null) => {
  if (!isSupabaseConfigured() || !projectId) return { success: true };

  try {
    const client = getSupabaseServerClient();
    let query = client.from('schedules').delete().eq('project_id', projectId);
    if (userId) query = query.eq('user_id', userId);

    const { error } = await query;
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

/**
 * Fetches all saved schedules with their summary data for Dashboard integration.
 *
 * @param {string} [userId]
 * @returns {Promise<Array<Object>>}
 */
export const fetchAllSchedules = async (userId = null) => {
  if (!isSupabaseConfigured()) return [];

  try {
    const client = getSupabaseServerClient();
    let query = client
      .from('schedules')
      .select('*, schedule_entries(id, clip_id, clip_name, scheduled_at, sequence, status)')
      .order('created_at', { ascending: false });

    if (userId) query = query.eq('user_id', userId);

    const { data, error } = await query;
    if (error) {
      console.warn('[fetchAllSchedules] Query error:', error.message);
      return [];
    }

    return (data || []).map((s) => {
      const entries = (s.schedule_entries || []).sort((a, b) => a.sequence - b.sequence);
      const firstEntry = entries[0];
      const now = new Date();
      const nextPlanned = entries.find((e) => new Date(e.scheduled_at) > now) || firstEntry;

      return {
        id: s.id,
        projectId: s.project_id,
        status: s.status,
        clipCount: entries.length,
        intervalValue: s.interval_value,
        intervalUnit: s.interval_unit,
        firstScheduledAt: firstEntry ? firstEntry.scheduled_at : null,
        nextPlannedAt: nextPlanned ? nextPlanned.scheduled_at : null,
        thumbnailStorageKey: s.thumbnail_storage_key,
        caption: s.caption,
        createdAt: s.created_at,
        updatedAt: s.updated_at
      };
    });
  } catch (err) {
    console.warn('[fetchAllSchedules] Unexpected error:', err.message);
    return [];
  }
};

/**
 * Retrieves the active connected Instagram account for a user from Supabase.
 * Strips the sensitive access token before returning.
 *
 * @param {string} [userId]
 * @returns {Promise<Object | null>}
 */
export const getConnectedInstagramAccount = async (userId = DEFAULT_SANDBOX_USER_ID) => {
  if (!isSupabaseConfigured()) return null;

  try {
    const client = getSupabaseServerClient();
    const { data, error } = await client
      .from('instagram_accounts')
      .select('id, user_id, platform, instagram_user_id, username, account_name, profile_picture_url, status, token_expires_at, created_at, updated_at')
      .eq('user_id', userId)
      .eq('status', 'connected')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.warn('[getConnectedInstagramAccount] Query notice:', error.message);
      return null;
    }

    return data;
  } catch (err) {
    console.warn('[getConnectedInstagramAccount] Unexpected error:', err.message);
    return null;
  }
};

/**
 * Saves or updates a connected Instagram account in Supabase.
 *
 * @param {Object} params
 * @returns {Promise<{ success: boolean, account?: Object, error?: string }>}
 */
export const saveConnectedInstagramAccount = async ({
  userId = DEFAULT_SANDBOX_USER_ID,
  instagramUserId,
  username,
  accountName = '',
  profilePictureUrl = '',
  accessToken,
  tokenExpiresAt = null
}) => {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const client = getSupabaseServerClient();
    const payload = {
      user_id: userId,
      platform: 'instagram',
      instagram_user_id: String(instagramUserId),
      username: String(username),
      account_name: accountName || username,
      profile_picture_url: profilePictureUrl || '',
      access_token: accessToken,
      token_expires_at: tokenExpiresAt,
      status: 'connected',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await client
      .from('instagram_accounts')
      .upsert(payload, {
        onConflict: 'user_id,instagram_user_id'
      })
      .select('id, user_id, platform, instagram_user_id, username, account_name, profile_picture_url, status, token_expires_at, created_at, updated_at')
      .single();

    if (error) {
      console.error('[saveConnectedInstagramAccount] Supabase upsert error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, account: data };
  } catch (err) {
    console.error('[saveConnectedInstagramAccount] Unexpected error:', err);
    return { success: false, error: err.message };
  }
};

/**
 * Disconnects an Instagram account in Supabase by setting status to disconnected
 * and clearing the access token.
 *
 * @param {string} [userId]
 * @param {string} [instagramUserId]
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export const disconnectInstagramAccount = async (userId = DEFAULT_SANDBOX_USER_ID, instagramUserId = null) => {
  if (!isSupabaseConfigured()) return { success: true };

  try {
    const client = getSupabaseServerClient();
    let query = client
      .from('instagram_accounts')
      .update({
        status: 'disconnected',
        access_token: '',
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (instagramUserId) {
      query = query.eq('instagram_user_id', instagramUserId);
    }

    const { error } = await query;
    if (error) {
      console.error('[disconnectInstagramAccount] Update error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('[disconnectInstagramAccount] Unexpected error:', err);
    return { success: false, error: err.message };
  }
};

