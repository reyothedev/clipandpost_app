/**
 * ClipAndPost — Browser-Local Video Segmentation Processor
 *
 * Uses FFmpeg WebAssembly (@ffmpeg/ffmpeg single-threaded core) inside a Web Worker
 * with Emscripten WORKERFS mounting and stream-copying (-c copy) so large local
 * source videos (up to 3 hours) can be segmented without duplicating the full source
 * file into WASM RAM or uploading anything to a backend.
 */

import { generateVideoThumbnail } from './metadata.js';
import { getFileNamingParts } from './segmentation.js';
import { saveClip, checkStorageAvailability, formatBytes } from '../storage/index.js';

let ffmpegInstance = null;
let ffmpegLoadPromise = null;

/**
 * Terminates the active FFmpeg Web Worker and clears cached instances.
 * Safe to call on cancellation or fatal WASM memory errors.
 */
export const terminateFFmpeg = () => {
  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {
      // Ignore termination errors if worker was already closed
    }
    ffmpegInstance = null;
  }
  ffmpegLoadPromise = null;
};

/**
 * Initializes and caches the FFmpeg WASM Web Worker from local public assets.
 * Uses single-threaded @ffmpeg/core so COOP/COEP headers are not required.
 *
 * @param {{ onStatus?: (msg: string) => void }} [options]
 * @returns {Promise<import('@ffmpeg/ffmpeg').FFmpeg>}
 */
export const initFFmpeg = async ({ onStatus } = {}) => {
  if (typeof window === 'undefined') {
    throw new Error('Video processing is only supported in the browser.');
  }

  if (ffmpegInstance && ffmpegInstance.loaded) {
    return ffmpegInstance;
  }

  if (ffmpegLoadPromise) {
    return ffmpegLoadPromise;
  }

  ffmpegLoadPromise = (async () => {
    try {
      onStatus?.('Loading local FFmpeg WebAssembly engine...');

      const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      const ffmpeg = new FFmpeg();
      const origin = window.location.origin;

      await ffmpeg.load({
        classWorkerURL: `${origin}/ffmpeg/worker.js`,
        coreURL: `${origin}/ffmpeg/ffmpeg-core.js`,
        wasmURL: `${origin}/ffmpeg/ffmpeg-core.wasm`
      });

      ffmpegInstance = ffmpeg;
      return ffmpeg;
    } catch (err) {
      terminateFFmpeg();
      throw new Error(
        `Failed to initialize browser video engine: ${err?.message || 'WebAssembly failed to load.'}`
      );
    }
  })();

  return ffmpegLoadPromise;
};

/**
 * Maps container extension to standard browser video MIME type.
 */
const getMimeTypeForExtension = (extension, fallbackMime) => {
  if (extension === 'webm') return 'video/webm';
  if (extension === 'mov') return 'video/quicktime';
  if (extension === 'mp4') return 'video/mp4';
  return fallbackMime || 'video/mp4';
};

/**
 * Generates sequential video clips locally from an IndexedDB source video Blob
 * and saves each completed clip immediately into IndexedDB.
 *
 * @param {{
 *   projectId: string,
 *   sourceVideo: { id: string, name: string, file: Blob, size: number, mimeType?: string, duration?: number, resolution?: string },
 *   segments: Array<{ index: number, clipNumber: number, name: string, startTime: number, endTime: number, duration: number, estimatedFileName: string }>,
 *   signal?: AbortSignal,
 *   onProgress?: (progress: {
 *     phase: string,
 *     statusMessage: string,
 *     currentClipIndex: number,
 *     currentClipNumber: number,
 *     totalClips: number,
 *     overallPercent: number,
 *     clipPercent: number,
 *     completedClips: number
 *   }) => void,
 *   onClipComplete?: (savedClip: Object, index: number) => void
 * }} params
 * @returns {Promise<{
 *   completedClips: Array<Object>,
 *   cancelled: boolean,
 *   failedAtClip?: number,
 *   error?: string
 * }>}
 */
