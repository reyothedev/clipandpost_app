'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '@/lib/apiClient';
import { updateClip, cleanupLocalProjectData } from '@/services/storage';
import {
  requestPresignedUrl,
  directUploadBlobToR2,
  notifyUploadComplete,
  runWithConcurrencyLimit,
  MAX_CONCURRENT_UPLOADS
} from '@/services/upload/uploadManager';

export function useProjectUpload({ projectId, clips, isGenerating, onLocalCleanupComplete }) {
  const [uploadPhase, setUploadPhase] = useState('idle'); // idle | uploading | paused | interrupted | retrying | completed | failed
  const [clipUploadStates, setClipUploadStates] = useState({});
  const [uploadError, setUploadError] = useState(null);
  const [cleanupFailed, setCleanupFailed] = useState(false);
  const [isConfirmingUpload, setIsConfirmingUpload] = useState(false);

  const uploadAbortControllerRef = useRef(null);
  const isUploadingRef = useRef(false);
  const isPausedRef = useRef(false);
  const clipUploadStatesRef = useRef({});
  const isUploading = uploadPhase === 'uploading' || uploadPhase === 'retrying';

  useEffect(() => {
    clipUploadStatesRef.current = clipUploadStates;
  }, [clipUploadStates]);

  const buildClipUploadStates = useCallback((clipList, verifiedIds, r2Ready, existingMap = {}) => {
    const nextStates = {};
    for (const clip of clipList) {
      const totalBytes = clip.size || clip.blob?.size || 0;
      const prev = existingMap[clip.id];
      const isVerifiedRemote = r2Ready && verifiedIds.has(clip.id);

      if (isVerifiedRemote) {
        nextStates[clip.id] = {
          status: 'uploaded',
          progress: 100,
          loadedBytes: totalBytes,
          totalBytes,
          error: null,
          storageKey: clip.storageKey || prev?.storageKey || null,
          r2Uploaded: true
        };
      } else if (prev && (prev.status === 'uploaded' || prev.status === 'failed' || prev.status === 'paused')) {
        nextStates[clip.id] = { ...prev, totalBytes };
      } else if (clip.uploadStatus === 'metadata_failed' || (clip.r2Uploaded && clip.storageKey)) {
        nextStates[clip.id] = {
          status: 'failed',
          progress: 100,
          loadedBytes: totalBytes,
          totalBytes,
          error: clip.lastError || 'Metadata save failed. Resume to retry.',
          storageKey: clip.storageKey,
          r2Uploaded: true
        };
      } else if (clip.uploadStatus === 'uploading') {
        nextStates[clip.id] = {
          status: 'interrupted',
          progress: 0,
          loadedBytes: 0,
          totalBytes,
          error: 'Upload interrupted. Click Resume to continue.',
          storageKey: clip.storageKey || null,
          r2Uploaded: false
        };
      } else if (clip.uploadStatus === 'paused') {
        nextStates[clip.id] = {
          status: 'paused',
          progress: 0,
          loadedBytes: 0,
          totalBytes,
          error: null,
          storageKey: clip.storageKey || null,
          r2Uploaded: false
        };
      } else if (clip.uploadStatus === 'failed') {
        nextStates[clip.id] = {
          status: 'failed',
          progress: 0,
          loadedBytes: 0,
          totalBytes,
          error: clip.lastError || 'Upload failed.',
          storageKey: clip.storageKey || null,
          r2Uploaded: false
        };
      } else {
        nextStates[clip.id] = {
          status: 'ready',
          progress: 0,
          loadedBytes: 0,
          totalBytes,
          error: clip.lastError || null,
          storageKey: null,
          r2Uploaded: false
        };
      }
    }
    return nextStates;
  }, []);

  const syncInitialUploadStatus = useCallback(
    async (existingClips, isActive) => {
      if (!existingClips.length) return;
      try {
        const statusRes = await apiFetch(`/api/upload/status?projectId=${projectId}`);
        if (!isActive() || !statusRes.ok) return;
        const statusData = await statusRes.json();
        const verifiedIds = new Set(
          (statusData.uploadedClips || []).map((c) => c.id).filter(Boolean)
        );
        const r2Ready = Boolean(statusData.isR2Ready);
        const initialStates = buildClipUploadStates(existingClips, verifiedIds, r2Ready);
        clipUploadStatesRef.current = initialStates;
        setClipUploadStates(initialStates);

        const allUploaded = existingClips.every((c) => initialStates[c.id]?.status === 'uploaded');
        if (r2Ready && allUploaded) {
          setUploadPhase('completed');
          await performLocalCleanup();
        } else if (existingClips.some((c) => initialStates[c.id]?.status === 'interrupted')) {
          setUploadPhase('interrupted');
        } else if (existingClips.some((c) => initialStates[c.id]?.status === 'paused')) {
          setUploadPhase('paused');
        } else if (existingClips.some((c) => initialStates[c.id]?.status === 'failed')) {
          setUploadPhase('failed');
        }
      } catch (err) {
        console.warn('[useProjectUpload] Could not check upload status:', err.message);
      }
    },
    [buildClipUploadStates, projectId]
  );

  const syncClipsList = useCallback((nextClips) => {
    setClipUploadStates((prev) => {
      const next = {};
      for (const clip of nextClips) {
        next[clip.id] = prev[clip.id] || {
          status: 'ready',
          progress: 0,
          loadedBytes: 0,
          totalBytes: clip.size || clip.blob?.size || 0,
          error: clip.lastError || null,
          storageKey: null,
          r2Uploaded: false
        };
      }
      clipUploadStatesRef.current = next;
      return next;
    });
  }, []);

  const performLocalCleanup = useCallback(async () => {
    try {
      setCleanupFailed(false);
      await cleanupLocalProjectData(projectId);
      onLocalCleanupComplete?.();
      return true;
    } catch (err) {
      console.error('[useProjectUpload] Local IndexedDB cleanup failed:', err);
      setCleanupFailed(true);
      setUploadError(
        'All clips uploaded to cloud, but local IndexedDB cleanup failed. Click Retry Cleanup.'
      );
      return false;
    }
  }, [onLocalCleanupComplete, projectId]);

  const uploadSingleClipWithTracking = useCallback(
    async (clip, signal) => {
      if (signal?.aborted || isPausedRef.current) return null;

      const totalBytes = clip.size || clip.blob?.size || 0;
      const existingState = clipUploadStatesRef.current[clip.id] || {};
      const alreadyInR2 = Boolean(
        (existingState.r2Uploaded && existingState.storageKey) ||
          (clip.r2Uploaded && clip.storageKey)
      );
      let storageKey = existingState.storageKey || clip.storageKey || null;

      try {
        await updateClip(clip.id, { uploadStatus: 'uploading', lastError: null }).catch(() => {});

        const uploadingState = {
          status: 'uploading',
          progress: alreadyInR2 ? 100 : 0,
          loadedBytes: alreadyInR2 ? totalBytes : 0,
          totalBytes,
          error: null,
          storageKey,
          r2Uploaded: alreadyInR2
        };
        clipUploadStatesRef.current = { ...clipUploadStatesRef.current, [clip.id]: uploadingState };
        setClipUploadStates((prev) => ({ ...prev, [clip.id]: uploadingState }));

        // Step 1 & 2: Upload to R2 only if not already uploaded
        if (!alreadyInR2) {
          if (!clip.blob) {
            throw new Error(`Clip "${clip.name}" has no local video data.`);
          }
          const mimeType = clip.blob.type || 'video/mp4';
          const presignData = await requestPresignedUrl({
            projectId: clip.projectId || projectId,
            clipId: clip.id,
            fileSize: totalBytes,
            mimeType
          });
          storageKey = presignData.storageKey;

          await directUploadBlobToR2(
            presignData.uploadUrl,
            clip.blob,
            mimeType,
            (loaded, total) => {
              const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
              const nextState = {
                status: 'uploading',
                progress: pct,
                loadedBytes: loaded,
                totalBytes: total || totalBytes,
                error: null,
                storageKey,
                r2Uploaded: false
              };
              clipUploadStatesRef.current = { ...clipUploadStatesRef.current, [clip.id]: nextState };
              setClipUploadStates((prev) => ({ ...prev, [clip.id]: nextState }));
            },
            signal
          );

          // Persist R2 completion in IndexedDB immediately so metadata failures never re-upload
          await updateClip(clip.id, {
            r2Uploaded: true,
            storageKey,
            uploadStatus: 'metadata_pending'
          }).catch(() => {});
        }

        // Step 3: Save metadata to Supabase
        try {
          await notifyUploadComplete({
            clipId: clip.id,
            projectId: clip.projectId || projectId,
            clipName: clip.name || `${clip.id}.mp4`,
            storageKey,
            fileSize: totalBytes,
            duration: clip.duration || 0,
            mimeType: clip.blob?.type || 'video/mp4'
          });
        } catch (metaErr) {
          await updateClip(clip.id, {
            uploadStatus: 'metadata_failed',
            r2Uploaded: true,
            storageKey,
            lastError: metaErr?.message || 'Supabase metadata save failed.'
          }).catch(() => {});
          throw metaErr;
        }

        await updateClip(clip.id, {
          uploadStatus: 'uploaded',
          r2Uploaded: true,
          storageKey,
          lastError: null
        }).catch(() => {});

        const uploadedState = {
          status: 'uploaded',
          progress: 100,
          loadedBytes: totalBytes,
          totalBytes,
          error: null,
          storageKey,
          r2Uploaded: true
        };
        clipUploadStatesRef.current = { ...clipUploadStatesRef.current, [clip.id]: uploadedState };
        setClipUploadStates((prev) => ({ ...prev, [clip.id]: uploadedState }));
        return { success: true, storageKey };
      } catch (err) {
        if (err?.name === 'AbortError' || isPausedRef.current) {
          const pausedState = {
            ...(clipUploadStatesRef.current[clip.id] || {}),
            status: 'paused',
            error: null
          };
          await updateClip(clip.id, { uploadStatus: 'paused' }).catch(() => {});
          clipUploadStatesRef.current = { ...clipUploadStatesRef.current, [clip.id]: pausedState };
          setClipUploadStates((prev) => ({ ...prev, [clip.id]: pausedState }));
          return null;
        }

        const errMsg = err?.message || 'Upload failed.';
        const failedState = {
          ...(clipUploadStatesRef.current[clip.id] || {}),
          status: 'failed',
          error: errMsg
        };
        await updateClip(clip.id, { uploadStatus: 'failed', lastError: errMsg }).catch(() => {});
        clipUploadStatesRef.current = { ...clipUploadStatesRef.current, [clip.id]: failedState };
        setClipUploadStates((prev) => ({ ...prev, [clip.id]: failedState }));
        throw err;
      }
    },
    [projectId]
  );

  const startUploadProcess = useCallback(
    async ({ retryOnly = false } = {}) => {
      if (isUploadingRef.current || isGenerating || clips.length === 0) return;

      isUploadingRef.current = true;
      isPausedRef.current = false;
      setUploadError(null);
      setCleanupFailed(false);
      setUploadPhase(retryOnly ? 'retrying' : 'uploading');

      const controller = new AbortController();
      uploadAbortControllerRef.current = controller;

      try {
        const statusRes = await apiFetch(`/api/upload/status?projectId=${projectId}`);
        const statusData = await statusRes.json();

        if (!statusRes.ok || !statusData.success) {
          throw new Error(statusData.error || 'Failed to verify upload backend status.');
        }
        if (!statusData.r2Configured) {
          throw new Error('Cloudflare R2 credentials are not configured on the server.');
        }
        if (!statusData.bucket?.isConfigured || !statusData.bucket?.bucketExists) {
          const bucketName = statusData.bucket?.bucketName || 'clipandpost-media';
          throw new Error(`Cloudflare R2 bucket "${bucketName}" is not ready or does not exist.`);
        }
        if (!statusData.supabaseConfigured) {
          throw new Error('Supabase is not configured on the server.');
        }

        const verifiedIds = new Set(
          (statusData.uploadedClips || []).map((c) => c.id).filter(Boolean)
        );
        const syncedStates = buildClipUploadStates(
          clips,
          verifiedIds,
          Boolean(statusData.isR2Ready),
          clipUploadStatesRef.current
        );
        clipUploadStatesRef.current = syncedStates;
        setClipUploadStates(syncedStates);

        const targetClips = clips.filter((c) => {
          const status = syncedStates[c.id]?.status;
          return retryOnly
            ? status === 'failed' || status === 'ready' || status === 'interrupted' || status === 'paused'
            : status !== 'uploaded';
        });

        if (targetClips.length === 0) {
          setUploadPhase('completed');
          await performLocalCleanup();
          return;
        }

        const tasks = targetClips.map(
          (clip) => () => uploadSingleClipWithTracking(clip, controller.signal)
        );
        await runWithConcurrencyLimit(tasks, MAX_CONCURRENT_UPLOADS);

        if (isPausedRef.current) {
          setUploadPhase('paused');
          return;
        }

        const latestStates = clipUploadStatesRef.current;
        if (clips.every((c) => latestStates[c.id]?.status === 'uploaded')) {
          setUploadPhase('completed');
          await performLocalCleanup();
        } else {
          const failedCount = clips.filter((c) => latestStates[c.id]?.status === 'failed').length;
          setUploadError(
            failedCount > 0
              ? `${failedCount} clip${failedCount === 1 ? '' : 's'} failed to upload. Retry failed clips to continue.`
              : 'Some clips could not be uploaded. Please resume or retry.'
          );
          setUploadPhase('failed');
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !isPausedRef.current) {
          setUploadError(err?.message || 'Upload failed.');
          setUploadPhase('failed');
        }
      } finally {
        isUploadingRef.current = false;
        uploadAbortControllerRef.current = null;
      }
    },
    [
      buildClipUploadStates,
      clips,
      isGenerating,
      performLocalCleanup,
      projectId,
      uploadSingleClipWithTracking
    ]
  );

  const pauseUpload = useCallback(async () => {
    if (!isUploadingRef.current) return;
    isPausedRef.current = true;
    setUploadPhase('paused');
    uploadAbortControllerRef.current?.abort();
  }, []);

  const resumeUpload = useCallback(() => {
    return startUploadProcess({ retryOnly: false });
  }, [startUploadProcess]);

  const confirmAndStartUpload = useCallback(
    async (onCloseModal) => {
      if (isUploadingRef.current || isConfirmingUpload) return;
      setIsConfirmingUpload(true);
      onCloseModal?.();
      try {
        await startUploadProcess({ retryOnly: false });
      } finally {
        setIsConfirmingUpload(false);
      }
    },
    [isConfirmingUpload, startUploadProcess]
  );

  return {
    uploadPhase,
    clipUploadStates,
    uploadError,
    cleanupFailed,
    isUploading,
    isConfirmingUpload,
    syncInitialUploadStatus,
    syncClipsList,
    startUploadProcess,
    pauseUpload,
    resumeUpload,
    retryCleanup: performLocalCleanup,
    confirmAndStartUpload
  };
}
