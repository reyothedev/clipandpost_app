'use client';

import { apiFetch } from '@/lib/apiClient';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getProject,
  updateProject,
  deleteProject,
  getSourceVideosByProject,
  getClipsByProject
} from '@/services/storage';

export function useWorkspaceData({ projectId, router }) {
  const [project, setProject] = useState(null);
  const [sourceVideo, setSourceVideo] = useState(null);
  const [clips, setClips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);

  const autoStartTriggeredRef = useRef(false);

  const loadWorkspace = useCallback(
    async ({ onAutostart, onClipsLoaded, isActive }) => {
      try {
        const [proj, videos, projectClips] = await Promise.all([
          getProject(projectId),
          getSourceVideosByProject(projectId),
          getClipsByProject(projectId)
        ]);
        if (!isActive()) return;

        let resolvedProject = proj;
        let primaryVideo = videos?.length > 0 ? videos[0] : null;
        let existingClips = projectClips || [];

        if (!resolvedProject) {
          const [projRes, statusRes] = await Promise.all([
            apiFetch(`/api/projects/${encodeURIComponent(projectId)}`),
            apiFetch(`/api/upload/status?projectId=${encodeURIComponent(projectId)}`)
          ]);
          const projData = projRes.ok ? await projRes.json().catch(() => ({})) : {};
          const statusData = statusRes.ok ? await statusRes.json().catch(() => ({})) : {};
          const cloudClips = statusData.uploadedClips || [];
          const cloudProj = projData.project || null;

          if (!cloudProj && cloudClips.length === 0) {
            throw new Error('Project not found in local IndexedDB or cloud storage.');
          }
          resolvedProject = {
            id: projectId,
            name: cloudProj?.name || `Cloud Project (${projectId.slice(0, 8)})`,
            description: cloudProj?.description || '',
            status: cloudProj?.status || 'uploaded',
            clipDurationSeconds: cloudProj?.clip_duration_seconds || 60,
            isCloudOnly: true
          };
          existingClips = cloudClips.map((c) => ({
            id: c.id,
            projectId: c.project_id,
            name: c.clip_name,
            size: c.file_size,
            duration: Number(c.duration || 0),
            storageKey: c.storage_key,
            uploadStatus: 'uploaded',
            r2Uploaded: true
          }));
        }

        setProject(resolvedProject);
        setSourceVideo(primaryVideo);
        setClips(existingClips);
        setError(null);
        setLoading(false);

        await onClipsLoaded?.(existingClips);

        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1' && !autoStartTriggeredRef.current) {
          autoStartTriggeredRef.current = true;
          window.history.replaceState(null, '', window.location.pathname);
          if (primaryVideo && existingClips.length === 0) {
            onAutostart?.(proj, primaryVideo);
          }
        }
      } catch (err) {
        if (!isActive()) return;
        setError(err.message || 'Failed to load project.');
        setLoading(false);
      }
    },
    [projectId]
  );

  const refreshClips = useCallback(
    async (onSynced) => {
      try {
        const nextClips = (await getClipsByProject(projectId)) || [];
        setClips(nextClips);
        onSynced?.(nextClips);
      } catch (err) {
        console.warn('[useWorkspaceData] Failed to refresh clips:', err.message);
      }
    },
    [projectId]
  );

  const handleClipSaved = useCallback((savedClip) => {
    setClips((prev) =>
      prev.some((c) => c.id === savedClip.id)
        ? prev.map((c) => (c.id === savedClip.id ? savedClip : c))
        : [...prev, savedClip]
    );
  }, []);

  const handleSaveDetails = useCallback(
    async (title, description) => {
      try {
        const updated = await updateProject(projectId, {
          name: title.trim() || 'Untitled Project',
          description: description.trim()
        });
        setProject(updated);
        return true;
      } catch (err) {
        setError(err.message || 'Failed to update project details.');
        return false;
      }
    },
    [projectId]
  );

  const handleDeleteProject = useCallback(
    async (abortGeneration) => {
      if (!confirmDeleteProject) {
        setConfirmDeleteProject(true);
        setTimeout(() => setConfirmDeleteProject(false), 5000);
        return;
      }
      abortGeneration?.();
      try {
        await deleteProject(projectId);
        router.push('/app/projects');
      } catch (err) {
        setError(err.message || 'Failed to delete project.');
      }
    },
    [confirmDeleteProject, projectId, router]
  );

  return {
    project,
    sourceVideo,
    clips,
    loading,
    error,
    setError,
    confirmDeleteProject,
    loadWorkspace,
    refreshClips,
    handleClipSaved,
    handleSaveDetails,
    handleDeleteProject
  };
}

export function useBeforeUnloadWarning(active) {
  useEffect(() => {
    if (!active) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [active]);
}
