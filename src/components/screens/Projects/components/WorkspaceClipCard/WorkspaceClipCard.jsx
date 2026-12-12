'use client';

import React, { useState } from 'react';
import styles from './WorkspaceClipCard.module.scss';
import InlineVideo from './InlineVideo';
import ThumbnailImage from '../ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';
import { formatEntryDateTime, resolveCaptionTemplate } from '@/services/schedule/scheduleCalculator';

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
  sharedCaption,
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onUnpublishEntry
}) {
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [isPublishingNow, setIsPublishingNow] = useState(false);
  const [isManagingEntry, setIsManagingEntry] = useState(false);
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
        <InlineVideo  storageKey={clip?.storageKey} blob={clip.blob} onError={(msg) => console.warn(msg)} />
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
          ) : clip.storageKey ? (
            <video
              src={`${(
                process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
                'https://pub-8b315ef3f1df45c59435035c3f2cd82a.r2.dev'
              ).replace(/\/+$/, '')}/${String(clip.storageKey).replace(/^\/+/, '')}#t=0.5`}
              className={styles.thumbImg}
              preload="metadata"
              muted
              playsInline
            />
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
                  : uploadStatus === 'paused'
                  ? '⏸ Paused'
                  : uploadStatus === 'interrupted'
                  ? '⚠ Interrupted'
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

        {scheduleEntry ? (() => {
          const entryStatus = scheduleEntry.status || 'scheduled';
          const hasSavedId = Boolean(scheduleEntry.id && !String(scheduleEntry.id).startsWith('calc_'));
          const isEligiblePublish =
            hasSavedId && ['pending', 'scheduled', 'failed', 'retrying'].includes(entryStatus);
          const isEligibleCancel =
            hasSavedId && ['pending', 'scheduled', 'retrying'].includes(entryStatus);
          const resolvedCaption = resolveCaptionTemplate(sharedCaption, {
            clipNo: scheduleEntry.sequence || scheduleEntry.sequenceNumber || clipIndex + 1
          });

          const statusText =
            entryStatus === 'published'
              ? '✓ Published'
              : entryStatus === 'processing'
              ? '⟳ Publishing...'
              : entryStatus === 'retrying'
              ? '↻ Retrying'
              : entryStatus === 'failed'
              ? '✕ Failed'
              : entryStatus === 'blocked'
              ? '⛔ Blocked'
              : entryStatus === 'cancelled'
              ? '⊘ Cancelled'
              : '● Scheduled';

          const statusPillClass =
            entryStatus === 'published'
              ? styles.statusPublished
              : entryStatus === 'failed'
              ? styles.statusFailed
              : entryStatus === 'blocked'
              ? styles.statusBlocked
              : entryStatus === 'processing' || entryStatus === 'retrying'
              ? styles.statusProcessing
              : entryStatus === 'cancelled'
              ? styles.statusCancelled
              : '';

          return (
            <div className={styles.scheduleBox}>
              <div className={styles.scheduleTimeRow}>
                <span className={styles.scheduleIcon}>📅</span>
                <span>{formatEntryDateTime(scheduleEntry)}</span>
              </div>
              <div className={styles.scheduleMetaRow}>
                <span className={styles.intervalText}>
                  {scheduleEntry.intervalFromPrevious || `Post #${scheduleEntry.sequence || scheduleEntry.sequenceNumber || clipIndex + 1}`}
                </span>
                <span className={`${styles.statusPill} ${statusPillClass}`}>{statusText}</span>
              </div>

              {entryStatus === 'published' && scheduleEntry.published_at ? (
                <div className={styles.publishedMeta}>
                  <span>Published: {new Date(scheduleEntry.published_at).toLocaleString()}</span>
                  {scheduleEntry.instagram_permalink ? (
                    <a
                      href={scheduleEntry.instagram_permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.permalinkLink}
                    >
                      View on Instagram ↗
                    </a>
                  ) : null}
                  {hasSavedId && onUnpublishEntry ? (
                    <button
                      type="button"
                      className={styles.cancelEntryBtn}
                      disabled={isManagingEntry}
                      onClick={async () => {
                        setIsManagingEntry(true);
                        try {
                          await onUnpublishEntry(scheduleEntry.id);
                        } finally {
                          setIsManagingEntry(false);
                        }
                      }}
                    >
                      {isManagingEntry ? 'Updating...' : 'Mark Unpublished'}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {(entryStatus === 'failed' || entryStatus === 'retrying') && scheduleEntry.last_error_message ? (
                <div className={styles.publishErrorText} title={scheduleEntry.last_error_message}>
                  {scheduleEntry.last_error_message}
                </div>
              ) : null}

              {resolvedCaption ? (
                <div className={styles.captionPreview} title={resolvedCaption}>
                  📝 {resolvedCaption.length > 55 ? `${resolvedCaption.slice(0, 55)}...` : resolvedCaption}
                </div>
              ) : null}

              {hasSavedId && (isEligiblePublish || isEligibleCancel) ? (
                <div className={styles.publishActionsRow}>
                  {isEligiblePublish && onPublishNow ? (
                    confirmPublish ? (
                      <div className={styles.confirmPublishRow}>
                        <button
                          type="button"
                          className={styles.publishConfirmBtn}
                          disabled={isPublishingNow}
                          onClick={async () => {
                            setIsPublishingNow(true);
                            try {
                              await onPublishNow(scheduleEntry.id);
                            } finally {
                              setIsPublishingNow(false);
                              setConfirmPublish(false);
                            }
                          }}
                        >
                          {isPublishingNow ? 'Publishing...' : 'Confirm Publish'}
                        </button>
                        <button
                          type="button"
                          className={styles.publishCancelBtn}
                          disabled={isPublishingNow}
                          onClick={() => setConfirmPublish(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={styles.publishNowBtn}
                        disabled={isPublishingNow || isManagingEntry}
                        onClick={() => setConfirmPublish(true)}
                      >
                        Publish Now
                      </button>
                    )
                  ) : null}

                  {entryStatus === 'failed' && onRetryEntry ? (
                    <button
                      type="button"
                      className={styles.retryEntryBtn}
                      disabled={isManagingEntry || isPublishingNow}
                      onClick={async () => {
                        setIsManagingEntry(true);
                        try {
                          await onRetryEntry(scheduleEntry.id);
                        } finally {
                          setIsManagingEntry(false);
                        }
                      }}
                    >
                      Retry
                    </button>
                  ) : null}

                  {isEligibleCancel && onCancelEntry && !confirmPublish ? (
                    <button
                      type="button"
                      className={styles.cancelEntryBtn}
                      disabled={isManagingEntry || isPublishingNow}
                      onClick={async () => {
                        setIsManagingEntry(true);
                        try {
                          await onCancelEntry(scheduleEntry.id);
                        } finally {
                          setIsManagingEntry(false);
                        }
                      }}
                    >
                      Cancel Post
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })() : null}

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
