/**
 * ClipAndPost — Browser-Native Video Metadata & Thumbnail Utilities
 * Extracts duration, resolution, dimensions, and canvas-rendered thumbnails client-side.
 */

/**
 * Formats a duration in seconds into standard HH:MM:SS or MM:SS format.
 *
 * @param {number} totalSeconds
 * @returns {string} Formatted duration (e.g., "01:24:15" or "04:30")
 */
export const formatDuration = (totalSeconds) => {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const pad = (num) => String(num).padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Parses duration string (HH:MM:SS, MM:SS, or SS) into seconds.
 *
 * @param {string} str
 * @returns {number | null}
 */
export const parseDuration = (str) => {
  if (!str || typeof str !== 'string') return null;
  const parts = str.trim().split(':').map((p) => Number(p));
  if (parts.some((p) => !Number.isFinite(p) || p < 0)) return null;

  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
};

/**
 * Maximum supported video duration in seconds (3 hours).
 */
export const MAX_VIDEO_DURATION_SECONDS = 3 * 60 * 60; // 10,800 seconds

/**
 * Supported video MIME types and file extensions.
 */
export const SUPPORTED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime', // .mov
  'video/webm'
];

export const SUPPORTED_VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm'];

/**
 * Validates a video file for MIME type, extension, and non-empty size.
 *
 * @param {File | Blob} file
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateVideoFile = (file) => {
  if (!file) {
    return { valid: false, error: 'No video file provided.' };
  }

  if (typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }

  const name = file.name || '';
  const lowerName = name.toLowerCase();
  const type = file.type || '';

  const hasSupportedExt = SUPPORTED_VIDEO_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasSupportedMime = SUPPORTED_VIDEO_TYPES.includes(type.toLowerCase());

  if (!hasSupportedExt && !hasSupportedMime) {
    return {
      valid: false,
      error: `Unsupported format (${type || 'unknown'}). Please import an MP4, MOV, or WebM video.`
    };
  }

  return { valid: true };
};

/**
 * Extracts metadata (duration, width, height, resolution) from a local File or Blob using HTMLVideoElement.
 * Safe for client-side browser execution.
 *
 * @param {File | Blob} fileOrBlob
 * @returns {Promise<{
 *   duration: number,
 *   formattedDuration: string,
 *   width: number,
 *   height: number,
 *   resolution: string,
 *   aspectRatio: string | null
 * }>}
 */
export const extractVideoMetadata = (fileOrBlob) => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return reject(new Error('extractVideoMetadata can only run in the browser.'));
    }

    const url = URL.createObjectURL(fileOrBlob);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    // Timeout safety in case video metadata never fires (e.g. corrupt header)
    const timeout = setTimeout(() => {
      URL.revokeObjectURL(url);
      reject(new Error('Timed out reading video metadata. The file may be corrupt or encoded in an unsupported codec.'));
    }, 15000);

    video.onloadedmetadata = () => {
      clearTimeout(timeout);
      const duration = video.duration || 0;
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;

      URL.revokeObjectURL(url);

      if (duration > MAX_VIDEO_DURATION_SECONDS) {
        return reject(
          new Error(
            `Video exceeds the 3-hour duration limit (duration: ${formatDuration(duration)}). Please select a video under 3 hours.`
          )
        );
      }

      let resolution = 'Unknown';
      if (width > 0 && height > 0) {
        let tag = '';
        if (height >= 2160 || width >= 3840) tag = ' (4K)';
        else if (height >= 1440 || width >= 2560) tag = ' (2K)';
        else if (height >= 1080 || width >= 1920) tag = ' (1080p)';
        else if (height >= 720 || width >= 1280) tag = ' (720p)';
        else if (height >= 480) tag = ' (480p)';
        resolution = `${width}x${height}${tag}`;
      }

      resolve({
        duration,
        formattedDuration: formatDuration(duration),
        width,
        height,
        resolution,
        aspectRatio: width && height ? (width / height).toFixed(2) : null
      });
    };

    video.onerror = () => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      reject(
        new Error(
          'Failed to load video metadata. Please verify that this video plays properly and uses standard H.264/H.265/VP9 codecs.'
        )
      );
    };

    video.src = url;
  });
};

/**
 * Extracts a representative thumbnail image (as a Blob) from a local video File or Blob.
 *
 * @param {File | Blob} fileOrBlob
 * @param {number} [timeSeconds=1.0] - Seek time in seconds
 * @returns {Promise<Blob | null>}
 */
export const generateVideoThumbnail = (fileOrBlob, timeSeconds = 1.0) => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return resolve(null);
    }

    const url = URL.createObjectURL(fileOrBlob);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    const timeout = setTimeout(() => {
      URL.revokeObjectURL(url);
      resolve(null);
    }, 10000);

    video.onloadeddata = () => {
      const targetTime = Math.min(
        timeSeconds,
        (video.duration && video.duration > 2) ? video.duration / 3 : 0.5
      );
      video.currentTime = targetTime;
    };

    video.onseeked = () => {
      clearTimeout(timeout);
      try {
        const maxWidth = 480;
        const width = video.videoWidth || maxWidth;
        const height = video.videoHeight || 270;
        const scale = Math.min(1, maxWidth / width);

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            resolve(blob);
          },
          'image/jpeg',
          0.82
        );
      } catch (err) {
        console.warn('[Video Metadata] Canvas thumbnail generation error:', err.message);
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };

    video.onerror = () => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      resolve(null);
    };

    video.src = url;
  });
};
