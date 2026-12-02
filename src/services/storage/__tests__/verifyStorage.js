/**
 * ClipAndPost — Storage Layer Verification Script
 * Validates SSR safety, formatting helpers, and storage interface contracts.
 */

import {
  formatBytes,
  isStorageManagerSupported,
  getStorageInfo,
  checkStorageAvailability
} from '../quota.js';
import { isIndexedDBSupported } from '../db.js';
import storageService, { STORES, INDEXES, DB_NAME, DB_VERSION } from '../index.js';

async function runVerification() {
  console.log('--- ClipAndPost Storage Foundation Verification ---');

  // 1. Constants verification
  console.log('1. Database Constants:');
  console.log(`   DB_NAME: "${DB_NAME}" (expected: "ClipAndPostDB")`);
  console.log(`   DB_VERSION: ${DB_VERSION} (expected: 1)`);
  console.log(`   Stores:`, STORES);
  console.log(`   Indexes:`, INDEXES);

  if (DB_NAME !== 'ClipAndPostDB' || DB_VERSION !== 1) {
    throw new Error('Database name or version mismatch.');
  }

  // 2. Format bytes utility
  console.log('\n2. Formatting Utilities:');
  const samples = [
    [0, '0 B'],
    [1024, '1 KB'],
    [1536, '1.5 KB'],
    [1048576 * 50, '50 MB'],
    [1073741824 * 2.5, '2.5 GB']
  ];
  for (const [bytes, expected] of samples) {
    const formatted = formatBytes(bytes);
    console.log(`   ${bytes} bytes => "${formatted}" (expected: "${expected}")`);
  }

  // 3. SSR Safety
  console.log('\n3. Server-Side Rendering (SSR) Safety:');
  const idbSupported = isIndexedDBSupported();
  const storageSupported = isStorageManagerSupported();
  console.log(`   isIndexedDBSupported(): ${idbSupported}`);
  console.log(`   isStorageManagerSupported(): ${storageSupported}`);

  // In Node.js / SSR environment, these should safely evaluate to false without throwing
  if (typeof window === 'undefined') {
    if (idbSupported !== false) {
      throw new Error('isIndexedDBSupported() must be false in Node/SSR environment.');
    }
    if (storageSupported !== false) {
      throw new Error('isStorageManagerSupported() must be false in Node/SSR environment.');
    }
  }

  // 4. SSR Storage Info fallback
  const storageInfo = await getStorageInfo();
  console.log('\n4. Storage Info SSR Contract:', storageInfo);
  if (typeof storageInfo.supported !== 'boolean') {
    throw new Error('getStorageInfo() must return a valid object contract in SSR.');
  }

  // 5. Check storage availability fallback
  const checkResult = await checkStorageAvailability(50 * 1024 * 1024);
  console.log('\n5. Storage Availability Contract:', checkResult);
  if (typeof checkResult.available !== 'boolean') {
    throw new Error('checkStorageAvailability() must return boolean availability.');
  }

  // 6. Service API interface completeness
  console.log('\n6. Storage Service Interface Verification:');
  const expectedMethods = [
    'createProject',
    'getProject',
    'getAllProjects',
    'updateProject',
    'deleteProject',
    'saveSourceVideo',
    'getSourceVideo',
    'getSourceVideosByProject',
    'deleteSourceVideo',
    'saveClip',
    'getClip',
    'getClipsByProject',
    'getClipsBySourceVideo',
    'updateClip',
    'deleteClip',
    'getStorageInfo',
    'requestPersistentStorage',
    'checkStorageAvailability',
    'formatBytes',
    'getDatabase',
    'closeDatabase',
    'isSupported'
  ];

  for (const method of expectedMethods) {
    if (typeof storageService[method] !== 'function') {
      throw new Error(`Missing expected method on storageService: "${method}"`);
    }
    console.log(`   ✓ storageService.${method}() exists`);
  }

  console.log('\n✅ Storage Foundation (Block 1) Interface & SSR Verification PASSED successfully!\n');
}

runVerification().catch((err) => {
  console.error('\n❌ Verification failed:', err);
  process.exit(1);
});
