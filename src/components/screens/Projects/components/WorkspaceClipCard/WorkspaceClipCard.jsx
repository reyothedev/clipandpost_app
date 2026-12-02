'use client';

import React from 'react';
import styles from './WorkspaceClipCard.module.scss';
import InlineVideo from './InlineVideo';
import ThumbnailImage from '../ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';
import { formatEntryDateTime } from '@/services/schedule/scheduleCalculator';

export default function WorkspaceClipCard({
  clip,
  clipIndex,
  isPlaying,
  onPlayToggle,
  onDelete,
  isConfirmingDelete,
  isDeleting,
  isUploadLocked,
  uploadState,
  uploadPhase,
  scheduleEntry,
  sharedCaption
}) {
  const uploadStatus = uploadState?.status || 'ready';
  const statusClass =
    uploadStatus === 'uploaded'
      ? styles.uploaded
      : uploadStatus === 'uploading'
      ? styles.uploading
      : uploadStatus === 'failed'
      ? styles.failed
      : '';

  return (
    <article
      className={`${styles.clipCard} ${isPlaying ? styles.clipCardActive : ''} ${
        scheduleEntry ? styles.clipCardScheduled : ''
      }`}
    >
      {isPlaying ? (
        <InlineVideo blob={clip.blob} onError={(msg) => console.warn(msg)} />
      ) : (
        <button
          type="button"
          className={styles.thumbButton}
          disabled={isUploadLocked}
          onClick={onPlayToggle}
          aria-label={`Play ${clip.name}`}
        >
          {scheduleEntry?.sequenceNumber ? (
            <span className={styles.sequenceBadge}>Post #{scheduleEntry.sequenceNumber}</span>
          ) : null}

          {clip.thumbnail ? (
            <ThumbnailImage blob={clip.thumbnail} alt={clip.name} className={styles.thumbImg} />
          ) : (
            <div className={styles.thumbFallback}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
          )}

          <span className={styles.durationOverlay}>{formatDuration(clip.duration)}</span>
          <span className={styles.playOverlay}>Play</span>
        </button>
      )}

      <div className={styles.cardBody}>
        <div className={styles.titleRow}>
          <div className={styles.titleMain}>
            <h4 className={styles.clipName} title={clip.name}>
              {clip.name}
            </h4>
          </div>
          <span className={styles.sizeTag}>{formatBytes(clip.size)}</span>
        </div>

        <div className={styles.metaList}>
          <div className={styles.metaRow}>
            <span className={styles.metaKey}>Segment</span>
            <span className={styles.metaVal}>
              {formatDuration(clip.startTime)} – {formatDuration(clip.endTime)}
            </span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaKey}>Duration</span>
            <span className={styles.metaVal}>{formatDuration(clip.duration)}</span>
          </div>
        </div>

        {uploadPhase !== 'idle' ? (
          <div className={`${styles.uploadStatusBox} ${statusClass}`}>
            <div className={styles.uploadStatusHeader}>
              <span className={styles.uploadStatusLabel}>
                {uploadStatus === 'uploaded'
                  ? '✓ Uploaded'
                  : uploadStatus === 'uploading'
                  ? `Uploading ${uploadState?.progress ?? 0}%`
                  : uploadStatus === 'failed'
                  ? '✕ Upload failed'
                  : 'Waiting to upload'}
              </span>
              {uploadStatus === 'uploading' ? (
                <span className={styles.uploadBytesText}>
                  {formatBytes(uploadState?.loadedBytes || 0)} /{' '}
                  {formatBytes(uploadState?.totalBytes || clip.size || 0)}
                </span>
              ) : null}
            </div>
            {uploadStatus === 'uploading' ? (
              <div className={styles.uploadProgressTrack}>
                <div
                  className={styles.uploadProgressFill}
                  style={{ width: `${uploadState?.progress ?? 0}%` }}
                />
              </div>
            ) : null}
            {uploadStatus === 'failed' && uploadState?.error ? (
              <span className={styles.uploadErrorText}>{uploadState.error}</span>
            ) : null}
          </div>
        ) : null}

        {scheduleEntry ? (
          <div className={styles.scheduleBox}>
            <div className={styles.scheduleTimeRow}>
              <span className={styles.scheduleIcon}>📅</span>
              <span>{formatEntryDateTime(scheduleEntry)}</span>
            </div>
            <div className={styles.scheduleMetaRow}>
              <span className={styles.intervalText}>
                {scheduleEntry.intervalFromPrevious || 'First Post'}
              </span>
              <span className={styles.statusPill}>● Scheduled</span>
            </div>
            {sharedCaption ? (
              <div className={styles.captionPreview} title={sharedCaption}>
                📝 {sharedCaption.length > 55 ? `${sharedCaption.slice(0, 55)}...` : sharedCaption}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={styles.cardActions}>
          <button
            type="button"
            className={`${styles.playActionBtn} ${isPlaying ? styles.playActionBtnActive : ''}`}
            disabled={isUploadLocked}
            onClick={onPlayToggle}
          >
            {isPlaying ? 'Stop' : 'Play'}
          </button>

          <button
            type="button"
            className={`${styles.deleteBtn} ${isConfirmingDelete ? styles.deleteConfirmBtn : ''}`}
            onClick={onDelete}
            disabled={isDeleting || isUploadLocked}
          >
            {isDeleting ? '...' : isConfirmingDelete ? 'Confirm?' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}
