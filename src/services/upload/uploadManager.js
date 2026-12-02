import { apiFetch } from "@/lib/apiClient";
/**
 * ClipAndPost — Block 5: Upload Manager Service
 * Handles browser-direct video clip uploads to Cloudflare R2 via presigned PUT URLs,
 * tracks per-clip and byte-accurate overall progress, handles controlled concurrency (max 2),
 * and persists metadata to Supabase upon successful upload.
 */

import { updateClip } from "../storage/index.js";

export const MAX_CONCURRENT_UPLOADS = 2;

/**
 * Uploads a video Blob directly to Cloudflare R2 using an XHR PUT request
 * to support fine-grained upload progress tracking.
 *
 * @param {string} uploadUrl
 * @param {Blob} blob
 * @param {string} mimeType
 * @param {(loaded: number, total: number) => void} [onProgress]
 * @param {AbortSignal} [signal]
 * @returns {Promise<void>}
 */
export const directUploadBlobToR2 = (
  uploadUrl,
  blob,
  mimeType = "video/mp4",
  onProgress,
  signal,
) => {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new Error("Upload was aborted before starting."));
    }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader("Content-Type", mimeType || "video/mp4");

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(event.loaded, event.total);
        } else {
          onProgress(event.loaded, blob.size);
        }
      };
    }

    xhr.onload = () => {
      // 200 OK or 204 No Content indicate successful S3/R2 PUT
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        const errorText =
          xhr.responseText || xhr.statusText || "Upload failed.";
        let detailedError = `Storage server rejected upload with status ${xhr.status}.`;
        if (errorText.includes("NoSuchBucket") || xhr.status === 404) {
          detailedError = `Cloudflare R2 bucket does not exist or URL is invalid (HTTP ${xhr.status}). Please check your R2 bucket configuration.`;
        } else if (errorText.includes("AccessDenied") || xhr.status === 403) {
          detailedError = `Access denied by Cloudflare R2 (HTTP 403). Please verify R2 token permissions.`;
        }
        reject(new Error(detailedError));
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Network or CORS error during upload to Cloudflare R2. Please check your internet connection and ensure CORS is enabled on your R2 bucket.",
        ),
      );
    };

    xhr.ontimeout = () => {
      reject(
        new Error(
          "Upload request timed out. Please check your connection and retry.",
        ),
      );
    };

    if (signal) {
      signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Upload cancelled."));
      });
    }

    xhr.send(blob);
  });
};

/**
 * Requests a presigned PUT upload URL from the backend API.
 *
 * @param {{
 *   projectId: string,
 *   clipId: string,
 *   clipName: string,
 *   fileSize: number,
 *   mimeType: string
 * }} params
 * @returns {Promise<{
 *   success: boolean,
 *   storageKey: string,
 *   uploadUrl: string,
 *   method: string,
 *   headers: Record<string, string>,
 *   isMock?: boolean,
 *   warning?: string
 * }>}
 */
export const requestPresignedUrl = async ({
  projectId,
  clipId,
  clipName,
  fileSize,
  mimeType,
}) => {
  const response = await apiFetch("/api/upload/presign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      projectId,
      clipId,
      clipName,
      fileSize,
      mimeType: mimeType || "video/mp4",
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success || !data.uploadUrl) {
    throw new Error(
      data.error ||
        `Failed to request presigned upload URL (HTTP ${response.status}).`,
    );
  }

  return data;
};

/**
 * Persists the uploaded clip metadata to Supabase.
 *
 * @param {{
 *   id: string,
 *   projectId: string,
 *   clipName: string,
 *   storageKey: string,
 *   fileSize: number,
 *   duration: number,
 *   mimeType: string
 * }} metadata
 * @returns {Promise<Object>}
 */
export const notifyUploadComplete = async (metadata) => {
  const response = await apiFetch("/api/upload/complete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(metadata),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.error ||
        `Failed to persist clip metadata in Supabase (HTTP ${response.status}).`,
    );
  }

  return data.clip;
};

