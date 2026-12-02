'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { calculateSegments } from '@/services/video/segmentation';
import {
  generateClipsFromSource,
  terminateFFmpeg
} from '@/services/video/clipProcessor';

export function useClipGeneration({ onClipSaved, refreshClips }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressState, setProgressState] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [processError, setProcessError] = useState(null);
  const [processNotice, setProcessNotice] = useState(null);

  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (!isGenerating) return undefined;
    const startedAt = Date.now();
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => clearInterval(interval);
  }, [isGenerating]);

  const abortGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      terminateFFmpeg();
    }
  }, []);

  useEffect(() => {
    return () => abortGeneration();
  }, [abortGeneration]);

  const startClipGeneration = useCallback(
    async (targetProject, targetVideo) => {
      if (!targetProject || !targetVideo || abortControllerRef.current) return;

      const segmentSeconds = targetProject.clipDurationSeconds || 60;
      const plan = calculateSegments({
        duration: targetVideo.duration,
        segmentDurationSeconds: segmentSeconds,
        sourceFileName: targetVideo.name,
        mimeType: targetVideo.mimeType,
        trimStart: targetProject.trimStart,
        trimEnd: targetProject.trimEnd
      });

      if (!plan.segments.length) {
        setProcessError('Unable to calculate clip segments for this video.');
        return;
      }

      setProcessError(null);
      setProcessNotice(null);
      setElapsedSeconds(0);
      setIsGenerating(true);
      setProgressState({
        phase: 'initializing',
        statusMessage: 'Starting local clip generation...',
        currentClipIndex: 0,
        currentClipNumber: 1,
        totalClips: plan.segments.length,
        overallPercent: 2,
        clipPercent: 0,
        completedClips: 0
      });

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const result = await generateClipsFromSource({
          projectId: targetProject.id,
          sourceVideo: targetVideo,
          segments: plan.segments,
          signal: controller.signal,
          onProgress: (state) => setProgressState(state),
          onClipComplete: (savedClip) => onClipSaved(savedClip)
        });

        await refreshClips();

        if (result.cancelled) {
          const savedCount = result.completedClips?.length || 0;
          setProcessNotice(
            savedCount > 0
              ? `Generation cancelled. Saved ${savedCount} completed clip${
                  savedCount === 1 ? '' : 's'
                } to local storage.`
              : 'Clip generation cancelled.'
          );
        } else if (result.error) {
          const savedCount = result.completedClips?.length || 0;
          setProcessError(
            savedCount > 0
              ? `${result.error} (${savedCount} completed clip${
                  savedCount === 1 ? '' : 's'
                } preserved.)`
              : result.error
          );
        } else {
          setProcessNotice(
            `Generated ${result.completedClips.length} clip${
              result.completedClips.length === 1 ? '' : 's'
            } locally.`
          );
        }
      } catch (err) {
        setProcessError(err?.message || 'Clip generation failed.');
      } finally {
        abortControllerRef.current = null;
        setIsGenerating(false);
        setProgressState(null);
      }
    },
    [onClipSaved, refreshClips]
  );

  const handleCancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    isGenerating,
    progressState,
    elapsedSeconds,
    processError,
    setProcessError,
    processNotice,
    setProcessNotice,
    startClipGeneration,
    handleCancelGeneration,
    abortGeneration
  };
}
