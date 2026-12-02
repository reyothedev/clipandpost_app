'use client';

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
        if (!proj) throw new Error('Project not found in local IndexedDB.');

        const primaryVideo = videos?.length > 0 ? videos[0] : null;
        const existingClips = projectClips || [];

        setProject(proj);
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
        router.push('/projects');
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
