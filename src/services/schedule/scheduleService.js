/**
 * ClipAndPost — Block 6: Schedule Client Service
 * Frontend service coordinating schedule operations with API endpoints and R2 direct upload.
 */

import { directUploadBlobToR2 } from '../upload/uploadManager.js';
import { updateProject } from '../storage/index.js';
import { apiFetch } from '@/lib/apiClient';

/**
 * Uploads a shared thumbnail image directly to Cloudflare R2 via presigned URL.
 *
 * @param {{
 *   projectId: string,
 *   file: File | Blob,
 *   onProgress?: (loaded: number, total: number) => void
 * }} params
 * @returns {Promise<{ storageKey: string, metadata: Object }>}
 */
export const uploadSharedThumbnail = async ({ projectId, file, onProgress }) => {
  if (!projectId || !file) {
    throw new Error('Project ID and image file are required for thumbnail upload.');
  }

  const mimeType = file.type || 'image/jpeg';

  // 1. Request presigned URL from backend
  const presignRes = await apiFetch('/api/upload/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'thumbnail',
      projectId,
      mimeType,
      fileSize: file.size
    })
  });

  const presignData = await presignRes.json();
  if (!presignRes.ok || !presignData.success || !presignData.uploadUrl) {
    throw new Error(
      presignData.error || 'Failed to generate presigned upload URL for thumbnail.'
    );
  }

  // 2. Direct upload to Cloudflare R2
  await directUploadBlobToR2(presignData.uploadUrl, file, mimeType, onProgress);

  return {
    storageKey: presignData.storageKey,
    metadata: {
      name: file.name || 'cover_image.jpg',
      size: file.size,
      mimeType
    }
  };
};

/**
 * Returns public Cloudflare R2 URL for a given storage key.
 * @param {string} storageKey
 * @returns {string|null}
 */
export const getR2PublicUrl = (storageKey) => {
  if (!storageKey) return null;
  const baseUrl =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    'https://pub-8b315ef3f1df45c59435035c3f2cd82a.r2.dev';
  const cleanKey = String(storageKey).replace(/^\/+/, '');
  return `${baseUrl.replace(/\/+$/, '')}/${cleanKey}`;
};

/**
 * Fetches the active schedule and entries for a given project from the API.
 *
 * @param {string} projectId
 * @returns {Promise<{ schedule: Object | null, entries: Array<Object> }>}
 */
export const getProjectSchedule = async (projectId) => {
  if (!projectId) return { schedule: null, entries: [] };

  try {
    const res = await apiFetch(`/api/schedule?projectId=${encodeURIComponent(projectId)}`);
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { schedule: null, entries: [] };
    }
    return {
      schedule: data.schedule || null,
      entries: data.entries || []
    };
  } catch (err) {
    console.warn('[getProjectSchedule] Failed to fetch schedule:', err.message);
    return { schedule: null, entries: [] };
  }
};

/**
 * Saves or updates a schedule and its calculated entries.
 * Also synchronizes the project record in IndexedDB.
 *
 * @param {{
 *   schedule: Object,
 *   entries: Array<Object>
 * }} payload
 * @returns {Promise<{ success: boolean, schedule: Object, entries: Array<Object> }>}
 */
export const saveProjectSchedule = async ({ schedule, entries }) => {
  const res = await apiFetch('/api/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ schedule, entries })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to save schedule.');
  }

  // Sync project in IndexedDB if available
  try {
    await updateProject(schedule.projectId, {
      scheduleId: data.schedule.id,
      scheduleStatus: data.schedule.status || 'scheduled',
      scheduledAt: data.schedule.start_date
    });
  } catch (idbErr) {
    console.warn('[saveProjectSchedule] Could not sync to local IndexedDB:', idbErr.message);
  }

  return data;
};

/**
 * Deletes a project's schedule.
 *
 * @param {string} projectId
 * @returns {Promise<{ success: boolean }>}
 */
export const deleteProjectSchedule = async (projectId) => {
  const res = await apiFetch(`/api/schedule?projectId=${encodeURIComponent(projectId)}`, {
    method: 'DELETE'
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete schedule.');
  }

  try {
    await updateProject(projectId, {
      scheduleId: null,
      scheduleStatus: null
    });
  } catch {
    // Ignore IDB sync errors
  }

  return data;
};

/**
 * Fetches all saved schedules for Dashboard integration.
 *
 * @returns {Promise<Array<Object>>}
 */
export const getAllSchedules = async () => {
  try {
    const res = await apiFetch('/api/schedules');
    const data = await res.json();
    if (!res.ok || !data.success) return [];
    return data.schedules || [];
  } catch (err) {
    console.warn('[getAllSchedules] Error fetching all schedules:', err.message);
    return [];
  }
};

/**
 * Triggers immediate publishing of a single scheduled entry.
 *
 * @param {string} entryId
 * @returns {Promise<{ success: boolean, status?: string, mediaId?: string, permalink?: string }>}
 */
export const publishEntryNow = async (entryId) => {
  const res = await apiFetch('/api/publish/now', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entryId })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Immediate publishing failed.');
  }
  return data;
};

/**
 * Performs schedule/entry management actions: pause, resume, cancel_entry, retry_entry.
 *
 * @param {{ action: 'pause'|'resume'|'cancel_entry'|'retry_entry', projectId?: string, entryId?: string }} params
 * @returns {Promise<Object>}
 */
export const manageScheduleAction = async ({ action, projectId, entryId }) => {
  const res = await apiFetch('/api/schedule/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, projectId, entryId })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Action "${action}" failed.`);
  }
  return data;
};
