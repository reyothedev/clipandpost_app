/**
 * ClipAndPost — IndexedDB Storage Layer (Database Foundation)
 * Database configuration, upgrade lifecycle, and transaction helpers.
 */

export const DB_NAME = 'ClipAndPostDB';
export const DB_VERSION = 1;

export const STORES = {
  PROJECTS: 'projects',
  SOURCE_VIDEOS: 'sourceVideos',
  CLIPS: 'clips'
};

export const INDEXES = {
  SOURCE_VIDEOS_BY_PROJECT: 'by_projectId',
  CLIPS_BY_PROJECT: 'by_projectId',
  CLIPS_BY_SOURCE_VIDEO: 'by_sourceVideoId'
};

/**
 * Checks whether the environment supports browser IndexedDB APIs (SSR safe).
 * @returns {boolean}
 */
export const isIndexedDBSupported = () => {
  return (
    typeof window !== 'undefined' &&
    typeof indexedDB !== 'undefined' &&
    indexedDB !== null
  );
};

/**
 * Generates a unique UUID string safe for browser environments.
 * @returns {string}
 */
export const generateId = () => {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  // Fallback RFC4122 v4 UUID generator
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

/**
 * Database connection cache singleton.
 * @type {IDBDatabase | null}
 */
let dbInstance = null;

/**
 * Opens and initializes the ClipAndPost IndexedDB database.
 * Handles schema definition and upgrade migrations.
 *
 * @returns {Promise<IDBDatabase>}
 */
export const getDatabase = () => {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBSupported()) {
      return reject(
        new Error(
          'IndexedDB is not supported or is being accessed in a Server-Side Rendering (SSR) context.'
        )
      );
    }

    if (dbInstance) {
      return resolve(dbInstance);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 1. Store: projects
      if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
        const projectStore = db.createObjectStore(STORES.PROJECTS, {
          keyPath: 'id'
        });
        projectStore.createIndex('createdAt', 'createdAt', { unique: false });
        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // 2. Store: sourceVideos
      if (!db.objectStoreNames.contains(STORES.SOURCE_VIDEOS)) {
        const videoStore = db.createObjectStore(STORES.SOURCE_VIDEOS, {
          keyPath: 'id'
        });
        videoStore.createIndex(
          INDEXES.SOURCE_VIDEOS_BY_PROJECT,
          'projectId',
          { unique: false }
        );
        videoStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // 3. Store: clips
      if (!db.objectStoreNames.contains(STORES.CLIPS)) {
        const clipStore = db.createObjectStore(STORES.CLIPS, {
          keyPath: 'id'
        });
        clipStore.createIndex(
          INDEXES.CLIPS_BY_PROJECT,
          'projectId',
          { unique: false }
        );
        clipStore.createIndex(
          INDEXES.CLIPS_BY_SOURCE_VIDEO,
          'sourceVideoId',
          { unique: false }
        );
        clipStore.createIndex('createdAt', 'createdAt', { unique: false });
        clipStore.createIndex('status', 'status', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;

      // Reset instance reference if connection is closed externally
      dbInstance.onclose = () => {
        dbInstance = null;
      };

      dbInstance.onversionchange = () => {
        dbInstance.close();
        dbInstance = null;
      };

      resolve(dbInstance);
    };

    request.onerror = (event) => {
      reject(
        new Error(
          `Failed to open IndexedDB '${DB_NAME}': ${event.target.error?.message || 'Unknown error'}`
        )
      );
    };

    request.onblocked = () => {
      console.warn(
        `[IndexedDB] Database upgrade for '${DB_NAME}' blocked by active connections.`
      );
    };
  });
};

/**
 * Closes the cached database connection. Useful for cleanup or testing.
 */
export const closeDatabase = () => {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
};

/**
 * Executes an operation inside an IndexedDB transaction with standardized Promise handling.
 *
 * @template T
 * @param {string | string[]} storeNames - Object store name(s)
 * @param {'readonly' | 'readwrite'} mode - Transaction mode
 * @param {(transaction: IDBTransaction, stores: Record<string, IDBObjectStore>) => Promise<T>} operation
 * @returns {Promise<T>}
 */
export const runTransaction = async (storeNames, mode, operation) => {
  const db = await getDatabase();
  const normalizedNames = Array.isArray(storeNames) ? storeNames : [storeNames];

  return new Promise((resolve, reject) => {
    let transaction;
    try {
      transaction = db.transaction(normalizedNames, mode);
    } catch (err) {
      return reject(
        new Error(`Failed to start IndexedDB transaction: ${err.message}`)
      );
    }

    const storesMap = {};
    for (const name of normalizedNames) {
      storesMap[name] = transaction.objectStore(name);
    }

    let result;
    let opDone = false;
    let txDone = false;

    const maybeResolve = () => {
      if (opDone && txDone) {
        resolve(result);
      }
    };

    transaction.onabort = (event) => {
      const error = event.target?.error;
      if (error && error.name === 'QuotaExceededError') {
        reject(
          new Error(
            'Browser storage quota exceeded. Please free up space or delete older projects/clips.'
          )
        );
      } else {
        reject(error || new Error('IndexedDB transaction was aborted.'));
      }
    };

    transaction.onerror = (event) => {
      const error = event.target?.error;
      reject(error || new Error('IndexedDB transaction encountered an error.'));
    };

    transaction.oncomplete = () => {
      txDone = true;
      maybeResolve();
    };

    // Execute user operation
    Promise.resolve()
      .then(() => operation(transaction, storesMap))
      .then((opResult) => {
        result = opResult;
        opDone = true;
        maybeResolve();
      })
      .catch((opError) => {
        try {
          transaction.abort();
        } catch {
          // Transaction might already be inactive
        }
        reject(opError);
      });
  });
};

/**
 * Promisifies an IDBRequest.
 * @template T
 * @param {IDBRequest<T>} request
 * @returns {Promise<T>}
 */
export const promisifyRequest = (request) => {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};
