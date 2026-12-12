'use client';

import React, { useState } from 'react';
import styles from './GeneratedClipsLibrary.module.scss';
import WorkspaceClipCard from '../WorkspaceClipCard/WorkspaceClipCard';
import ClipCardSkeleton from '../ClipCardSkeleton/ClipCardSkeleton';
import { formatBytes, deleteClip } from '@/services/storage';

export default function GeneratedClipsLibrary({
  clips = [],
  isLoading = false,
  isGenerating = false,
  onClipsChanged,
  uploadPhase = 'idle',
  clipUploadStates = {},
  isUploading = false,
  scheduleEntries = [],
  sharedCaption = '',
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onUnpublishEntry
}) {
  const [playingClipId, setPlayingClipId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  if (isLoading) {
    return (
      <div className={styles.libraryContainer} aria-busy="true">
        <div className={styles.libraryHeader}>
          <div>
            <h3 className={styles.libraryTitle}>Generated Clips</h3>
            <p className={styles.librarySubtitle}>Loading clips from IndexedDB...</p>
          </div>
        </div>
        <div className={styles.clipsGrid}>
          {[1, 2, 3].map((n) => (
            <ClipCardSkeleton key={n} showSchedule={scheduleEntries.length > 0} />
          ))}
        </div>
      </div>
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
      setActionError(err?.message || 'Failed to delete clip.');
    } finally {
      setDeletingId(null);
    }
  };

  const totalSize = clips.reduce((acc, c) => acc + (c.size || 0), 0);

  return (
    <div className={styles.libraryContainer}>
      <div className={styles.libraryHeader}>
        <div>
          <h3 className={styles.libraryTitle}>Generated Clips ({clips.length})</h3>
          <p className={styles.librarySubtitle}>
            {clips.length > 0
              ? `Total local clip footprint: ${formatBytes(totalSize)} • Stored in IndexedDB`
              : isGenerating
              ? 'Clips will appear here as each segment finishes processing.'
              : 'No clips saved for this project.'}
          </p>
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
              ? 'Processing clips locally... Completed clips will appear in this gallery.'
              : 'No clips available yet.'}
          </span>
        </div>
      ) : (
        <div className={styles.clipsGrid}>
          {clips.map((clip, index) => {
            const isPlaying = !isUploadLocked && playingClipId === clip.id;
            const isConfirmingDelete = confirmDeleteId === clip.id;
            const isDeleting = deletingId === clip.id;
            const uploadState = clipUploadStates[clip.id];
            const scheduleEntry =
              scheduleEntries.find((e) => (e.clip_id || e.clipId) === clip.id) || scheduleEntries[index];

            return (
              <WorkspaceClipCard
                key={clip.id}
                clip={clip}
                clipIndex={index}
                isPlaying={isPlaying}
                onPlayToggle={() => {
                  if (!isUploadLocked) setPlayingClipId(isPlaying ? null : clip.id);
                }}
                onDelete={() => handleDeleteClick(clip.id)}
                isConfirmingDelete={isConfirmingDelete}
                isDeleting={isDeleting}
                isUploadLocked={isUploadLocked}
                uploadState={uploadState}
                uploadPhase={uploadPhase}
                scheduleEntry={scheduleEntry}
                sharedCaption={sharedCaption}
                onPublishNow={onPublishNow}
                onRetryEntry={onRetryEntry}
                onCancelEntry={onCancelEntry}
                onUnpublishEntry={onUnpublishEntry}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
