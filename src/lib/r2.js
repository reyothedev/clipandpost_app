import {
  S3Client,
  PutObjectCommand,
  HeadBucketCommand,
  ListBucketsCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let cachedR2Client = null;

/**
 * Checks whether Cloudflare R2 environment variables are configured.
 * @returns {boolean}
 */
export const isR2Configured = () => {
  return Boolean(
    (process.env.R2_ACCOUNT_ID || process.env.R2_ENDPOINT) &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  );
};

/**
 * Verifies whether the configured Cloudflare R2 bucket exists and is accessible.
 * @returns {Promise<{
 *   isConfigured: boolean,
 *   bucketExists: boolean,
 *   bucketName: string | null,
 *   availableBuckets?: string[],
 *   error?: string
 * }>}
 */
export const verifyR2Bucket = async () => {
  if (!isR2Configured()) {
    return {
      isConfigured: false,
      bucketExists: false,
      bucketName: process.env.R2_BUCKET_NAME || null,
      availableBuckets: [],
      error:
        'Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are missing in .env.local.'
    };
  }

  const bucketName = process.env.R2_BUCKET_NAME;

  try {
    const client = getR2Client();
    await client.send(new HeadBucketCommand({ Bucket: bucketName }));
    return {
      isConfigured: true,
      bucketExists: true,
      bucketName,
      availableBuckets: [],
      error: null
    };
  } catch (err) {
    const statusCode = err?.$metadata?.httpStatusCode;
    const errName = err?.name || '';

    let availableBuckets = [];
    try {
      const client = getR2Client();
      const listRes = await client.send(new ListBucketsCommand({}));
      availableBuckets = (listRes.Buckets || []).map((b) => b.Name).filter(Boolean);
    } catch {
      // ListBuckets may not be permitted by restricted API tokens
    }

    if (errName === 'NotFound' || statusCode === 404) {
      return {
        isConfigured: true,
        bucketExists: false,
        bucketName,
        availableBuckets,
        error: `Cloudflare R2 bucket "${bucketName}" does not exist in your Cloudflare account.${
          availableBuckets.length > 0
            ? ` Existing bucket(s) in this account: ${availableBuckets.join(', ')}.`
            : ''
        }`
      };
    }

    if (statusCode === 403 || errName === 'AccessDenied') {
      return {
        isConfigured: true,
        bucketExists: false,
        bucketName,
        availableBuckets,
        error: `Access denied to Cloudflare R2 bucket "${bucketName}". Please check your R2 API token permissions.`
      };
    }

    return {
      isConfigured: true,
      bucketExists: false,
      bucketName,
      availableBuckets,
      error: err.message || `Failed to verify Cloudflare R2 bucket "${bucketName}".`
    };
  }
};

/**
 * Initializes and returns a singleton S3Client configured for Cloudflare R2.
 * @returns {S3Client}
 */
export const getR2Client = () => {
  if (cachedR2Client) {
    return cachedR2Client;
  }

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const endpoint =
    process.env.R2_ENDPOINT ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : null);

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error(
      'Cloudflare R2 is not fully configured. Missing R2_ACCOUNT_ID/R2_ENDPOINT, R2_ACCESS_KEY_ID, or R2_SECRET_ACCESS_KEY in server environment.'
    );
  }

  cachedR2Client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId: accessKeyId.trim(),
      secretAccessKey: secretAccessKey.trim()
    }
  });

  return cachedR2Client;
};

/**
 * Builds a secure, sanitized object storage key following the pattern:
 * clipandpost/{userId}/{projectId}/{clipId}.mp4
 *
 * @param {string} userId
 * @param {string} projectId
 * @param {string} clipId
 * @returns {string}
 */
