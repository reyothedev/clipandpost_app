import { apiFetch } from "@/lib/apiClient";
/**
 * ClipAndPost — Clips IndexedDB Store
 * Handles generated video clips, start/end timestamps, blob storage, and thumbnails.
 */

import {
  STORES,
  INDEXES,
  generateId,
  runTransaction,
  promisifyRequest,
} from "./db.js";
import { checkStorageAvailability } from "./quota.js";

const DEFAULT_CLIP_NAME_REGEX = /^Clip\s+(\d+)$/i;

/**
 * Checks whether a clip name follows the auto-generated default pattern ("Clip 01", "Clip 2", etc.).
 *
 * @param {string} name
 * @returns {boolean}
 */
export const isDefaultClipName = (name) => {
  return typeof name === "string" && DEFAULT_CLIP_NAME_REGEX.test(name.trim());
};

/**
 * Formats a sequential default clip name ("Clip 01", "Clip 02", ...).
 *
 * @param {number} clipNumber
 * @param {number} totalClips
 * @returns {string}
 */
export const formatDefaultClipName = (clipNumber, totalClips = 1) => {
  const padWidth = Math.max(2, String(Math.max(1, totalClips)).length);
  return `Clip ${String(clipNumber).padStart(padWidth, "0")}`;
};

/**
 * Sorts project clips consistently while preserving sequential order.
 *
 * @param {Array<Object>} clips
 * @returns {Array<Object>}
 */
