/**
 * ClipAndPost — In-Memory IndexedDB Operations Test
 * Tests CRUD operations, indexing, and cascade deletions without external dependencies.
 */

class MockRequest {
  constructor() {
    this._onsuccess = null;
    this._onerror = null;
    this.result = undefined;
    this.error = null;
    this._completed = false;
  }

  get onsuccess() {
    return this._onsuccess;
  }

  set onsuccess(fn) {
    this._onsuccess = fn;
    if (this._completed && this.error === null && fn) {
      queueMicrotask(() => fn({ target: this }));
    }
  }

  get onerror() {
    return this._onerror;
  }

  set onerror(fn) {
    this._onerror = fn;
    if (this._completed && this.error !== null && fn) {
      queueMicrotask(() => fn({ target: this }));
    }
  }

  _finish(result, error = null, tx = null) {
    this._completed = true;
    this.result = result;
    this.error = error;

    queueMicrotask(() => {
      if (error && this._onerror) {
        this._onerror({ target: this });
      } else if (!error && this._onsuccess) {
        this._onsuccess({ target: this });
      }

      if (tx) {
        tx._onRequestDone();
      }
    });
  }
}

class MockIndex {
  constructor(store, keyPath) {
    this.store = store;
    this.keyPath = keyPath;
  }

  getAll(query, tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      const results = [];
      for (const item of this.store.data.values()) {
        if (item[this.keyPath] === query) {
          results.push(structuredClone(item));
        }
      }
      req._finish(results, null, tx);
    });

    return req;
  }
}

class MockObjectStore {
  constructor(name, options = {}) {
    this.name = name;
    this.keyPath = options.keyPath || 'id';
    this.data = new Map();
    this.indexes = new Map();
  }

  createIndex(indexName, keyPath) {
    const index = new MockIndex(this, keyPath);
    this.indexes.set(indexName, index);
    return index;
  }

  index(indexName) {
    const idx = this.indexes.get(indexName);
    if (!idx) throw new Error(`Index '${indexName}' not found on store '${this.name}'`);
    return idx;
  }

  add(value, tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      const key = value[this.keyPath];
      if (this.data.has(key)) {
        req._finish(undefined, new Error(`Key '${key}' already exists in store '${this.name}'`), tx);
      } else {
        this.data.set(key, structuredClone(value));
        req._finish(key, null, tx);
      }
    });

    return req;
  }

  put(value, tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      const key = value[this.keyPath];
      this.data.set(key, structuredClone(value));
      req._finish(key, null, tx);
    });

    return req;
  }

  get(key, tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      const item = this.data.get(key);
      req._finish(item ? structuredClone(item) : undefined, null, tx);
    });

    return req;
  }

  getAll(tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      const items = Array.from(this.data.values()).map((v) => structuredClone(v));
      req._finish(items, null, tx);
    });

    return req;
  }

  delete(key, tx = null) {
    const req = new MockRequest();
    if (tx) tx._onRequestStart();

    queueMicrotask(() => {
      this.data.delete(key);
      req._finish(undefined, null, tx);
    });

    return req;
  }
}

class MockIDBTransaction {
  constructor(db, storeNames, mode) {
    this.db = db;
    this.storeNames = storeNames;
    this.mode = mode;
    this.oncomplete = null;
    this.onerror = null;
    this.onabort = null;
    this.activeRequests = 0;
    this.closed = false;
  }

  _onRequestStart() {
    this.activeRequests++;
  }

  _onRequestDone() {
    this.activeRequests--;
    if (this.activeRequests <= 0 && !this.closed) {
      this.closed = true;
      queueMicrotask(() => {
        if (this.oncomplete) this.oncomplete();
      });
    }
  }

  objectStore(name) {
    const store = this.db.stores.get(name);
    if (!store) throw new Error(`ObjectStore '${name}' does not exist.`);

    return {
      add: (val) => store.add(val, this),
      put: (val) => store.put(val, this),
      get: (key) => store.get(key, this),
      getAll: () => store.getAll(this),
      delete: (key) => store.delete(key, this),
      index: (idxName) => {
        const idx = store.index(idxName);
        return {
          getAll: (query) => idx.getAll(query, this)
        };
      }
    };
  }

  abort() {
    this.closed = true;
    if (this.onabort) this.onabort({ target: { error: new Error('Transaction aborted.') } });
  }
}

class MockIDBDatabase {
  constructor(name, version) {
    this.name = name;
    this.version = version;
    this.stores = new Map();
    this.objectStoreNames = {
      contains: (name) => this.stores.has(name)
    };
  }

  createObjectStore(name, options) {
    const store = new MockObjectStore(name, options);
    this.stores.set(name, store);
    return store;
  }

  transaction(storeNames, mode) {
    return new MockIDBTransaction(this, storeNames, mode);
  }

  close() {}
}

// Set up globals to simulate browser environment
const mockDb = new MockIDBDatabase('ClipAndPostDB', 1);