export const buildClipStorageKey = (userId, projectId, clipId) => {
  const sanitize = (val) => String(val || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeUser = sanitize(userId) || 'anonymous_user';
  const safeProject = sanitize(projectId) || 'default_project';
  const safeClip = sanitize(clipId) || 'clip';
  return `clipandpost/${safeUser}/${safeProject}/${safeClip}.mp4`;
};

/**
 * Builds a secure, sanitized object storage key for a shared schedule thumbnail:
 * clipandpost/{userId}/{projectId}/thumbnails/cover_{timestamp}.{ext}
 *
 * @param {string} userId
 * @param {string} projectId
 * @param {string} [ext='jpg']
 * @returns {string}
 */
export const buildThumbnailStorageKey = (userId, projectId, ext = 'jpg') => {
  const sanitize = (val) => String(val || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeUser = sanitize(userId) || 'anonymous_user';
  const safeProject = sanitize(projectId) || 'default_project';
  const cleanExt = String(ext || 'jpg').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg';
  return `clipandpost/${safeUser}/${safeProject}/thumbnails/cover_${Date.now()}.${cleanExt}`;
};

/**
 * Resolves a Cloudflare R2 storage key to a public URL.
 * @param {string} storageKey
 * @returns {string|null}
 */
export const getR2PublicUrl = (storageKey) => {
  if (!storageKey) return null;
  const baseUrl =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    'https://pub-8b315ef3f1df45c59435035c3f2cd82a.r2.dev';
  const cleanKey = String(storageKey).replace(/^\/+/, '');
  return `${baseUrl.replace(/\/+$/, '')}/${cleanKey}`;
};

/**
 * Generates a short-lived presigned PUT URL for browser-direct upload to Cloudflare R2.
 *
 * @param {{
 *   userId: string,
 *   projectId: string,
 *   clipId?: string,
 *   storageKey?: string,
 *   mimeType?: string,
 *   expiresIn?: number
 * }} options
 * @returns {Promise<{
 *   isConfigured: boolean,
 *   storageKey: string,
 *   uploadUrl: string | null,
 *   bucket?: string,
 *   method?: string,
 *   headers?: Record<string, string>,
 *   error?: string
 * }>}
 */
export const generatePresignedPutUrl = async ({
  userId,
  projectId,
  clipId,
  storageKey: customStorageKey,
  mimeType = 'video/mp4',
  expiresIn = 900 // 15 minutes
}) => {
  const storageKey =
    customStorageKey || buildClipStorageKey(userId, projectId, clipId);

  if (!isR2Configured()) {
    return {
      isConfigured: false,
      storageKey,
      uploadUrl: null,
      error:
        'Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are not configured in server environment.'
    };
  }

  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      ContentType: mimeType
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn });

    return {
      isConfigured: true,
      storageKey,
      uploadUrl,
      bucket,
      method: 'PUT',
      headers: {
        'Content-Type': mimeType
      }
    };
  } catch (err) {
    return {
      isConfigured: true,
      storageKey,
      uploadUrl: null,
      error: err.message || 'Failed to generate R2 presigned upload URL.'
    };
  }
};

/**
 * Deletes a single object from Cloudflare R2 by its key.
 *
 * @param {string} storageKey
 * @returns {Promise<{ success: boolean, key: string, error?: string }>}
 */
export const deleteR2Object = async (storageKey) => {
  if (!storageKey) return { success: false, error: 'Storage key is required.' };
  if (!isR2Configured()) return { success: false, error: 'Cloudflare R2 is not configured.' };

  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME;

    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: storageKey
      })
    );

    return { success: true, key: storageKey };
  } catch (err) {
    console.error(`[deleteR2Object] Failed to delete object ${storageKey}:`, err);
    return { success: false, key: storageKey, error: err.message };
  }
};

/**
 * Deletes all files in Cloudflare R2 associated with a given project.
 * Queries objects under the prefix 'clipandpost/{userId}/{projectId}/' and deletes them.
 *
 * @param {string} userId
 * @param {string} projectId
 * @param {string[]} [additionalKeys=[]]
 * @returns {Promise<{ success: boolean, deletedCount: number, error?: string }>}
 */
export const deleteProjectR2Files = async (userId, projectId, additionalKeys = []) => {
  if (!projectId) return { success: false, error: 'Project ID is required.' };
  if (!isR2Configured()) return { success: false, deletedCount: 0, error: 'R2 not configured.' };

  const sanitize = (val) => String(val || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeUser = sanitize(userId) || '00000000-0000-0000-0000-000000000001';
  const safeProject = sanitize(projectId);
  const prefix = `clipandpost/${safeUser}/${safeProject}/`;

  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME;

    const keysToDelete = new Set();

    // 1. List objects under project folder prefix
    let continuationToken = undefined;
    do {
      const listRes = await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: prefix,
          ContinuationToken: continuationToken
        })
      );

      for (const obj of listRes.Contents || []) {
        if (obj.Key) keysToDelete.add(obj.Key);
      }

      continuationToken = listRes.NextContinuationToken;
    } while (continuationToken);

    // 2. Also add any explicitly specified keys
    for (const key of additionalKeys || []) {
      if (typeof key === 'string' && key.trim()) {
        keysToDelete.add(key.trim());
      }
    }

    if (keysToDelete.size === 0) {
      return { success: true, deletedCount: 0 };
    }

    // 3. Batch delete objects in chunks of up to 1000
    const keyArray = Array.from(keysToDelete);
    let totalDeleted = 0;
    const chunkSize = 1000;

    for (let i = 0; i < keyArray.length; i += chunkSize) {
      const chunk = keyArray.slice(i, i + chunkSize).map((k) => ({ Key: k }));
      await client.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: {
            Objects: chunk,
            Quiet: true
          }
        })
      );
      totalDeleted += chunk.length;
    }

    return { success: true, deletedCount: totalDeleted };
  } catch (err) {
    console.error(`[deleteProjectR2Files] Error deleting files for project ${projectId}:`, err);
    return { success: false, deletedCount: 0, error: err.message };
  }
};
