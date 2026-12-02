/**
 * ClipAndPost — Source Videos IndexedDB Store
 * Handles storage of raw local video files/blobs without Base64 encoding.
 */

import {
  STORES,
  INDEXES,
  generateId,
  runTransaction,
  promisifyRequest
} from './db.js';
import { checkStorageAvailability } from './quota.js';

/**
 * Saves a local source video (File or Blob) to IndexedDB.
 * Verifies storage quota before persisting and stores the Blob directly without Base64 encoding.
 *
 * @param {string} projectId - Associated Project ID
 * @param {File | Blob} file - Direct File or Blob instance
 * @param {{ name?: string, mimeType?: string, duration?: number }} [metadata]
 * @returns {Promise<{
 *   id: string,
 *   projectId: string,
 *   name: string,
 *   file: File | Blob,
 *   size: number,
 *   mimeType: string,
 *   duration: number | null,
 *   createdAt: string
 * }>}
 */
export const saveSourceVideo = async (projectId, file, metadata = {}) => {
  if (!projectId) {
    throw new Error('Project ID is required to save a source video.');
  }

  if (!file || typeof file.size !== 'number') {
    throw new Error('A valid File or Blob object is required.');
  }

  // Pre-flight storage quota check
  const availability = await checkStorageAvailability(file.size);
  if (!availability.available) {
    throw new Error(
      availability.message || 'Insufficient browser storage space to store this video.'
    );
  }

  const now = new Date().toISOString();
  const fileName =
    file.name ||
    metadata.name ||
    `video_${Date.now()}.${file.type?.includes('quicktime') ? 'mov' : 'mp4'}`;

  const videoRecord = {
    id: generateId(),
    projectId,
    name: fileName,
    file, // Stored directly as native Blob/File
    size: file.size,
    mimeType: file.type || metadata.mimeType || 'video/mp4',
    duration: typeof metadata.duration === 'number' ? metadata.duration : null,
    width: typeof metadata.width === 'number' ? metadata.width : null,
    height: typeof metadata.height === 'number' ? metadata.height : null,
    resolution: metadata.resolution || null,
    thumbnail: metadata.thumbnail instanceof Blob ? metadata.thumbnail : null,
    createdAt: now
  };

  return runTransaction(
    [STORES.SOURCE_VIDEOS, STORES.PROJECTS],
    'readwrite',
    async (_tx, stores) => {
      // 1. Verify project exists
      const projectStore = stores[STORES.PROJECTS];
      const project = await promisifyRequest(projectStore.get(projectId));
      if (!project) {
        throw new Error(`Project with ID '${projectId}' does not exist.`);
      }

      // 2. Save source video record
      await promisifyRequest(stores[STORES.SOURCE_VIDEOS].add(videoRecord));

      // 3. Touch project's updatedAt timestamp and set status
      await promisifyRequest(
        projectStore.put({
          ...project,
          status: 'source_video_uploaded',
          updatedAt: now
        })
      );

      return videoRecord;
    }
  );
};

/**
 * Retrieves a source video record by its unique ID.
 *
 * @param {string} id
 * @returns {Promise<{
 *   id: string,
 *   projectId: string,
 *   name: string,
 *   file: Blob | File,
 *   size: number,
 *   mimeType: string,
 *   duration: number | null,
 *   width?: number | null,
 *   height?: number | null,
 *   resolution?: string | null,
 *   thumbnail?: Blob | null,
 *   createdAt: string
 * } | null>}
 */
export const getSourceVideo = async (id) => {
  if (!id) return null;

  return runTransaction(STORES.SOURCE_VIDEOS, 'readonly', async (_tx, stores) => {
    const video = await promisifyRequest(stores[STORES.SOURCE_VIDEOS].get(id));
    return video || null;
  });
};

/**
 * Retrieves all source videos belonging to a specific project.
 *
 * @param {string} projectId
 * @returns {Promise<Array<{
 *   id: string,
 *   projectId: string,
 *   name: string,
 *   file: Blob | File,
 *   size: number,
 *   mimeType: string,
 *   duration: number | null,
 *   width?: number | null,
 *   height?: number | null,
 *   resolution?: string | null,
 *   thumbnail?: Blob | null,
 *   createdAt: string
 * }>>}
 */
export const getSourceVideosByProject = async (projectId) => {
  if (!projectId) return [];

  return runTransaction(STORES.SOURCE_VIDEOS, 'readonly', async (_tx, stores) => {
    const index = stores[STORES.SOURCE_VIDEOS].index(
      INDEXES.SOURCE_VIDEOS_BY_PROJECT
    );
    const videos = await promisifyRequest(index.getAll(projectId));
    return (videos || []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  });
};

/**
 * Deletes a source video and all associated clips created from it.
 *
 * @param {string} id
 * @returns {Promise<{ success: boolean, deletedId: string }>}
 */
export const deleteSourceVideo = async (id) => {
  if (!id) throw new Error('Source Video ID is required for deletion.');

  return runTransaction(
    [STORES.SOURCE_VIDEOS, STORES.CLIPS, STORES.PROJECTS],
    'readwrite',
    async (_tx, stores) => {
      const videoStore = stores[STORES.SOURCE_VIDEOS];
      const clipStore = stores[STORES.CLIPS];
      const projectStore = stores[STORES.PROJECTS];

      // Retrieve video first to get projectId
      const video = await promisifyRequest(videoStore.get(id));
      const projectId = video?.projectId;

      // 1. Delete associated clips created from this source video
      const clipIndex = clipStore.index(INDEXES.CLIPS_BY_SOURCE_VIDEO);
      const clips = await promisifyRequest(clipIndex.getAll(id));
      for (const clip of clips || []) {
        await promisifyRequest(clipStore.delete(clip.id));
      }

      // 2. Delete source video record
      await promisifyRequest(videoStore.delete(id));

      // 3. If project exists, check if any videos remain and update status
      if (projectId) {
        const project = await promisifyRequest(projectStore.get(projectId));
        if (project) {
          const videoIndex = videoStore.index(INDEXES.SOURCE_VIDEOS_BY_PROJECT);
          const remainingVideos = await promisifyRequest(videoIndex.getAll(projectId));
          if (!remainingVideos || remainingVideos.length === 0) {
            await promisifyRequest(
              projectStore.put({
                ...project,
                status: 'draft',
                updatedAt: new Date().toISOString()
              })
            );
          }
        }
      }

      return {
        success: true,
        deletedId: id
      };
    }
  );
};
