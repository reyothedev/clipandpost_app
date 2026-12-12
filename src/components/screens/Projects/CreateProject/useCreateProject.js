'use client';

import { useState, useCallback, useEffect } from 'react';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  validateVideoFile,
  extractVideoMetadata,
  generateVideoThumbnail
} from '@/services/video/metadata';
import {
  createProject,
  deleteProject,
  saveSourceVideo,
  checkStorageAvailability
} from '@/services/storage';

export function useCreateProject({ router, initialAccountId = '' }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [isInspectingVideo, setIsInspectingVideo] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [videoMeta, setVideoMeta] = useState(null);
  const [videoThumbnail, setVideoThumbnail] = useState(null);
  const [videoError, setVideoError] = useState(null);

  // Trim configuration
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [previewTime, setPreviewTime] = useState(0);
  const [seekTime, setSeekTime] = useState(null);

  const [clipDurationSeconds, setClipDurationSeconds] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  useEffect(() => {
    let active = true;
    getConnectedAccount().then((res) => {
      if (!active) return;
      const list = res?.accounts || [];
      setAccounts(list);
      const match = initialAccountId
        ? list.find((a) => a.instagram_user_id === initialAccountId || a.id === initialAccountId)
        : null;
      const chosen = match || list[0];
      if (chosen) setSelectedAccountId(chosen.id || chosen.instagram_user_id || '');
    });
    return () => {
      active = false;
    };
  }, [initialAccountId]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [submitError, setSubmitError] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const handleFilePicked = async (file) => {
    if (!file || isSubmitting) return;
    setVideoError(null);
    setValidationError(null);

    const validation = validateVideoFile(file);
    if (!validation.valid) {
      setVideoError(validation.error);
      return;
    }

    setIsInspectingVideo(true);

    try {
      const quotaCheck = await checkStorageAvailability(file.size);
      if (!quotaCheck.available) {
        throw new Error(
          quotaCheck.message ||
            'Insufficient browser storage space available for this video.'
        );
      }

      const meta = await extractVideoMetadata(file);
      const thumb = await generateVideoThumbnail(file, 1.0);

      setSelectedFile(file);
      setVideoMeta(meta);
      setVideoThumbnail(thumb);
      setTrimStart(0);
      setTrimEnd(meta.duration || 0);
      setPreviewTime(0);
      setSeekTime(0);
    } catch (err) {
      setSelectedFile(null);
      setVideoMeta(null);
      setVideoThumbnail(null);
      setVideoError(err?.message || 'Unable to read video file.');
    } finally {
      setIsInspectingVideo(false);
    }
  };

  const handleRemoveVideo = () => {
    if (isSubmitting) return;
    setSelectedFile(null);
    setVideoMeta(null);
    setVideoThumbnail(null);
    setVideoError(null);
    setTrimStart(0);
    setTrimEnd(0);
    setPreviewTime(0);
    setSeekTime(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isSubmitting && !isInspectingVideo) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSubmitting || isInspectingVideo) return;
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) handleFilePicked(files[0]);
  };

  const handleTrimChange = useCallback(({ trimStart: s, trimEnd: e }) => {
    setTrimStart(s);
    setTrimEnd(e);
  }, []);

  const handleTrimSeek = useCallback((time) => {
    setSeekTime(time);
    setPreviewTime(time);
  }, []);

  const isNameValid = Boolean(name.trim());
  const isVideoValid = Boolean(selectedFile && videoMeta);
  const isDurationValid = Boolean(clipDurationSeconds);
  const canSubmit = isNameValid && isVideoValid && isDurationValid && !isInspectingVideo && !isSubmitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isNameValid) return setValidationError('Please enter a project name.');
    if (!isVideoValid) return setValidationError('Please select a valid video file.');
    if (!isDurationValid) return setValidationError('Please select a clip duration (1, 2, or 3 minutes).');

    setValidationError(null);
    setIsSubmitting(true);
    let createdProjectId = null;

    try {
      setSubmitStatus('Creating project...');
      const duration = videoMeta.duration || 0;
      const isTrimmed = trimStart > 0 || (duration > 0 && trimEnd < duration - 0.1);

      const newProject = await createProject({
        name: name.trim(),
        description: description.trim(),
        status: 'source_video_uploaded',
        clipDurationSeconds,
        instagramAccountId: selectedAccountId || null,
        trimStart: isTrimmed ? trimStart : 0,
        trimEnd: isTrimmed ? trimEnd : duration,
        sourceDuration: duration
      });
      createdProjectId = newProject.id;

      setSubmitStatus('Saving your video...');
      await saveSourceVideo(newProject.id, selectedFile, {
        name: selectedFile.name,
        mimeType: selectedFile.type,
        duration: videoMeta.duration,
        width: videoMeta.width,
        height: videoMeta.height,
        resolution: videoMeta.resolution,
        thumbnail: videoThumbnail
      });

      setSubmitStatus('Starting clip generation...');
      router.push(`/projects/${newProject.id}?autostart=1`);
    } catch (err) {
      if (createdProjectId) {
        try { await deleteProject(createdProjectId); } catch { /* ignore */ }
      }
      setSubmitError(err?.message || 'Unable to create project and save your video.');
      setIsSubmitting(false);
      setSubmitStatus('');
    }
  };

  return {
    name, setName, description, setDescription,
    isDragging, isInspectingVideo, selectedFile, videoMeta, videoThumbnail,
    videoError, setVideoError, trimStart, trimEnd, previewTime, setPreviewTime, seekTime,
    clipDurationSeconds, setClipDurationSeconds,
    accounts, selectedAccountId, setSelectedAccountId, isSubmitting, submitStatus,
    submitError, setSubmitError, validationError, setValidationError,
    canSubmit, isNameValid, isVideoValid, isDurationValid,
    handleFilePicked, handleRemoveVideo, handleDragOver, handleDragLeave, handleDrop,
    handleTrimChange, handleTrimSeek, handleSubmit
  };
}