globalThis.window = globalThis;
globalThis.indexedDB = {
  open: (name, version) => {
    const req = new MockRequest();

    queueMicrotask(() => {
      if (req.onupgradeneeded) {
        req.onupgradeneeded({ target: { result: mockDb } });
      }
      queueMicrotask(() => {
        req._finish(mockDb);
      });
    });

    return req;
  }
};

// Import storage modules after setting up mock environment
const {
  createProject,
  getProject,
  getAllProjects,
  updateProject,
  deleteProject,
  saveSourceVideo,
  getSourceVideo,
  getSourceVideosByProject,
  deleteSourceVideo,
  saveClip,
  getClip,
  getClipsByProject,
  getClipsBySourceVideo,
  updateClip,
  deleteClip
} = await import('../index.js');

async function testOperations() {
  console.log('--- Running In-Memory IndexedDB Operations Test ---');

  // 1. Create Project
  console.log('1. Creating project...');
  const project = await createProject({ name: 'Tech Talk Ep. 1' });
  console.log(`   ✓ Created project with ID: ${project.id}, Name: "${project.name}"`);
  if (!project.id || project.name !== 'Tech Talk Ep. 1') throw new Error('Create project failed.');

  // 2. Get Project
  console.log('2. Fetching project by ID...');
  const fetched = await getProject(project.id);
  console.log(`   ✓ Fetched project: "${fetched.name}"`);
  if (fetched.id !== project.id) throw new Error('Get project failed.');

  // 3. Update Project
  console.log('3. Updating project...');
  const updated = await updateProject(project.id, { name: 'Tech Talk Ep. 1 (Updated)' });
  console.log(`   ✓ Updated project name: "${updated.name}"`);
  if (updated.name !== 'Tech Talk Ep. 1 (Updated)') throw new Error('Update project failed.');

  // 4. Save Source Video (using mock Blob)
  console.log('4. Saving source video...');
  const fakeVideoBlob = new Blob(['sample-video-binary-data'], { type: 'video/mp4' });
  const sourceVideo = await saveSourceVideo(project.id, fakeVideoBlob, {
    name: 'raw_talk.mp4',
    duration: 120
  });
  console.log(`   ✓ Saved source video with ID: ${sourceVideo.id}, Size: ${sourceVideo.size} bytes`);
  if (sourceVideo.projectId !== project.id || sourceVideo.size !== fakeVideoBlob.size) {
    throw new Error('Save source video failed.');
  }

  // 5. Get Source Video & by Project
  console.log('5. Querying source videos by project...');
  const projectVideos = await getSourceVideosByProject(project.id);
  console.log(`   ✓ Found ${projectVideos.length} source video(s) for project`);
  if (projectVideos.length !== 1 || projectVideos[0].id !== sourceVideo.id) {
    throw new Error('Get source videos by project failed.');
  }

  // 6. Save Clips
  console.log('6. Saving clips...');
  const fakeClipBlob = new Blob(['clip-bytes-chunk'], { type: 'video/mp4' });
  const fakeThumbBlob = new Blob(['thumb-bytes'], { type: 'image/jpeg' });

  const clip1 = await saveClip({
    projectId: project.id,
    sourceVideoId: sourceVideo.id,
    name: 'Highlight Clip 1',
    startTime: 0,
    endTime: 30,
    blob: fakeClipBlob,
    thumbnail: fakeThumbBlob,
    status: 'ready'
  });
  console.log(`   ✓ Saved Clip 1 with ID: ${clip1.id}, Name: "${clip1.name}"`);

  const clip2 = await saveClip({
    projectId: project.id,
    sourceVideoId: sourceVideo.id,
    name: 'Highlight Clip 2',
    startTime: 30,
    endTime: 60,
    blob: fakeClipBlob,
    status: 'ready'
  });
  console.log(`   ✓ Saved Clip 2 with ID: ${clip2.id}, Name: "${clip2.name}"`);

  // 7. Query Clips by Project & Source Video
  console.log('7. Querying clips by project and source video...');
  const projectClips = await getClipsByProject(project.id);
  console.log(`   ✓ Found ${projectClips.length} clips for project`);
  if (projectClips.length !== 2) throw new Error('Get clips by project failed.');

  const videoClips = await getClipsBySourceVideo(sourceVideo.id);
  console.log(`   ✓ Found ${videoClips.length} clips for source video`);
  if (videoClips.length !== 2) throw new Error('Get clips by source video failed.');

  // 8. Update Clip
  console.log('8. Updating clip...');
  const updatedClip = await updateClip(clip1.id, { status: 'published', name: 'Viral Reel' });
  console.log(`   ✓ Updated clip status: "${updatedClip.status}", Name: "${updatedClip.name}"`);
  if (updatedClip.status !== 'published' || updatedClip.name !== 'Viral Reel') {
    throw new Error('Update clip failed.');
  }

  // 9. Cascade Delete Source Video
  console.log('9. Deleting source video (verifying cascade deletion of its clips)...');
  await deleteSourceVideo(sourceVideo.id);
  const remainingClips = await getClipsBySourceVideo(sourceVideo.id);
  const checkVideo = await getSourceVideo(sourceVideo.id);
  console.log(`   ✓ Source video deleted: ${checkVideo === null}`);
  console.log(`   ✓ Associated clips deleted: ${remainingClips.length === 0}`);
  if (checkVideo !== null || remainingClips.length !== 0) {
    throw new Error('Cascade deletion of source video failed.');
  }

  // 10. Cascade Delete Project
  console.log('10. Deleting project (verifying cascade deletion of all project data)...');
  await deleteProject(project.id);
  const checkProject = await getProject(project.id);
  const allProjects = await getAllProjects();
  console.log(`   ✓ Project deleted: ${checkProject === null}`);
  console.log(`   ✓ Total remaining projects: ${allProjects.length}`);
  if (checkProject !== null) throw new Error('Delete project failed.');

  // 11. Sequential Clip Renumbering After Deletion
  console.log('11. Testing clip deletion & sequential renumbering persistence...');
  const renumProject = await createProject({ name: 'Renumber Test Project' });
  const renumVideo = await saveSourceVideo(renumProject.id, fakeVideoBlob, {
    name: 'source.mp4',
    duration: 300
  });

  const c1 = await saveClip({
    projectId: renumProject.id,
    sourceVideoId: renumVideo.id,
    name: 'Clip 01',
    startTime: 0,
    endTime: 60,
    blob: fakeClipBlob
  });
  const c2 = await saveClip({
    projectId: renumProject.id,
    sourceVideoId: renumVideo.id,
    name: 'Clip 02',
    startTime: 60,
    endTime: 120,
    blob: fakeClipBlob
  });
  const c3 = await saveClip({
    projectId: renumProject.id,
    sourceVideoId: renumVideo.id,
    name: 'Clip 03',
    startTime: 120,
    endTime: 180,
    blob: fakeClipBlob
  });
  const c4 = await saveClip({
    projectId: renumProject.id,
    sourceVideoId: renumVideo.id,
    name: 'Clip 04',
    startTime: 180,
    endTime: 240,
    blob: fakeClipBlob
  });
  const c5 = await saveClip({
    projectId: renumProject.id,
    sourceVideoId: renumVideo.id,
    name: 'Clip 05',
    startTime: 240,
    endTime: 300,
    blob: fakeClipBlob
  });

  // Customize Clip 04 name so we verify custom names are preserved while numbering updates
  await updateClip(c4.id, { name: 'Custom Highlight' });

  // Delete Clip 02
  await deleteClip(c2.id);
  const deletedCheck = await getClip(c2.id);
  if (deletedCheck !== null) {
    throw new Error('Deleted clip record/blob still exists in IndexedDB.');
  }

  // Re-query from IndexedDB (simulating reload/reopen)
  const afterFirstDelete = await getClipsByProject(renumProject.id);
  if (afterFirstDelete.length !== 4) {
    throw new Error(`Expected 4 clips after deletion, got ${afterFirstDelete.length}`);
  }
  const expectedAfterFirst = [
    { id: c1.id, clipNumber: 1, name: 'Clip 01' },
    { id: c3.id, clipNumber: 2, name: 'Clip 02' },
    { id: c4.id, clipNumber: 3, name: 'Custom Highlight' },
    { id: c5.id, clipNumber: 4, name: 'Clip 04' }
  ];
  for (let i = 0; i < expectedAfterFirst.length; i += 1) {
    const actual = afterFirstDelete[i];
    const exp = expectedAfterFirst[i];
    if (actual.id !== exp.id || actual.clipNumber !== exp.clipNumber || actual.name !== exp.name) {
      throw new Error(
        `Mismatch at index ${i}: expected #${exp.clipNumber} "${exp.name}", got #${actual.clipNumber} "${actual.name}"`
      );
    }
  }
  console.log('   ✓ Deleted Clip 02 -> remaining clips renumbered 01..04 (Custom Highlight preserved at #3)');

  // Delete Clip 01 as well
  await deleteClip(c1.id);
  const afterSecondDelete = await getClipsByProject(renumProject.id);
  if (
    afterSecondDelete.length !== 3 ||
    afterSecondDelete[0].name !== 'Clip 01' ||
    afterSecondDelete[0].clipNumber !== 1 ||
    afterSecondDelete[1].name !== 'Custom Highlight' ||
    afterSecondDelete[1].clipNumber !== 2 ||
    afterSecondDelete[2].name !== 'Clip 03' ||
    afterSecondDelete[2].clipNumber !== 3
  ) {
    throw new Error('Second sequential renumbering failed.');
  }
  console.log('   ✓ Deleted Clip 01 -> remaining clips renumbered 01..03 cleanly');

  await deleteProject(renumProject.id);

  console.log('\n🎉 ALL 11 IndexedDB Operations, Cascade Deletion & Renumbering Tests PASSED!\n');
}

testOperations().catch((err) => {
  console.error('\n❌ Test failed:', err);
  process.exit(1);
});
