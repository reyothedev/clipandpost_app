/**
 * ClipAndPost — Browser Storage Quota & Persistence Utilities
 * Provides storage usage calculation, persistence requests, and quota checks.
 */

/**
 * Converts raw bytes into human-readable string (e.g., "14.2 MB", "1.2 GB").
 *
 * @param {number} bytes
 * @param {number} decimals
 * @returns {string}
 */
export const formatBytes = (bytes, decimals = 1) => {
  if (bytes === 0 || !Number.isFinite(bytes)) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i] || 'B'}`;
};

/**
 * Checks whether the browser StorageManager API is supported.
 * @returns {boolean}
 */
export const isStorageManagerSupported = () => {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.storage !== 'undefined' &&
    typeof navigator.storage.estimate === 'function'
  );
};

/**
 * Retrieves storage usage, quota limits, and persistence status from the browser.
 * Safe for Server-Side Rendering (SSR).
 *
 * @returns {Promise<{
 *   supported: boolean,
 *   usage: number,
 *   quota: number,
 *   availableBytes: number,
 *   usagePercent: number,
 *   usageFormatted: string,
 *   quotaFormatted: string,
 *   availableFormatted: string,
 *   isPersistent: boolean
 * }>}
 */
export const getStorageInfo = async () => {
  if (!isStorageManagerSupported()) {
    return {
      supported: false,
      usage: 0,
      quota: 0,
      availableBytes: 0,
      usagePercent: 0,
      usageFormatted: 'N/A',
      quotaFormatted: 'N/A',
      availableFormatted: 'N/A',
      isPersistent: false
    };
  }

  try {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage || 0;
    const quota = estimate.quota || 0;
    const availableBytes = Math.max(0, quota - usage);
    const usagePercent = quota > 0 ? parseFloat(((usage / quota) * 100).toFixed(1)) : 0;

    let isPersistent = false;
    if (typeof navigator.storage.persisted === 'function') {
      try {
        isPersistent = await navigator.storage.persisted();
      } catch {
        isPersistent = false;
      }
    }

    return {
      supported: true,
      usage,
      quota,
      availableBytes,
      usagePercent,
      usageFormatted: formatBytes(usage),
      quotaFormatted: formatBytes(quota),
      availableFormatted: formatBytes(availableBytes),
      isPersistent
    };
  } catch (err) {
    console.warn('[Storage Quota] Failed to obtain storage estimate:', err.message);
    return {
      supported: true,
      usage: 0,
      quota: 0,
      availableBytes: 0,
      usagePercent: 0,
      usageFormatted: 'Unknown',
      quotaFormatted: 'Unknown',
      availableFormatted: 'Unknown',
      isPersistent: false
    };
  }
};

/**
 * Requests that the browser grant persistent storage to prevent automatic eviction under storage pressure.
 * Safe for Server-Side Rendering (SSR).
 *
 * @returns {Promise<boolean>} True if persistent storage is granted or already active.
 */
export const requestPersistentStorage = async () => {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return false;
  }

  try {
    const isAlreadyPersisted =
      typeof navigator.storage.persisted === 'function' &&
      (await navigator.storage.persisted());

    if (isAlreadyPersisted) {
      return true;
    }

    return await navigator.storage.persist();
  } catch (err) {
    console.warn('[Storage Quota] Failed to request persistent storage:', err.message);
    return false;
  }
};

/**
 * Checks if sufficient storage space is available in the browser before saving large files.
 *
 * @param {number} requiredBytes - The file size in bytes to check
 * @returns {Promise<{
 *   available: boolean,
 *   requiredBytes: number,
 *   availableBytes: number,
 *   quota: number,
 *   usage: number,
 *   message?: string
 * }>}
 */
export const checkStorageAvailability = async (requiredBytes) => {
  if (!Number.isFinite(requiredBytes) || requiredBytes < 0) {
    throw new Error('requiredBytes must be a non-negative number.');
  }

  const storageInfo = await getStorageInfo();

  if (!storageInfo.supported) {
    // If StorageManager is not supported, allow operation and rely on IndexedDB quota error handlers
    return {
      available: true,
      requiredBytes,
      availableBytes: Infinity,
      quota: 0,
      usage: 0
    };
  }

  // Add a 10MB safety buffer
  const SAFETY_BUFFER = 10 * 1024 * 1024;
  const isAvailable = storageInfo.availableBytes >= requiredBytes + SAFETY_BUFFER;

  return {
    available: isAvailable,
    requiredBytes,
    availableBytes: storageInfo.availableBytes,
    quota: storageInfo.quota,
    usage: storageInfo.usage,
    message: isAvailable
      ? undefined
      : `Insufficient storage space. Need ${formatBytes(requiredBytes)}, but only ${storageInfo.availableFormatted} is available.`
  };
};
