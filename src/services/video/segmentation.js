/**
 * ClipAndPost — Video Segmentation Calculator
 * Pure utility for calculating sequential clip boundaries and preview metadata.
 */

import { formatDuration } from './metadata.js';

export const CLIP_DURATION_OPTIONS = [
  { id: '1m', label: '1 minute', sublabel: '60 seconds', seconds: 60 },
  { id: '2m', label: '2 minutes', sublabel: '120 seconds', seconds: 120 },
  { id: '3m', label: '3 minutes', sublabel: '180 seconds', seconds: 180 }
];

export const CLIP_PRESETS = [
  { id: '30s', label: '30s', description: '30 seconds', seconds: 30 },
  { id: '60s', label: '60s', description: '60 seconds', seconds: 60 },
  { id: '90s', label: '90s', description: '90 seconds', seconds: 90 }
];

export const MIN_CLIP_DURATION_SECONDS = 3;

/**
 * Formats seconds into a concise readable duration label (e.g., "60 sec", "45 sec", "1m 30s").
 *
 * @param {number} seconds
 * @returns {string}
 */
export const formatSegmentDurationLabel = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 sec';
  const rounded = Math.round(seconds * 10) / 10;
  if (rounded < 60) {
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} sec`;
  }
  const mins = Math.floor(rounded / 60);
  const secs = Math.round(rounded % 60);
  if (secs === 0) return `${mins * 60} sec (${mins}m)`;
  return `${mins}m ${secs}s`;
};

/**
 * Extracts extension and sanitized base name from a source video filename.
 *
 * @param {string} fileName
 * @param {string} [mimeType]
 * @returns {{ baseName: string, extension: string }}
 */
export const getFileNamingParts = (fileName = 'video.mp4', mimeType = '') => {
  const lower = String(fileName).toLowerCase();
  let extension = 'mp4';

  if (lower.endsWith('.webm') || mimeType === 'video/webm') {
    extension = 'webm';
  } else if (lower.endsWith('.mov') || mimeType === 'video/quicktime') {
    extension = 'mov';
  } else if (lower.endsWith('.mp4') || mimeType === 'video/mp4') {
    extension = 'mp4';
  }

  const rawBase = String(fileName).replace(/\.[^/.]+$/, '');
  const baseName = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'video';

  return { baseName, extension };
};

/**
 * Calculates sequential clip segments for a source video duration.
 * Remainder footage at the end is preserved as a shorter final clip.
 *
 * @param {{
 *   duration: number,
 *   segmentDurationSeconds: number,
 *   sourceFileName?: string,
 *   mimeType?: string,
 *   startingClipNumber?: number
 * }} params
 * @returns {{
 *   segments: Array<{
 *     index: number,
 *     clipNumber: number,
 *     clipLabel: string,
 *     name: string,
 *     startTime: number,
 *     endTime: number,
 *     duration: number,
 *     startFormatted: string,
 *     endFormatted: string,
 *     durationLabel: string,
 *     estimatedFileName: string,
 *     isRemainder: boolean
 *   }>,
 *   totalDuration: number,
 *   segmentDurationSeconds: number,
 *   hasRemainder: boolean
 * }}
 */
export const calculateSegments = ({
  duration,
  segmentDurationSeconds,
  sourceFileName = 'video.mp4',
  mimeType = 'video/mp4',
  startingClipNumber = 1,
  trimStart = 0,
  trimEnd = null
}) => {
  if (!Number.isFinite(duration) || duration <= 0) {
    return {
      segments: [],
      totalDuration: 0,
      segmentDurationSeconds: Number(segmentDurationSeconds) || 60,
      hasRemainder: false
    };
  }

  const targetSec = Number(segmentDurationSeconds);
  if (!Number.isFinite(targetSec) || targetSec < MIN_CLIP_DURATION_SECONDS) {
    return {
      segments: [],
      totalDuration: duration,
      segmentDurationSeconds: targetSec || 0,
      hasRemainder: false
    };
  }

  const effectiveStart = Math.max(
    0,
    Number.isFinite(Number(trimStart)) ? Number(trimStart) : 0
  );
  const effectiveEnd = Math.min(
    duration,
    typeof trimEnd === 'number' && Number.isFinite(trimEnd) && trimEnd > effectiveStart
      ? trimEnd
      : duration
  );
  const effectiveDuration = effectiveEnd - effectiveStart;

  if (effectiveDuration <= 0) {
    return {
      segments: [],
      totalDuration: 0,
      segmentDurationSeconds: targetSec,
      hasRemainder: false
    };
  }

  const { baseName, extension } = getFileNamingParts(sourceFileName, mimeType);
  const segments = [];
  const EPSILON = 0.05; // Ignore sub-50ms floating-point dust

  let cursor = effectiveStart;
  let index = 0;

  while (cursor + EPSILON < effectiveEnd) {
    const rawEnd = cursor + targetSec;
    const endTime = rawEnd >= effectiveEnd - EPSILON ? effectiveEnd : rawEnd;
    const segDuration = Math.max(0, endTime - cursor);

    if (segDuration <= EPSILON) break;

    const clipNumber = startingClipNumber + index;
    const padWidth = Math.max(
      2,
      String(startingClipNumber + Math.ceil(effectiveDuration / targetSec)).length
    );
    const clipLabel = String(clipNumber).padStart(padWidth, '0');
    const isRemainder = segDuration < targetSec - 0.5;

    segments.push({
      index,
      clipNumber,
      clipLabel,
      name: `Clip ${clipLabel}`,
      startTime: Number(cursor.toFixed(3)),
      endTime: Number(endTime.toFixed(3)),
      duration: Number(segDuration.toFixed(3)),
      startFormatted: formatDuration(cursor),
      endFormatted: formatDuration(endTime),
      durationLabel: formatSegmentDurationLabel(segDuration),
      estimatedFileName: `clip_${clipLabel}_${baseName}.${extension}`,
      isRemainder
    });

    cursor = endTime;
    index += 1;
  }

  return {
    segments,
    totalDuration: Number(effectiveDuration.toFixed(3)),
    sourceDuration: duration,
    trimStart: effectiveStart,
    trimEnd: effectiveEnd,
    segmentDurationSeconds: targetSec,
    hasRemainder: segments.some((s) => s.isRemainder)
  };
};
