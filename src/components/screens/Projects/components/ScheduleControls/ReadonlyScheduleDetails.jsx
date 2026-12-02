'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import styles from './ReadonlyScheduleDetails.module.scss';
import { formatEntryDateTime } from '@/services/schedule/scheduleCalculator';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';

export default function ReadonlyScheduleDetails({
  schedule,
  entries = [],
  summary,
  thumbnailPreviewUrl,
  onEdit,
  onDelete,
  onTogglePause,
  isManaging = false,
  totalClips = 0
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgError, setImgError] = useState(false);

  const firstEntry = entries[0];
  const lastEntry = entries[entries.length - 1];

  const firstPostText = formatEntryDateTime(firstEntry);
  const lastPostText = formatEntryDateTime(lastEntry);

  const intervalText =
    schedule?.interval_unit === 'minutes'
      ? `Every ${schedule.interval_value} minutes`
      : `Every ${schedule?.interval_value || 6} hours`;

  const coverUrl = thumbnailPreviewUrl || getR2PublicUrl(schedule?.thumbnail_storage_key);
  const scheduleStatus = schedule?.status || 'scheduled';
  const isPaused = scheduleStatus === 'paused';
  const canTogglePause = scheduleStatus === 'scheduled' || scheduleStatus === 'paused';

  const statusLabel =
    isPaused
      ? '⏸ Paused'
      : scheduleStatus === 'completed'
      ? '✓ Completed'
      : scheduleStatus === 'cancelled'
      ? '✕ Cancelled'
      : '✓ Active Schedule';

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 5000);
    } else {
      onDelete?.();
    }
  };

  return (
    <div className={styles.readonlyContainer}>
      <div className={styles.topBar}>
        <div className={styles.titleArea}>
          <h3 className={styles.title}>Publishing Schedule</h3>
          <span className={styles.badge}>{statusLabel}</span>
        </div>

        <div className={styles.actionButtons}>
          {canTogglePause && onTogglePause && (
            <button
              type="button"
              className={styles.editBtn}
              disabled={isManaging}
              onClick={onTogglePause}
            >
              {isPaused ? 'Resume Schedule' : 'Pause Schedule'}
            </button>
          )}

          <button type="button" className={styles.editBtn} onClick={onEdit}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Edit Schedule
          </button>

          <button
            type="button"
            className={styles.deleteBtn}
            onClick={handleDeleteClick}
          >
            {confirmDelete ? 'Confirm Delete?' : 'Delete'}
          </button>
        </div>
      </div>

      <div className={styles.detailsGrid}>
        <div className={styles.detailCard}>
          <span className={styles.detailLabel}>First Post</span>
          <span className={styles.detailValue}>{firstPostText}</span>
        </div>

        <div className={styles.detailCard}>
          <span className={styles.detailLabel}>Last Post</span>
          <span className={styles.detailValue}>{lastPostText}</span>
        </div>

        <div className={styles.detailCard}>
          <span className={styles.detailLabel}>Posting Interval</span>
          <span className={styles.detailValue}>{intervalText}</span>
        </div>

        <div className={styles.detailCard}>
          <span className={styles.detailLabel}>Total Timeline Span</span>
          <span className={styles.detailValue}>{summary?.totalSpan || `${totalClips} posts`}</span>
        </div>
      </div>

      <div className={styles.sharedSection}>
        <div className={styles.thumbnailCol}>
          <span className={styles.detailLabel}>Cover Thumbnail</span>
          {coverUrl && !imgError ? (
            <img
              src={coverUrl}
              alt="Shared cover thumbnail"
              className={styles.thumbImg}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={styles.thumbEmpty}>Default clip frames</div>
          )}
        </div>

        <div className={styles.captionCol}>
          <span className={styles.detailLabel}>Shared Caption</span>
          {schedule?.caption ? (
            <div className={styles.captionBox}>{schedule.caption}</div>
          ) : (
            <span className={styles.emptyText}>No shared caption configured.</span>
          )}
        </div>
      </div>
    </div>
  );
}