/**
 * Uploads a single clip end-to-end:
 * 1. Obtains presigned URL (or reuses existing storageKey if already uploaded to R2)
 * 2. Uploads Blob to Cloudflare R2 with byte progress
 * 3. Persists metadata to Supabase
 * 4. Updates IndexedDB local cache
 *
 * @param {Object} clip
 * @param {Object} options
 * @param {(progressPercent: number, loadedBytes: number) => void} [options.onProgress]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{ storageKey: string, clip: Object }>}
 */
export const uploadSingleClip = async (clip, options = {}) => {
  const { onProgress, signal, skipR2Upload = false } = options;

  if (!clip.blob || !(clip.blob instanceof Blob)) {
    throw new Error(
      `Clip ${clip.name || clip.id} does not have a valid video Blob in IndexedDB.`,
    );
  }

  let storageKey = clip.storageKey;

  // Step 1: Request presigned URL and stream video Blob to R2
  if (!skipR2Upload || !storageKey) {
    const presignData = await requestPresignedUrl({
      projectId: clip.projectId,
      clipId: clip.id,
      clipName: clip.name,
      fileSize: clip.size || clip.blob.size,
      mimeType: clip.mimeType || clip.blob.type || "video/mp4",
    });

    storageKey = presignData.storageKey;
    const uploadUrl = presignData.uploadUrl;

    // Step 2: Stream video Blob to Cloudflare R2
    await directUploadBlobToR2(
      uploadUrl,
      clip.blob,
      clip.mimeType || clip.blob.type || "video/mp4",
      (loaded, total) => {
        const percent = Math.min(99, Math.round((loaded / total) * 100));
        onProgress?.(percent, loaded);
      },
      signal,
    );
  } else {
    // Already verified on R2 in current session, fast forward progress to 100%
    onProgress?.(100, clip.size || clip.blob.size);
  }

  // Step 3: Register / Persist metadata in Supabase
  const savedRecord = await notifyUploadComplete({
    id: clip.id,
    projectId: clip.projectId,
    clipName: clip.name,
    storageKey,
    fileSize: clip.size || clip.blob.size,
    duration: clip.duration || 0,
    mimeType: clip.mimeType || clip.blob.type || "video/mp4",
  });

  // Step 4: Persist uploaded state to local IndexedDB
  try {
    await updateClip(clip.id, {
      uploadStatus: "uploaded",
      storageKey,
      r2Uploaded: true,
      supabaseSaved: true,
      lastError: null,
      uploadedAt: new Date().toISOString(),
    });
  } catch (idbErr) {
    console.warn(
      "[uploadSingleClip] Could not sync upload status to IndexedDB:",
      idbErr.message,
    );
  }

  onProgress?.(100, clip.size || clip.blob.size);

  return {
    storageKey,
    clip: savedRecord,
  };
};

/**
 * Creates an upload queue with a concurrency limit of 2.
 * Executes tasks while providing per-task and aggregate progress updates.
 *
 * @param {Array<() => Promise<any>>} tasks
 * @param {number} [concurrency=2]
 * @returns {Promise<Array<{ status: 'fulfilled' | 'rejected', value?: any, reason?: any }>>}
 */
export const runWithConcurrencyLimit = async (
  tasks,
  concurrency = MAX_CONCURRENT_UPLOADS,
) => {
  const results = new Array(tasks.length);
  let currentIndex = 0;

  const runWorker = async () => {
    while (currentIndex < tasks.length) {
      const index = currentIndex++;
      const task = tasks[index];
      try {
        const value = await task();
        results[index] = { status: "fulfilled", value };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  };

  const pool = [];
  const workerCount = Math.min(concurrency, tasks.length);
  for (let i = 0; i < workerCount; i++) {
    pool.push(runWorker());
  }

  await Promise.all(pool);
  return results;
};
