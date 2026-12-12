'use client';

import React, { useState } from 'react';
import styles from './GeneratedClipsLibrary.module.scss';
import WorkspaceClipCard from '../WorkspaceClipCard/WorkspaceClipCard';
import ClipCardSkeleton from '../ClipCardSkeleton/ClipCardSkeleton';
import { deleteClip } from '@/services/storage';

export default function GeneratedClipsLibrary({
  clips = [],
  isLoading = false,
  isGenerating = false,
  onClipsChanged,
  uploadPhase = 'idle',
  clipUploadStates = {},
  isUploading = false,
  scheduleEntries = [],
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onUnpublishEntry,
  onEditSchedule
}) {
  const [playingClipId, setPlayingClipId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  if (isLoading) {
    return (
      <section className={styles.libraryContainer} aria-busy="true" aria-label="Generated Clips">
        <div className={styles.libraryHeader}>
          <h3 className={styles.libraryTitle}>Generated Clips</h3>
        </div>
        <div className={styles.clipsGrid}>
          {[1, 2, 3, 4].map((n) => (
            <ClipCardSkeleton key={n} showSchedule={scheduleEntries.length > 0} />
          ))}
        </div>
      </section>
    );
  }

  const isUploadLocked = isUploading || uploadPhase === 'failed';

  const handleDeleteClick = async (clipId) => {
    if (isUploadLocked) return;
    if (confirmDeleteId !== clipId) {
      setConfirmDeleteId(clipId);
      setTimeout(() => {
        setConfirmDeleteId((prev) => (prev === clipId ? null : prev));
      }, 4500);
      return;
    }

    try {
      setDeletingId(clipId);
      setActionError(null);
      if (playingClipId === clipId) setPlayingClipId(null);
      const result = await deleteClip(clipId);
      setConfirmDeleteId(null);
      await onClipsChanged?.(result?.remainingClips);
    } catch (err) {
      setActionError(err?.message || 'Unable to delete this clip right now.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className={styles.libraryContainer} aria-label="Generated Clips">
      <div className={styles.libraryHeader}>
        <div className={styles.titleRow}>
          <h3 className={styles.libraryTitle}>Generated Clips</h3>
          <span className={styles.countPill}>{clips.length}</span>
        </div>
      </div>

      {actionError ? (
        <div className={styles.errorAlert} role="alert">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)}>✕</button>
        </div>
      ) : null}

      {clips.length === 0 ? (
        <div className={styles.emptyBox}>
          <span>
            {isGenerating
              ? 'Generating clips... Completed clips will appear here.'
              : 'No clips available yet.'}
          </span>
        </div>
      ) : (
        <div className={styles.clipsGrid}>
          {clips.map((clip, index) => {
            const isPlaying = !isUploadLocked && playingClipId === clip.id;
            const uploadState = clipUploadStates[clip.id];
            const scheduleEntry =
              scheduleEntries.find((e) => (e.clip_id || e.clipId) === clip.id) || scheduleEntries[index];

            return (
              <WorkspaceClipCard
                key={clip.id}
                clip={clip}
                isPlaying={isPlaying}
                onPlayToggle={() => {
                  if (!isUploadLocked) setPlayingClipId(isPlaying ? null : clip.id);
                }}
                onDelete={() => handleDeleteClick(clip.id)}
                isConfirmingDelete={confirmDeleteId === clip.id}
                isDeleting={deletingId === clip.id}
                isUploadLocked={isUploadLocked}
                uploadState={uploadState}
                uploadPhase={uploadPhase}
                scheduleEntry={scheduleEntry}
                onPublishNow={onPublishNow}
                onRetryEntry={onRetryEntry}
                onCancelEntry={onCancelEntry}
                onUnpublishEntry={onUnpublishEntry}
                onEditSchedule={onEditSchedule}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
