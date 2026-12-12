'use client';

import React, { useState } from 'react';
import styles from './SavedScheduleView.module.scss';
import SchedulePreviewTable from '../SchedulePreviewTable/SchedulePreviewTable';

export default function SavedScheduleView({
  schedule,
  entries = [],
  accounts = [],
  onEdit,
  onDelete,
  sharedThumbnailUrl
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!schedule) return null;

  const intervalLabel =
    schedule.interval_unit === 'minutes'
      ? `Every ${schedule.interval_value} minutes`
      : `Every ${schedule.interval_value} hours`;

  const firstEntry = entries[0];
  const lastEntry = entries[entries.length - 1];
  const targetAccount = accounts.find((a) => a.id === schedule.instagram_account_id) || accounts[0] || null;

  return (
    <div className={styles.savedContainer}>
      <div className={styles.statusCard}>
        <div className={styles.statusLeft}>
          <div className={styles.statusIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className={styles.statusText}>
            <h2 className={styles.statusTitle}>Publishing Schedule Saved</h2>
            <p className={styles.statusDesc}>
              {entries.length} {entries.length === 1 ? 'clip' : 'clips'} scheduled across your timeline.
            </p>
          </div>
        </div>

        <div className={styles.statusActions}>
          <button type="button" className={styles.editBtn} onClick={onEdit}>
            Edit Schedule
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => setConfirmDelete(true)}
            >
              Delete Schedule
            </button>
          ) : (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={onDelete}
            >
              Confirm Delete
            </button>
          )}
        </div>
      </div>

      <div className={styles.disclaimerBanner} role="note">
        <span>
          <strong>ℹ Publishing Plan:</strong> This is a planned publishing schedule. Automated posting requires Instagram integration in a future release; clips will not automatically publish until connected.
        </span>
      </div>

      <div className={styles.cardSection}>
        <h3 className={styles.sectionHeading}>Schedule Details</h3>

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Posting Interval</span>
            <span className={styles.detailValue}>{intervalLabel}</span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Timezone</span>
            <span className={styles.detailValue}>{schedule.timezone || 'UTC'}</span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Status</span>
            <span className={styles.detailValue}>Planned / Scheduled</span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>First Planned Post</span>
            <span className={styles.detailValue}>
              {firstEntry ? `${firstEntry.displayDate || firstEntry.scheduled_at} at ${firstEntry.displayTime || ''}` : '—'}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Last Planned Post</span>
            <span className={styles.detailValue}>
              {lastEntry ? `${lastEntry.displayDate || lastEntry.scheduled_at} at ${lastEntry.displayTime || ''}` : '—'}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Instagram Account</span>
            <span className={styles.detailValue}>
              {targetAccount?.username ? `@${targetAccount.username}` : 'Connected Account'}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Cover Image</span>
            <span className={styles.detailValue}>
              {schedule.thumbnail_storage_key ? 'Saved to Media Storage' : 'Clip snapshots'}
            </span>
          </div>
        </div>

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Shared Caption</span>
          {schedule.caption ? (
            <div className={styles.captionBox}>{schedule.caption}</div>
          ) : (
            <span className={styles.emptyCaption}>No shared caption set.</span>
          )}
        </div>
      </div>

      <SchedulePreviewTable
        entries={entries}
        sharedThumbnailUrl={sharedThumbnailUrl}
        caption={schedule.caption}
      />
    </div>
  );
}
