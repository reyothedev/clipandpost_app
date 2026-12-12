'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { getProject, getClipsByProject } from '@/services/storage';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  getDefaultStartDate,
  getMinStartDate,
  getDefaultStartTime,
  getUserTimezone,
  INTERVAL_PRESETS,
  calculateScheduleEntries,
  getScheduleSummary,
  validateScheduleConfig
} from '@/services/schedule/scheduleCalculator';
import {
  getProjectSchedule,
  saveProjectSchedule,
  deleteProjectSchedule,
  uploadSharedThumbnail,
  getR2PublicUrl,
  publishEntryNow,
  manageScheduleAction
} from '@/services/schedule/scheduleService';

export function useSchedulePlanner({ projectId, clips: externalClips }) {
  const [project, setProject] = useState(null);
  const [clips, setClips] = useState(externalClips || []);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [error, setError] = useState(null);

  const [viewMode, setViewMode] = useState('planning');
  const [savedSchedule, setSavedSchedule] = useState(null);
  const [savedEntries, setSavedEntries] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  const [startDate, setStartDate] = useState(getDefaultStartDate());
  const [startTime, setStartTime] = useState(getDefaultStartTime());
  const [selectedPreset, setSelectedPreset] = useState('custom');
  const [intervalValue, setIntervalValue] = useState(5); const [intervalUnit, setIntervalUnit] = useState('minutes');
  const [caption, setCaption] = useState('Part {{clip_no}} / Part 10 - {{project name}}');
  const [thumbnailFile, setThumbnailFile] = useState(null); const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState(null);
  const [thumbnailStorageKey, setThumbnailStorageKey] = useState(null); const [thumbnailMetadata, setThumbnailMetadata] = useState(null);

  const timezone = useMemo(() => getUserTimezone(), []);
  const minStartDate = useMemo(() => getMinStartDate(), []);

  const activeClips = externalClips?.length ? externalClips : clips;

  const uploadedClips = useMemo(() => {
    const list = activeClips.filter((c) => c.uploadStatus === 'uploaded' || c.r2Uploaded || c.storageKey);
    return list.length > 0 ? list : activeClips;
  }, [activeClips]);

  useEffect(() => {
    if (!projectId) return;
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const [proj, clipList, existing, igRes] = await Promise.all([
          getProject(projectId),
          getClipsByProject(projectId),
          getProjectSchedule(projectId),
          getConnectedAccount()
        ]);
        if (!isMounted) return;
        const connectedAccounts = igRes?.accounts || [];
        setAccounts(connectedAccounts);
        setProject(proj);
        setClips(clipList || []);

        const resolvedAccId =
          existing?.schedule?.instagram_account_id ||
          proj?.instagramAccountId ||
          proj?.instagram_account_id ||
          connectedAccounts[0]?.id ||
          '';
        setSelectedAccountId(resolvedAccId);

        if (existing?.schedule) {
          const s = existing.schedule;
          setSavedSchedule(s);
          setSavedEntries(existing.entries || []);
          setViewMode('saved');
          setStartDate(s.start_date || getDefaultStartDate());
          setStartTime(s.start_time || getDefaultStartTime());
          setIntervalValue(s.interval_value || 6);
          setIntervalUnit(s.interval_unit || 'hours');
          setCaption(s.caption || '');
          setThumbnailStorageKey(s.thumbnail_storage_key || null);
          setThumbnailMetadata(s.thumbnail_metadata || null);
          if (s.thumbnail_storage_key) setThumbnailPreviewUrl(getR2PublicUrl(s.thumbnail_storage_key));
          const match = INTERVAL_PRESETS.find((p) => p.value === s.interval_value && p.unit === s.interval_unit);
          setSelectedPreset(match ? match.id : 'custom');
        } else if (proj?.name) {
          setCaption(`Part {{clip_no}} / Part 10 - ${proj.name}`);
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load project schedule.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [projectId]);

  const handleSelectPreset = useCallback((presetId) => {
    setSelectedPreset(presetId);
    const preset = INTERVAL_PRESETS.find((p) => p.id === presetId);
    if (preset?.value) {
      setIntervalValue(preset.value);
      setIntervalUnit(preset.unit);
    }
  }, []);

  const handleSelectThumbnail = useCallback((file) => {
    setThumbnailFile(file);
    if (thumbnailPreviewUrl) URL.revokeObjectURL(thumbnailPreviewUrl);
    setThumbnailPreviewUrl(URL.createObjectURL(file));
  }, [thumbnailPreviewUrl]);

  const handleRemoveThumbnail = useCallback(() => {
    if (thumbnailPreviewUrl) URL.revokeObjectURL(thumbnailPreviewUrl);
    setThumbnailFile(null);
    setThumbnailPreviewUrl(null);
    setThumbnailStorageKey(null);
    setThumbnailMetadata(null);
  }, [thumbnailPreviewUrl]);

  const calculatedEntries = useMemo(() => {
    return calculateScheduleEntries({ startDate, startTime, intervalValue, intervalUnit, clips: uploadedClips });
  }, [startDate, startTime, intervalValue, intervalUnit, uploadedClips]);

  const summary = useMemo(() => getScheduleSummary({
    intervalValue, intervalUnit, entries: calculatedEntries, caption,
    hasThumbnail: Boolean(thumbnailFile || thumbnailStorageKey), timezone
  }), [intervalValue, intervalUnit, calculatedEntries, caption, thumbnailFile, thumbnailStorageKey, timezone]);

  const handleSaveSchedule = async () => {
    setError(null);
    const validation = validateScheduleConfig({ startDate, startTime, intervalValue, intervalUnit });
    if (!validation.valid) return setError(validation.error);
    if (uploadedClips.length === 0) return setError('No uploaded clips found to schedule.');

    setIsSaving(true);
    try {
      let finalKey = thumbnailStorageKey;
      let finalMeta = thumbnailMetadata;

      if (thumbnailFile) {
        setSaveStatus('Uploading shared cover image to Media Storage...');
        const up = await uploadSharedThumbnail({ projectId, file: thumbnailFile });
        finalKey = up.storageKey;
        finalMeta = up.metadata;
        setThumbnailStorageKey(finalKey);
        setThumbnailMetadata(finalMeta);
        setThumbnailPreviewUrl(getR2PublicUrl(finalKey));
      }

      setSaveStatus('Saving publishing schedule...');
      const payload = {
        schedule: {
          id: savedSchedule?.id, projectId, instagramAccountId: selectedAccountId || null,
          startDate, startTime, intervalValue,
          intervalUnit, timezone, caption: caption.trim(),
          thumbnailStorageKey: finalKey, thumbnailMetadata: finalMeta, status: 'scheduled'
        },
        entries: calculatedEntries
      };
      const result = await saveProjectSchedule(payload);
      setSavedSchedule(result.schedule);
      setSavedEntries(result.entries || calculatedEntries);
      setViewMode('saved');
      return true;
    } catch (err) {
      setError(err.message || 'Failed to save schedule.');
      return false;
    } finally {
      setIsSaving(false);
      setSaveStatus('');
    }
  };

  const handleDeleteSchedule = async () => {
    setIsSaving(true);
    try {
      await deleteProjectSchedule(projectId);
      setSavedSchedule(null);
      setSavedEntries([]);
      setViewMode('planning');
      return true;
    } catch (err) {
      setError(err.message || 'Failed to delete schedule.');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const refreshSchedule = useCallback(async () => {
    if (!projectId) return;
    const existing = await getProjectSchedule(projectId);
    if (existing?.schedule) {
      setSavedSchedule(existing.schedule);
      setSavedEntries(existing.entries || []);
    }
  }, [projectId]);

  const handleTogglePauseSchedule = async () => {
    if (!savedSchedule) return false;
    const action = savedSchedule.status === 'paused' ? 'resume' : 'pause';
    setIsSaving(true);
    setError(null);
    try {
      const res = await manageScheduleAction({ action, projectId });
      if (res.schedule) setSavedSchedule(res.schedule);
      return true;
    } catch (err) {
      setError(err.message || `Failed to ${action} schedule.`);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishNow = async (entryId) => {
    setError(null);
    try {
      await publishEntryNow(entryId);
      await refreshSchedule();
      return { success: true };
    } catch (err) {
      await refreshSchedule();
      setError(err.message || 'Immediate publishing failed.');
      return { success: false, error: err.message };
    }
  };

  const handleRetryEntry = async (entryId) => {
    setError(null);
    try {
      await manageScheduleAction({ action: 'retry_entry', entryId });
      await refreshSchedule();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to retry entry.');
      return false;
    }
  };

  const handleCancelEntry = async (entryId) => {
    setError(null);
    try {
      await manageScheduleAction({ action: 'cancel_entry', entryId });
      await refreshSchedule();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to cancel entry.');
      return false;
    }
  };

  const handleUnpublishEntry = async (entryId) => {
    setError(null);
    try {
      await manageScheduleAction({ action: 'unpublish_entry', entryId });
      await refreshSchedule();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to mark entry as unpublished.');
      return false;
    }
  };

  return {
    project, uploadedClips, loading, isSaving, saveStatus, error, setError,
    accounts, selectedAccountId, setSelectedAccountId,
    viewMode, setViewMode, savedSchedule, savedEntries,
    startDate, setStartDate, startTime, setStartTime,
    selectedPreset, handleSelectPreset,
    intervalValue, setIntervalValue, intervalUnit, setIntervalUnit,
    caption, setCaption, thumbnailFile, thumbnailPreviewUrl, thumbnailStorageKey, thumbnailMetadata,
    handleSelectThumbnail, handleRemoveThumbnail,
    calculatedEntries, summary, minStartDate, timezone,
    handleSaveSchedule, handleDeleteSchedule,
    refreshSchedule, handleTogglePauseSchedule, handlePublishNow, handleRetryEntry, handleCancelEntry, handleUnpublishEntry
  };
}
