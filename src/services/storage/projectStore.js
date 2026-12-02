/**
 * ClipAndPost — Projects IndexedDB Store
 * Handles CRUD operations and cascading deletion for Projects.
 */

import { apiFetch } from "@/lib/apiClient";
import {
  STORES,
  INDEXES,
  generateId,
  runTransaction,
  promisifyRequest,
} from "./db.js";

/**
 * Creates a new project in IndexedDB.
 *
 * @param {{ name?: string, description?: string, status?: string, [key: string]: any }} params
 * @returns {Promise<{
 *   id: string,
 *   name: string,
 *   description: string,
 *   status: string,
 *   createdAt: string,
 *   updatedAt: string
 * }>}
 */
export const createProject = async ({
  name = "Untitled Project",
  description = "",
  status = "draft",
  clipDurationSeconds = null,
  trimStart = null,
  trimEnd = null,
  sourceDuration = null,
} = {}) => {
  const now = new Date().toISOString();
  const project = {
    id: generateId(),
    name:
      (name && typeof name === "string" ? name.trim() : "") ||
      "Untitled Project",
    description:
      description && typeof description === "string" ? description.trim() : "",
    status: status || "draft",
    clipDurationSeconds:
      typeof clipDurationSeconds === "number" && clipDurationSeconds > 0
        ? clipDurationSeconds
        : null,
    trimStart:
      typeof trimStart === "number" && Number.isFinite(trimStart)
        ? Number(trimStart.toFixed(3))
        : null,
    trimEnd:
      typeof trimEnd === "number" && Number.isFinite(trimEnd)
        ? Number(trimEnd.toFixed(3))
        : null,
    sourceDuration:
      typeof sourceDuration === "number" && Number.isFinite(sourceDuration)
        ? Number(sourceDuration.toFixed(3))
        : null,
    createdAt: now,
    updatedAt: now,
  };

  await runTransaction(STORES.PROJECTS, "readwrite", async (_tx, stores) => {
    await promisifyRequest(stores[STORES.PROJECTS].add(project));
    return project;
  });

  if (typeof window !== "undefined") {
    const res = await apiFetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: project.id,
        name: project.name,
        description: project.description,
        status: project.status,
        clipDurationSeconds: project.clipDurationSeconds || 60,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(
        data.message || data.error || "Failed to save project in Supabase.",
      );
    }
  }

  return project;
};

/**
 * Retrieves a project by its unique ID.
 *
 * @param {string} id
 * @returns {Promise<{ id: string, name: string, createdAt: string, updatedAt: string } | null>}
 */
export const getProject = async (id) => {
  if (!id) return null;

  return runTransaction(STORES.PROJECTS, "readonly", async (_tx, stores) => {
    const project = await promisifyRequest(stores[STORES.PROJECTS].get(id));
    return project || null;
  });
};

/**
 * Retrieves all projects, sorted by createdAt in descending order (newest first).
 *
 * @returns {Promise<Array<{ id: string, name: string, createdAt: string, updatedAt: string }>>}
 */
export const getAllProjects = async () => {
  return runTransaction(STORES.PROJECTS, "readonly", async (_tx, stores) => {
    const projects = await promisifyRequest(stores[STORES.PROJECTS].getAll());
    return (projects || []).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  });
};

/**
 * Updates an existing project's fields.
 *
 * @param {string} id
 * @param {Record<string, any>} updates
 * @returns {Promise<{ id: string, name: string, createdAt: string, updatedAt: string }>}
 */
export const updateProject = async (id, updates = {}) => {
  if (!id) throw new Error("Project ID is required for update.");

  return runTransaction(STORES.PROJECTS, "readwrite", async (_tx, stores) => {
    const store = stores[STORES.PROJECTS];
    const existing = await promisifyRequest(store.get(id));

    if (!existing) {
      throw new Error(`Project with ID '${id}' not found.`);
    }

    const updated = {
      ...existing,
      ...updates,
      id: existing.id, // Immutable ID
      createdAt: existing.createdAt, // Immutable createdAt
      updatedAt: new Date().toISOString(),
    };

    await promisifyRequest(store.put(updated));
    return updated;
  });
};

/**
 * Deletes a project and all associated source videos and clips (cascade deletion).
 * Avoids orphaned blobs and unreferenced media files in IndexedDB.
 *
 * @param {string} id
 * @returns {Promise<{ success: boolean, deletedId: string }>}
 */