export const generateClipsFromSource = async ({
  projectId,
  sourceVideo,
  segments,
  signal,
  onProgress,
  onClipComplete
}) => {
  if (!projectId) {
    throw new Error('Project ID is required for clip generation.');
  }
  if (!sourceVideo || !sourceVideo.id) {
    throw new Error('Source video record not found in local IndexedDB.');
  }
  if (!(sourceVideo.file instanceof Blob) || sourceVideo.file.size <= 0) {
    throw new Error('Source video data is missing or corrupted in local storage.');
  }
  if (!Array.isArray(segments) || segments.length === 0) {
    throw new Error('No valid segments were calculated for clip generation.');
  }

  // Pre-flight storage check for expected output footprint
  const quotaCheck = await checkStorageAvailability(sourceVideo.file.size);
  if (!quotaCheck.available) {
    throw new Error(
      quotaCheck.message ||
        `Insufficient browser storage space. Generating clips requires approximately ${formatBytes(sourceVideo.file.size)} of free space.`
    );
  }

  const totalClips = segments.length;
  const completedClips = [];
  const { extension } = getFileNamingParts(sourceVideo.name, sourceVideo.mimeType);
  const outputMimeType = getMimeTypeForExtension(extension, sourceVideo.mimeType);
  const safeInputName = `source_input.${extension}`;
  const mountDir = '/input';
  const inputPath = `${mountDir}/${safeInputName}`;

  const emitProgress = (partial) => {
    onProgress?.({
      phase: 'processing',
      statusMessage: 'Processing...',
      currentClipIndex: 0,
      currentClipNumber: 1,
      totalClips,
      overallPercent: 0,
      clipPercent: 0,
      completedClips: completedClips.length,
      ...partial
    });
  };

  if (signal?.aborted) {
    return { completedClips: [], cancelled: true };
  }

  emitProgress({
    phase: 'initializing',
    statusMessage: 'Initializing local FFmpeg WebAssembly engine...',
    overallPercent: 2
  });

  const ffmpeg = await initFFmpeg({
    onStatus: (msg) =>
      emitProgress({
        phase: 'initializing',
        statusMessage: msg,
        overallPercent: 3
      })
  });

  if (signal?.aborted) {
    return { completedClips: [], cancelled: true };
  }

  // Track recent FFmpeg logs for diagnostic error messages
  const recentLogs = [];
  const handleLog = ({ message }) => {
    if (message) {
      recentLogs.push(message);
      if (recentLogs.length > 20) recentLogs.shift();
    }
  };

  let activeSegmentIndex = 0;
  let activeSegmentDuration = 1;

  const handleProgress = ({ progress, time }) => {
    // FFmpeg.wasm reports `time` in microseconds for the current output
    let clipRatio = 0;
    if (typeof time === 'number' && time > 0 && activeSegmentDuration > 0) {
      clipRatio = Math.min(0.98, Math.max(0, time / 1_000_000 / activeSegmentDuration));
    } else if (typeof progress === 'number' && Number.isFinite(progress)) {
      clipRatio = Math.min(0.98, Math.max(0, progress));
    }

    const overall = Math.min(
      99,
      Math.round(((activeSegmentIndex + clipRatio) / totalClips) * 100)
    );

    emitProgress({
      phase: 'processing',
      statusMessage: `Processing ${segments[activeSegmentIndex]?.name || `Clip ${activeSegmentIndex + 1}`}...`,
      currentClipIndex: activeSegmentIndex,
      currentClipNumber: segments[activeSegmentIndex]?.clipNumber || activeSegmentIndex + 1,
      overallPercent: Math.max(4, overall),
      clipPercent: Math.round(clipRatio * 100)
    });
  };

  ffmpeg.on('log', handleLog);
  ffmpeg.on('progress', handleProgress);

  let isMounted = false;
  let usedMemfsFallback = false;

  const cleanupWorkerMount = async () => {
    if (isMounted) {
      try {
        await ffmpeg.unmount(mountDir);
      } catch {
        // Ignore unmount errors if worker was terminated
      }
      isMounted = false;
    }
    if (usedMemfsFallback) {
      try {
        await ffmpeg.deleteFile(safeInputName);
      } catch {
        // Ignore cleanup errors
      }
      usedMemfsFallback = false;
    }
  };

  try {
    emitProgress({
      phase: 'mounting',
      statusMessage: 'Mounting local video file without copying to RAM...',
      overallPercent: 4
    });

    try {
      await ffmpeg.createDir(mountDir);
    } catch {
      // Directory may already exist from a previous run
    }

    let effectiveInputPath = inputPath;
    const mountOk = await ffmpeg.mount(
      'WORKERFS',
      { blobs: [{ name: safeInputName, data: sourceVideo.file }] },
      mountDir
    );

    if (mountOk) {
      isMounted = true;
    } else {
      // Fallback only for small files (< 200 MB) to avoid browser OOM crash on 3-hour videos
      const MAX_MEMFS_FALLBACK_BYTES = 200 * 1024 * 1024;
      if (sourceVideo.file.size > MAX_MEMFS_FALLBACK_BYTES) {
        throw new Error(
          'Browser WORKERFS stream mounting is unavailable for this large file (>200 MB). Cannot safely process without exceeding browser memory limits.'
        );
      }
      const buffer = new Uint8Array(await sourceVideo.file.arrayBuffer());
      await ffmpeg.writeFile(safeInputName, buffer);
      usedMemfsFallback = true;
      effectiveInputPath = safeInputName;
    }

    // Process each segment strictly sequentially to keep RAM footprint bounded
    for (let i = 0; i < segments.length; i += 1) {
      if (signal?.aborted) {
        return { completedClips, cancelled: true };
      }

      const seg = segments[i];
      activeSegmentIndex = i;
      activeSegmentDuration = Math.max(0.5, seg.duration);
      recentLogs.length = 0;

      const outputFileName = `clip_out_${i}.${extension}`;

      emitProgress({
        phase: 'processing',
        statusMessage: `Splitting ${seg.name} (${seg.startFormatted} – ${seg.endFormatted})...`,
        currentClipIndex: i,
        currentClipNumber: seg.clipNumber,
        overallPercent: Math.max(5, Math.round((i / totalClips) * 100)),
        clipPercent: 0
      });

      const args = [
        '-ss',
        seg.startTime.toFixed(3),
        '-i',
        effectiveInputPath,
        '-t',
        seg.duration.toFixed(3),
        '-c',
        'copy',
        '-avoid_negative_ts',
        'make_zero'
      ];

      if (extension === 'mp4' || extension === 'mov') {
        args.push('-movflags', '+faststart');
      }

      args.push(outputFileName);

      let exitCode;
      try {
        exitCode = await ffmpeg.exec(args, -1, { signal });
      } catch (execErr) {
        if (signal?.aborted || execErr?.name === 'AbortError') {
          terminateFFmpeg();
          return { completedClips, cancelled: true };
        }
        throw execErr;
      }

      if (signal?.aborted) {
        try {
          await ffmpeg.deleteFile(outputFileName);
        } catch {
          // Ignore
        }
        return { completedClips, cancelled: true };
      }

      if (exitCode !== 0) {
        const tailLog = recentLogs.slice(-4).join(' | ');
        throw new Error(
          `Clip segmentation failed on ${seg.name} (FFmpeg exit code ${exitCode}). ${
            tailLog
              ? `Details: ${tailLog}`
              : 'The video codec or container may not support stream-copy splitting.'
          }`
        );
      }

      emitProgress({
        phase: 'saving',
        statusMessage: `Saving ${seg.name} to browser storage...`,
        currentClipIndex: i,
        currentClipNumber: seg.clipNumber,
        overallPercent: Math.round(((i + 0.85) / totalClips) * 100),
        clipPercent: 90
      });

      // Read binary Uint8Array and immediately remove temp file from MEMFS
      const outputData = await ffmpeg.readFile(outputFileName);
      try {
        await ffmpeg.deleteFile(outputFileName);
      } catch {
        // Ignore deletion failure
      }

      if (!(outputData instanceof Uint8Array) || outputData.byteLength === 0) {
        throw new Error(
          `Generated ${seg.name} produced an empty file. The segment may fall beyond the video stream or use an incompatible codec.`
        );
      }

      const clipBlob = new Blob([outputData], { type: outputMimeType });

      // Generate clip thumbnail without blocking on failure
      let thumbnail = null;
      try {
        thumbnail = await generateVideoThumbnail(
          clipBlob,
          Math.min(0.5, Math.max(0.1, seg.duration / 3))
        );
      } catch {
        thumbnail = null;
      }

      // Persist immediately to IndexedDB so prior clips survive cancellation/interruption
      const savedClip = await saveClip({
        projectId,
        sourceVideoId: sourceVideo.id,
        name: seg.name,
        startTime: seg.startTime,
        endTime: seg.endTime,
        duration: seg.duration,
        blob: clipBlob,
        mimeType: outputMimeType,
        thumbnail,
        status: 'ready',
        metadata: {
          engine: 'ffmpeg-wasm',
          mode: 'stream-copy',
          fileName: seg.estimatedFileName,
          sourceFileName: sourceVideo.name,
          resolution: sourceVideo.resolution || null
        }
      });

      completedClips.push(savedClip);
      onClipComplete?.(savedClip, i);

      emitProgress({
        phase: 'processing',
        statusMessage: `Saved ${seg.name}`,
        currentClipIndex: i,
        currentClipNumber: seg.clipNumber,
        overallPercent: Math.round(((i + 1) / totalClips) * 100),
        clipPercent: 100
      });
    }

    return {
      completedClips,
      cancelled: false
    };
  } catch (err) {
    if (signal?.aborted || err?.name === 'AbortError') {
      terminateFFmpeg();
      return { completedClips, cancelled: true };
    }

    const msg = String(err?.message || err || 'Unknown video processing error.');
    if (/memory|OOM|out of memory|allocation/i.test(msg)) {
      terminateFFmpeg();
      return {
        completedClips,
        cancelled: false,
        failedAtClip: activeSegmentIndex + 1,
        error:
          'Browser memory limit exceeded during clip processing. Try closing other tabs or using shorter source segments.'
      };
    }

    return {
      completedClips,
      cancelled: false,
      failedAtClip: activeSegmentIndex + 1,
      error: msg
    };
  } finally {
    ffmpeg.off('log', handleLog);
    ffmpeg.off('progress', handleProgress);
    if (!signal?.aborted) {
      await cleanupWorkerMount();
    }
  }
};
