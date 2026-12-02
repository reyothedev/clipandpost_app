/**
 * ClipAndPost — Local-First Storage Foundation (Block 1)
 *
 * Central export facade for IndexedDB storage layer and storage quota utilities.
 * Handles Project metadata, raw Source Video blobs, and generated Video Clips
 * completely local-first in the user's browser without uploading files to the backend.
 */

// Database Configuration & Lifecycle Helpers
export {
  DB_NAME,
  DB_VERSION,
  STORES,
  INDEXES,
  isIndexedDBSupported,
  generateId,
  getDatabase,
  closeDatabase,
  runTransaction
} from './db.js';

// Storage Quota & Persistence Utilities
export {
  formatBytes,
  isStorageManagerSupported,
  getStorageInfo,
  requestPersistentStorage,
  checkStorageAvailability
} from './quota.js';

// Project Store Methods
export {
  createProject,
  getProject,
  getAllProjects,
  getHydratedProjects,
  updateProject,
  deleteProject,
  cleanupLocalProjectData
} from './projectStore.js';

// Source Video Store Methods
export {
  saveSourceVideo,
  getSourceVideo,
  getSourceVideosByProject,
  deleteSourceVideo
} from './sourceVideoStore.js';

// Clip Store Methods
export {
  saveClip,
  getClip,
  getClipsByProject,
  getClipsCountByProject,
  getClipsBySourceVideo,
  updateClip,
  deleteClip,
  deleteClipsByProject
} from './clipStore.js';

// Default export providing a unified storage service object
import * as dbModule from './db.js';
import * as quotaModule from './quota.js';
import * as projectStore from './projectStore.js';
import * as sourceVideoStore from './sourceVideoStore.js';
import * as clipStore from './clipStore.js';

const storageService = {
  // DB Lifecycle
  getDatabase: dbModule.getDatabase,
  closeDatabase: dbModule.closeDatabase,
  isSupported: dbModule.isIndexedDBSupported,

  // Projects
  createProject: projectStore.createProject,
  getProject: projectStore.getProject,
  getAllProjects: projectStore.getAllProjects,
  getHydratedProjects: projectStore.getHydratedProjects,
  updateProject: projectStore.updateProject,
  deleteProject: projectStore.deleteProject,
  cleanupLocalProjectData: projectStore.cleanupLocalProjectData,

  // Source Videos
  saveSourceVideo: sourceVideoStore.saveSourceVideo,
  getSourceVideo: sourceVideoStore.getSourceVideo,
  getSourceVideosByProject: sourceVideoStore.getSourceVideosByProject,
  deleteSourceVideo: sourceVideoStore.deleteSourceVideo,

  // Clips
  saveClip: clipStore.saveClip,
  getClip: clipStore.getClip,
  getClipsByProject: clipStore.getClipsByProject,
  getClipsCountByProject: clipStore.getClipsCountByProject,
  getClipsBySourceVideo: clipStore.getClipsBySourceVideo,
  updateClip: clipStore.updateClip,
  deleteClip: clipStore.deleteClip,
  deleteClipsByProject: clipStore.deleteClipsByProject,

  // Storage Quota & Persistence
  getStorageInfo: quotaModule.getStorageInfo,
  requestPersistentStorage: quotaModule.requestPersistentStorage,
  checkStorageAvailability: quotaModule.checkStorageAvailability,
  formatBytes: quotaModule.formatBytes
};

export default storageService;