export const deleteProject = async (id) => {
  if (!id) throw new Error("Project ID is required for deletion.");

  let storageKeys = [];

  const result = await runTransaction(
    [STORES.PROJECTS, STORES.SOURCE_VIDEOS, STORES.CLIPS],
    "readwrite",
    async (_tx, stores) => {
      const projectStore = stores[STORES.PROJECTS];
      const videoStore = stores[STORES.SOURCE_VIDEOS];
      const clipStore = stores[STORES.CLIPS];

      // 1. Delete associated source videos
      const videoIndex = videoStore.index(INDEXES.SOURCE_VIDEOS_BY_PROJECT);
      const videos = await promisifyRequest(videoIndex.getAll(id));
      for (const video of videos || []) {
        await promisifyRequest(videoStore.delete(video.id));
      }

      // 2. Delete associated clips
      const clipIndex = clipStore.index(INDEXES.CLIPS_BY_PROJECT);
      const clips = await promisifyRequest(clipIndex.getAll(id));
      for (const clip of clips || []) {
        if (clip.storageKey) {
          storageKeys.push(clip.storageKey);
        }
        await promisifyRequest(clipStore.delete(clip.id));
      }

      // 3. Delete the project record
      await promisifyRequest(projectStore.delete(id));

      return {
        success: true,
        deletedId: id,
      };
    },
  );

  // Trigger remote deletion of project (cascades to clips & schedules) and R2 files
  if (typeof window !== "undefined") {
    try {
      await apiFetch(`/api/projects/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch (cleanupErr) {
      console.warn(
        "[deleteProject] Remote cleanup failed:",
        cleanupErr.message,
      );
    }
  }

  return result;
};

/**
 * Retrieves all projects sorted by updatedAt (newest first), hydrated with
 * their primary source video metadata and generated clip count.
 *
 * @returns {Promise<Array<Object>>}
 */
export const getHydratedProjects = async () => {
  return runTransaction(
    [STORES.PROJECTS, STORES.SOURCE_VIDEOS, STORES.CLIPS],
    "readonly",
    async (_tx, stores) => {
      const projectStore = stores[STORES.PROJECTS];
      const videoIndex = stores[STORES.SOURCE_VIDEOS].index(
        INDEXES.SOURCE_VIDEOS_BY_PROJECT,
      );
      const clipIndex = stores[STORES.CLIPS].index(INDEXES.CLIPS_BY_PROJECT);

      const projects = (await promisifyRequest(projectStore.getAll())) || [];

      const sorted = [...projects].sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      );

      return Promise.all(
        sorted.map(async (proj) => {
          let sourceVideo = null;
          let clipCount = 0;

          try {
            const videos = await promisifyRequest(videoIndex.getAll(proj.id));
            if (videos && videos.length > 0) {
              sourceVideo = videos[0];
            }
          } catch (err) {
            console.warn(
              `[ProjectStore] Error reading source video for ${proj.id}:`,
              err.message,
            );
          }

          try {
            if (typeof clipIndex.count === "function") {
              clipCount = await promisifyRequest(clipIndex.count(proj.id));
            } else {
              const clips = await promisifyRequest(clipIndex.getAll(proj.id));
              clipCount = clips ? clips.length : 0;
            }
          } catch (err) {
            console.warn(
              `[ProjectStore] Error counting clips for ${proj.id}:`,
              err.message,
            );
          }

          return {
            ...proj,
            sourceVideo,
            clipCount,
          };
        }),
      );
    },
  ).then(async (localHydrated) => {
    if (typeof window === "undefined") return localHydrated;
    try {
      const res = await apiFetch("/api/projects");
      if (!res.ok) return localHydrated;
      const data = await res.json().catch(() => ({}));
      const cloudProjects = data.projects || [];
      const localIds = new Set(localHydrated.map((p) => p.id));

      const merged = [...localHydrated];
      for (const cp of cloudProjects) {
        if (!localIds.has(cp.id)) {
          merged.push({
            id: cp.id,
            name: cp.name,
            description: cp.description || "",
            status: cp.status || "uploaded",
            clipDurationSeconds: cp.clip_duration_seconds || 60,
            createdAt: cp.created_at,
            updatedAt: cp.updated_at,
            sourceVideo: null,
            clipCount: 0,
            isCloudOnly: true,
          });
        }
      }

      return merged.sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      );
    } catch {
      return localHydrated;
    }
  });
};

/**
 * Deletes ONLY local IndexedDB data (source videos, clip blobs, and project record)
 * after all clips are confirmed uploaded to R2 and saved in Supabase.
 * Preserves all cloud data in Supabase and R2.
 */
export const cleanupLocalProjectData = async (projectId) => {
  if (!projectId) throw new Error("Project ID is required for local cleanup.");

  return runTransaction(
    [STORES.PROJECTS, STORES.SOURCE_VIDEOS, STORES.CLIPS],
    "readwrite",
    async (_tx, stores) => {
      const projectStore = stores[STORES.PROJECTS];
      const videoStore = stores[STORES.SOURCE_VIDEOS];
      const clipStore = stores[STORES.CLIPS];

      const videoIndex = videoStore.index(INDEXES.SOURCE_VIDEOS_BY_PROJECT);
      const videos = await promisifyRequest(videoIndex.getAll(projectId));
      for (const video of videos || []) {
        await promisifyRequest(videoStore.delete(video.id));
      }

      const clipIndex = clipStore.index(INDEXES.CLIPS_BY_PROJECT);
      const clips = await promisifyRequest(clipIndex.getAll(projectId));
      for (const clip of clips || []) {
        await promisifyRequest(clipStore.delete(clip.id));
      }

      await promisifyRequest(projectStore.delete(projectId));
      return { success: true, cleanedProjectId: projectId };
    },
  );
};
