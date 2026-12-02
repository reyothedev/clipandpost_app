'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  uploadSingleClip,
  runWithConcurrencyLimit,
  MAX_CONCURRENT_UPLOADS
} from '@/services/upload/uploadManager';

export function useProjectUpload({ projectId, clips, isGenerating }) {
  const [uploadPhase, setUploadPhase] = useState('idle');
  const [clipUploadStates, setClipUploadStates] = useState({});
  const [uploadError, setUploadError] = useState(null);
  const [isConfirmingUpload, setIsConfirmingUpload] = useState(false);

  const isUploadingRef = useRef(false);
  const uploadAbortControllerRef = useRef(null);
  const clipUploadStatesRef = useRef({});

  const isUploading = uploadPhase === 'uploading' || uploadPhase === 'retrying';

  useEffect(() => {
    clipUploadStatesRef.current = clipUploadStates;
  }, [clipUploadStates]);

  useEffect(() => {
    return () => {
      if (uploadAbortControllerRef.current) {
        uploadAbortControllerRef.current.abort();
      }
    };
  }, []);

  const buildClipUploadStates = useCallback((projectClips, verifiedIds, r2Ready, prevStates = {}) => {
    const nextStates = {};
    for (const clip of projectClips) {
      const prev = prevStates[clip.id];
      const isVerified = r2Ready && verifiedIds.has(clip.id);
      const totalBytes = clip.size || clip.blob?.size || 0;

      if (isVerified) {
        nextStates[clip.id] = {
          status: 'uploaded',
          progress: 100,
          loadedBytes: totalBytes,
          totalBytes,
          error: null,
          storageKey: clip.storageKey || prev?.storageKey || null
        };
      } else if (prev && (prev.status === 'uploading' || prev.status === 'failed')) {
        nextStates[clip.id] = { ...prev, totalBytes };
      } else {
        nextStates[clip.id] = {
          status: 'ready',
          progress: 0,
          loadedBytes: 0,
          totalBytes,
          error: clip.lastError || null,
          storageKey: null
        };
      }
    }
    return nextStates;
  }, []);

  const syncInitialUploadStatus = useCallback(
    async (existingClips, isActive) => {
      if (!existingClips.length) return;
      try {
        const statusRes = await fetch(`/api/upload/status?projectId=${projectId}`);
        if (!isActive() || !statusRes.ok) return;
        const statusData = await statusRes.json();
        const verifiedIds = new Set(
          (statusData.uploadedClips || []).map((c) => c.id).filter(Boolean)
        );
        const r2Ready = Boolean(statusData.isR2Ready);
        const initialStates = buildClipUploadStates(existingClips, verifiedIds, r2Ready);
        setClipUploadStates(initialStates);

        if (r2Ready && existingClips.every((c) => initialStates[c.id]?.status === 'uploaded')) {
          setUploadPhase('completed');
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
          storageKey: null
        };
      }
      return next;
    });
    if (nextClips.length === 0) {
      setUploadPhase('idle');
    }
  }, []);

  const uploadSingleClipWithTracking = useCallback(async (clip, signal) => {
    const totalBytes = clip.size || clip.blob?.size || 0;
    setClipUploadStates((prev) => ({
      ...prev,
      [clip.id]: {
        ...(prev[clip.id] || {}),
        status: 'uploading',
        progress: 0,
        loadedBytes: 0,
        totalBytes,
        error: null
      }
    }));

    try {
      const result = await uploadSingleClip(clip, {
        signal,
        onProgress: (percent, loaded) => {
          setClipUploadStates((prev) => ({
            ...prev,
            [clip.id]: {
              ...(prev[clip.id] || {}),
              status: 'uploading',
              progress: percent,
              loadedBytes: loaded,
              totalBytes
            }
          }));
        }
      });

      const uploadedState = {
        status: 'uploaded',
        progress: 100,
        loadedBytes: totalBytes,
        totalBytes,
        error: null,
        storageKey: result.storageKey
      };
      clipUploadStatesRef.current = {
        ...clipUploadStatesRef.current,
        [clip.id]: uploadedState
      };
      setClipUploadStates((prev) => ({
        ...prev,
        [clip.id]: uploadedState
      }));
      return result;
    } catch (err) {
      const failedState = {
        ...(clipUploadStatesRef.current[clip.id] || {}),
        status: 'failed',
        error: err?.message || 'Upload failed.'
      };
      clipUploadStatesRef.current = {
        ...clipUploadStatesRef.current,
        [clip.id]: failedState
      };
      setClipUploadStates((prev) => ({
        ...prev,
        [clip.id]: failedState
      }));
      throw err;
    }
  }, []);

  const startUploadProcess = useCallback(
    async ({ retryOnly = false } = {}) => {
      if (isUploadingRef.current || isGenerating || clips.length === 0) return;

      isUploadingRef.current = true;
      setUploadError(null);
      setUploadPhase(retryOnly ? 'retrying' : 'uploading');

      const controller = new AbortController();
      uploadAbortControllerRef.current = controller;

      try {
        const statusRes = await fetch(`/api/upload/status?projectId=${projectId}`);
        const statusData = await statusRes.json();

        if (!statusRes.ok || !statusData.success) {
          throw new Error(statusData.error || 'Failed to verify upload backend status.');
        }
        if (!statusData.isR2Configured) {
          throw new Error('Cloudflare R2 credentials are not configured on the server.');
        }
        if (!statusData.isR2Ready) {
          const bucketName = statusData.r2Bucket?.name || 'clipandpost-media';
          throw new Error(`Cloudflare R2 bucket "${bucketName}" is not ready or does not exist.`);
        }
        if (!statusData.isSupabaseConfigured) {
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
          return retryOnly ? status === 'failed' || status === 'ready' : status !== 'uploaded';
        });

        if (targetClips.length === 0) {
          setUploadPhase('completed');
          return;
        }

        const tasks = targetClips.map(
          (clip) => () => uploadSingleClipWithTracking(clip, controller.signal)
        );
        await runWithConcurrencyLimit(tasks, MAX_CONCURRENT_UPLOADS);

        const latestStates = clipUploadStatesRef.current;
        if (clips.every((c) => latestStates[c.id]?.status === 'uploaded')) {
          setUploadPhase('completed');
        } else {
          const failedCount = clips.filter((c) => latestStates[c.id]?.status === 'failed').length;
          setUploadError(
            failedCount > 0
              ? `${failedCount} clip${failedCount === 1 ? '' : 's'} failed to upload. Retry failed clips to continue.`
              : 'Some clips could not be uploaded. Please retry.'
          );
          setUploadPhase('failed');
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setUploadError(err?.message || 'Upload failed.');
          setUploadPhase('failed');
        }
      } finally {
        isUploadingRef.current = false;
        uploadAbortControllerRef.current = null;
      }
    },
    [buildClipUploadStates, clips, isGenerating, projectId, uploadSingleClipWithTracking]
  );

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
    isUploading,
    isConfirmingUpload,
    syncInitialUploadStatus,
    syncClipsList,
    startUploadProcess,
    confirmAndStartUpload
  };
}