const sortProjectClips = (clips = []) => {
  return [...clips].sort((a, b) => {
    const aHasNum =
      typeof a.clipNumber === "number" && Number.isFinite(a.clipNumber);
    const bHasNum =
      typeof b.clipNumber === "number" && Number.isFinite(b.clipNumber);
    if (aHasNum && bHasNum && a.clipNumber !== b.clipNumber) {
      return a.clipNumber - b.clipNumber;
    }
    if (a.startTime !== b.startTime) {
      return a.startTime - b.startTime;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
};

/**
 * Saves a generated video clip to IndexedDB.
 * Verifies storage quota before persisting and stores Blobs directly without Base64 encoding.
 *
 * @param {{
 *   id?: string,
 *   projectId: string,
 *   sourceVideoId: string,
 *   name?: string,
 *   startTime: number,
 *   endTime: number,
 *   duration?: number,
 *   blob: Blob,
 *   size?: number,
 *   mimeType?: string,
 *   thumbnail?: Blob | null,
 *   status?: string
 * }} clipData
 * @returns {Promise<{
 *   id: string,
 *   projectId: string,
 *   sourceVideoId: string,
 *   name: string,
 *   startTime: number,
 *   endTime: number,
 *   duration: number,
 *   blob: Blob,
 *   size: number,
 *   mimeType: string,
 *   thumbnail: Blob | null,
 *   status: string,
 *   createdAt: string,
 *   updatedAt: string
 * }>}
 */
export const saveClip = async (clipData) => {
  if (!clipData || typeof clipData !== "object") {
    throw new Error("Clip data object is required.");
  }

  const { projectId, sourceVideoId, blob } = clipData;

  if (!projectId) throw new Error("Project ID is required to save a clip.");
  if (!sourceVideoId)
    throw new Error("Source Video ID is required to save a clip.");
  if (!blob || typeof blob.size !== "number") {
    throw new Error("A valid video Blob is required for the clip.");
  }

  // Check required storage space (video blob + optional thumbnail)
  const totalBytes = blob.size + (clipData.thumbnail?.size || 0);
  const availability = await checkStorageAvailability(totalBytes);
  if (!availability.available) {
    throw new Error(
      availability.message ||
        "Insufficient browser storage space to store this clip.",
    );
  }

  const now = new Date().toISOString();
  const startTime = Number(clipData.startTime) || 0;
  const endTime = Number(clipData.endTime) || 0;
  const duration =
    typeof clipData.duration === "number"
      ? clipData.duration
      : Math.max(0, endTime - startTime);

  const rawName =
    clipData.name?.trim() ||
    `Clip_${Math.round(startTime)}s-${Math.round(endTime)}s`;
  const defaultMatch = rawName.match(DEFAULT_CLIP_NAME_REGEX);
  const parsedClipNumber = defaultMatch ? parseInt(defaultMatch[1], 10) : null;

  const clipRecord = {
    id: clipData.id || generateId(),
    projectId,
    sourceVideoId,
    name: rawName,
    clipNumber:
      typeof clipData.clipNumber === "number" &&
      Number.isFinite(clipData.clipNumber)
        ? clipData.clipNumber
        : parsedClipNumber,
    isCustomName:
      typeof clipData.isCustomName === "boolean"
        ? clipData.isCustomName
        : !Boolean(defaultMatch),
    startTime,
    endTime,
    duration,
    blob, // Stored directly as native Blob
    size: blob.size,
    mimeType: clipData.mimeType || blob.type || "video/mp4",
    thumbnail: clipData.thumbnail instanceof Blob ? clipData.thumbnail : null,
    status: clipData.status || "ready",
    metadata:
      clipData.metadata && typeof clipData.metadata === "object"
        ? clipData.metadata
        : null,
    createdAt: clipData.createdAt || now,
    updatedAt: now,
  };

  return runTransaction(
    [STORES.CLIPS, STORES.PROJECTS],
    "readwrite",
    async (_tx, stores) => {
      // 1. Verify project exists
      const projectStore = stores[STORES.PROJECTS];
      const project = await promisifyRequest(projectStore.get(projectId));
      if (!project) {
        throw new Error(`Project with ID '${projectId}' does not exist.`);
      }

      // 2. Add or update clip in store
      await promisifyRequest(stores[STORES.CLIPS].put(clipRecord));

      // 3. Update project updatedAt timestamp
      await promisifyRequest(
        projectStore.put({
          ...project,
          updatedAt: now,
        }),
      );

      return clipRecord;
    },
  );
};

/**
 * Retrieves a clip by its unique ID.
 *
 * @param {string} id
 * @returns {Promise<Object | null>}
 */
export const getClip = async (id) => {
  if (!id) return null;

  return runTransaction(STORES.CLIPS, "readonly", async (_tx, stores) => {
    const clip = await promisifyRequest(stores[STORES.CLIPS].get(id));
    return clip || null;
  });
};

/**
 * Retrieves all clips belonging to a specific project.
 *
 * @param {string} projectId
 * @returns {Promise<Array<Object>>}
 */
export const getClipsByProject = async (projectId) => {
  if (!projectId) return [];

  return runTransaction(STORES.CLIPS, "readonly", async (_tx, stores) => {
    const index = stores[STORES.CLIPS].index(INDEXES.CLIPS_BY_PROJECT);
    const clips = await promisifyRequest(index.getAll(projectId));
    return sortProjectClips(clips || []);
  });
};

/**
 * Counts the number of clips belonging to a project.
 *
 * @param {string} projectId
 * @returns {Promise<number>}
 */
export const getClipsCountByProject = async (projectId) => {
  if (!projectId) return 0;

  return runTransaction(STORES.CLIPS, "readonly", async (_tx, stores) => {
    const index = stores[STORES.CLIPS].index(INDEXES.CLIPS_BY_PROJECT);
    if (typeof index.count === "function") {
      return promisifyRequest(index.count(projectId));
    }
    const clips = await promisifyRequest(index.getAll(projectId));
    return clips ? clips.length : 0;
  });
};

/**
 * Retrieves all clips generated from a specific source video.
 *
 * @param {string} sourceVideoId
 * @returns {Promise<Array<Object>>}
 */
export const getClipsBySourceVideo = async (sourceVideoId) => {
  if (!sourceVideoId) return [];

  return runTransaction(STORES.CLIPS, "readonly", async (_tx, stores) => {
    const index = stores[STORES.CLIPS].index(INDEXES.CLIPS_BY_SOURCE_VIDEO);
    const clips = await promisifyRequest(index.getAll(sourceVideoId));
    return sortProjectClips(clips || []);
  });
};

/**
 * Updates an existing clip record's properties (e.g. name, status, thumbnail).
 *
 * @param {string} id
 * @param {Record<string, any>} updates
 * @returns {Promise<Object>}
 */
export const updateClip = async (id, updates = {}) => {
  if (!id) throw new Error("Clip ID is required for update.");

  return runTransaction(STORES.CLIPS, "readwrite", async (_tx, stores) => {
    const store = stores[STORES.CLIPS];
    const existing = await promisifyRequest(store.get(id));

    if (!existing) {
      throw new Error(`Clip with ID '${id}' not found.`);
    }

    const updated = {
      ...existing,
      ...updates,
      id: existing.id, // Immutable ID
      projectId: existing.projectId, // Immutable Project ID
      sourceVideoId: existing.sourceVideoId, // Immutable SourceVideo ID
      createdAt: existing.createdAt, // Immutable createdAt
      updatedAt: new Date().toISOString(),
    };

    if (typeof updates.name === "string") {
      updated.name = updates.name.trim() || existing.name;
      updated.isCustomName =
        typeof updates.isCustomName === "boolean" ? updates.isCustomName : true;
    }

    // If a new blob is passed, update size accordingly
    if (updates.blob instanceof Blob) {
      updated.size = updates.blob.size;
      updated.mimeType = updates.blob.type || updated.mimeType;
    }

    await promisifyRequest(store.put(updated));
    return updated;
  });
};

/**
 * Deletes a clip by its unique ID and sequentially renumbers all remaining
 * clips in the same project without regenerating video data.
 * Default clip names ("Clip 03" -> "Clip 02") are updated while manually
 * customized names are preserved alongside refreshed sequential clip numbers.
 *
 * @param {string} id
 * @returns {Promise<{ success: boolean, deletedId: string, remainingClips: Array<Object> }>}
 */
export const deleteClip = async (id) => {
  if (!id) throw new Error("Clip ID is required for deletion.");

  let targetStorageKey = null;
  let targetProjectId = null;

  const result = await runTransaction(
    [STORES.CLIPS, STORES.PROJECTS],
    "readwrite",
    async (_tx, stores) => {
      const clipStore = stores[STORES.CLIPS];
      const projectStore = stores[STORES.PROJECTS];

      const targetClip = await promisifyRequest(clipStore.get(id));
      if (targetClip) {
        targetStorageKey = targetClip.storageKey || null;
        targetProjectId = targetClip.projectId || null;
      }
      await promisifyRequest(clipStore.delete(id));

      if (!targetClip) {
        return {
          success: true,
          deletedId: id,
          remainingClips: [],
        };
      }

      const now = new Date().toISOString();
      const index = clipStore.index(INDEXES.CLIPS_BY_PROJECT);
      const allProjectClips =
        (await promisifyRequest(index.getAll(targetClip.projectId))) || [];

      const sortedRemaining = sortProjectClips(
        allProjectClips.filter((clip) => clip.id !== id),
      );

      const totalRemaining = sortedRemaining.length;
      const renumberedClips = [];

      for (let i = 0; i < totalRemaining; i += 1) {
        const clip = sortedRemaining[i];
        const nextNumber = i + 1;
        const shouldUpdateDefaultName =
          clip.isCustomName !== true && isDefaultClipName(clip.name);
        const nextName = shouldUpdateDefaultName
          ? formatDefaultClipName(nextNumber, totalRemaining)
          : clip.name;

        if (clip.clipNumber !== nextNumber || clip.name !== nextName) {
          const updatedClip = {
            ...clip,
            clipNumber: nextNumber,
            name: nextName,
            updatedAt: now,
          };

          await promisifyRequest(clipStore.put(updatedClip));
          renumberedClips.push(updatedClip);
        } else {
          renumberedClips.push(clip);
        }
      }

      const project = await promisifyRequest(
        projectStore.get(targetClip.projectId),
      );
      if (project) {
        await promisifyRequest(
          projectStore.put({
            ...project,
            updatedAt: now,
          }),
        );
      }

      return {
        success: true,
        deletedId: id,
        remainingClips: renumberedClips,
      };
    },
  );

  // Trigger remote cleanup for Cloudflare R2 file and Supabase metadata
  if (typeof window !== "undefined" && (targetStorageKey || id)) {
    try {
      apiFetch("/api/upload/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: id,
          projectId: targetProjectId,
          storageKey: targetStorageKey,
        }),
      }).catch((err) =>
        console.warn("[deleteClip] Remote cleanup notice:", err.message),
      );
    } catch {
      // ignore
    }
  }

  return result;
};

/**
 * Deletes all clips belonging to a project (used when user explicitly chooses to replace existing clips).
 *
 * @param {string} projectId
 * @returns {Promise<{ success: boolean, deletedCount: number }>}
 */
export const deleteClipsByProject = async (projectId) => {
  if (!projectId) throw new Error("Project ID is required to delete clips.");

  return runTransaction(STORES.CLIPS, "readwrite", async (_tx, stores) => {
    const clipStore = stores[STORES.CLIPS];
    const index = clipStore.index(INDEXES.CLIPS_BY_PROJECT);
    const clips = (await promisifyRequest(index.getAll(projectId))) || [];

    for (const clip of clips) {
      await promisifyRequest(clipStore.delete(clip.id));
    }

    return {
      success: true,
      deletedCount: clips.length,
    };
  });
};
