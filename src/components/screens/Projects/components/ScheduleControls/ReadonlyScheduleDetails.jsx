'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import styles from './ReadonlyScheduleDetails.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatEntryDateTime } from '@/services/schedule/scheduleCalculator';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';

function getScheduleMeta(scheduleStatus) {
  if (scheduleStatus === 'paused') return { label: 'Paused', tone: 'warning' };
  if (scheduleStatus === 'completed') return { label: 'Completed', tone: 'success' };
  if (scheduleStatus === 'cancelled') return { label: 'Cancelled', tone: 'neutral' };
  return { label: 'Active', tone: 'success' };
}

export default function ReadonlyScheduleDetails({
  schedule,
  entries = [],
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
  const postsCount = entries.length || totalClips;

  const intervalText =
    schedule?.interval_unit === 'minutes'
      ? `Every ${schedule.interval_value} min`
      : `Every ${schedule?.interval_value || 6} hr`;

  const coverUrl = thumbnailPreviewUrl || getR2PublicUrl(schedule?.thumbnail_storage_key);
  const scheduleStatus = schedule?.status || 'scheduled';
  const isPaused = scheduleStatus === 'paused';
  const canTogglePause = scheduleStatus === 'scheduled' || scheduleStatus === 'paused';
  const statusMeta = getScheduleMeta(scheduleStatus);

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
          <span className={`${styles.statusBadge} ${styles[`tone_${statusMeta.tone}`]}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className={styles.actionButtons}>
          {canTogglePause && onTogglePause && (
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={isManaging}
              onClick={onTogglePause}
            >
              <AppIcon name={isPaused ? 'play' : 'pause'} />
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          )}

          <button type="button" className={styles.editBtn} onClick={onEdit}>
            <AppIcon name="pencil" />
            <span>Edit Schedule</span>
          </button>

          <button
            type="button"
            className={`${styles.deleteBtn} ${confirmDelete ? styles.deleteConfirm : ''}`}
            onClick={handleDeleteClick}
          >
            {confirmDelete ? 'Confirm?' : 'Delete'}
          </button>
        </div>
      </div>

      <div className={styles.summaryStrip}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Status</span>
          <span className={styles.summaryValue}>{statusMeta.label}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>First Post</span>
          <span className={styles.summaryValue}>{firstPostText}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Last Post</span>
          <span className={styles.summaryValue}>{lastPostText}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Interval</span>
          <span className={styles.summaryValue}>{intervalText}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total Scheduled</span>
          <span className={styles.summaryValue}>
            {postsCount} {postsCount === 1 ? 'post' : 'posts'}
          </span>
        </div>
      </div>

      {(coverUrl && !imgError) || schedule?.caption ? (
        <div className={styles.sharedRow}>
          {coverUrl && !imgError && (
            <img
              src={coverUrl}
              alt="Shared cover"
              className={styles.thumbImg}
              onError={() => setImgError(true)}
            />
          )}
          {schedule?.caption && (
            <p className={styles.captionText} title={schedule.caption}>
              {schedule.caption}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
