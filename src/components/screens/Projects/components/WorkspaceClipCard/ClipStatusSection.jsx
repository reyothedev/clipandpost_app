'use client';

import React, { useState } from 'react';
import styles from './ClipStatusSection.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatEntryDateTime, formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

function toFriendlyError(rawMessage) {
  const text = String(rawMessage || '').trim();
  if (!text) return 'Something went wrong while publishing. Please try again.';
  if (/http|token|oauth|r2|cloudflare|supabase|database|econn|timeout|code\s*\d+/i.test(text)) {
    return 'Something went wrong while publishing. Please try again.';
  }
  return text;
}

export default function ClipStatusSection({
  uploadPhase,
  uploadState,
  scheduleEntry,
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onUnpublishEntry,
  onEditSchedule,
}) {
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [isPublishingNow, setIsPublishingNow] = useState(false);
  const [isManagingEntry, setIsManagingEntry] = useState(false);

  const runEntryAction = async (fn) => {
    setIsManagingEntry(true);
    try {
      await fn(scheduleEntry.id);
    } finally {
      setIsManagingEntry(false);
    }
  };

  const runPublishNow = async () => {
    setIsPublishingNow(true);
    try {
      await onPublishNow(scheduleEntry.id);
    } finally {
      setIsPublishingNow(false);
      setConfirmPublish(false);
    }
  };

  const uploadStatus = uploadState?.status || 'ready';
  const showUploadProgress = uploadPhase !== 'idle' && (uploadStatus === 'uploading' || uploadStatus === 'failed');

  if (!showUploadProgress && !scheduleEntry) {
    return null;
  }

  const entryStatus = scheduleEntry?.status || 'scheduled';
  const hasSavedId = Boolean(scheduleEntry?.id && !String(scheduleEntry.id).startsWith('calc_'));
  const isScheduledState = ['pending', 'scheduled', 'blocked'].includes(entryStatus);
  const isEligiblePublish = hasSavedId && ['pending', 'scheduled', 'failed', 'retrying'].includes(entryStatus);
  const isEligibleCancel = hasSavedId && ['pending', 'scheduled', 'retrying'].includes(entryStatus);

  const publishedTime = scheduleEntry?.published_at
    ? `${formatDisplayDate(scheduleEntry.published_at)} · ${formatDisplayTime(scheduleEntry.published_at)}`
    : null;

  return (
    <div className={styles.statusPanel}>
      {showUploadProgress && (
        <div className={styles.uploadRow}>
          <span className={styles.uploadTop}>
            {uploadStatus === 'uploading' ? `Uploading ${uploadState?.progress ?? 0}%` : 'Upload paused or failed'}
          </span>
          {uploadStatus === 'uploading' && (
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${uploadState?.progress ?? 0}%` }} />
            </div>
          )}
        </div>
      )}

      {scheduleEntry && (
        <div className={styles.scheduleDetails}>
          {entryStatus === 'published' ? (
            <>
              {publishedTime && (
                <p className={styles.dateRow}>
                  <AppIcon name="checkCircle" />
                  <span>Published {publishedTime}</span>
                </p>
              )}
              <div className={styles.linksRow}>
                {scheduleEntry.instagram_permalink && (
                  <a
                    href={scheduleEntry.instagram_permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.instagramLink}
                  >
                    <span>View on Instagram</span>
                    <AppIcon name="arrowUpRight" />
                  </a>
                )}
                {hasSavedId && onUnpublishEntry && (
                  <button
                    type="button"
                    className={styles.subtleBtn}
                    disabled={isManagingEntry}
                    onClick={() => runEntryAction(onUnpublishEntry)}
                  >
                    {isManagingEntry ? 'Updating...' : 'Mark Unpublished'}
                  </button>
                )}
              </div>
            </>
          ) : entryStatus === 'failed' || entryStatus === 'retrying' ? (
            <>
              <p className={styles.errorRow}>{toFriendlyError(scheduleEntry.last_error_message)}</p>
              {hasSavedId && onRetryEntry && (
                <div className={styles.linksRow}>
                  <button
                    type="button"
                    className={styles.actionPill}
                    disabled={isManagingEntry || isPublishingNow}
                    onClick={() => runEntryAction(onRetryEntry)}
                  >
                    <AppIcon name="refreshCw" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className={styles.dateRow}>
                <AppIcon name="calendar" />
                <span>{formatEntryDateTime(scheduleEntry)}</span>
              </p>

              <div className={styles.linksRow}>
                {isScheduledState && onEditSchedule && (
                  <button type="button" className={styles.subtleBtn} onClick={onEditSchedule}>
                    Edit Schedule
                  </button>
                )}

                {isEligiblePublish && onPublishNow && (
                  confirmPublish ? (
                    <>
                      <button
                        type="button"
                        className={styles.confirmBtn}
                        disabled={isPublishingNow}
                        onClick={runPublishNow}
                      >
                        {isPublishingNow ? 'Publishing...' : 'Confirm Publish'}
                      </button>
                      <button
                        type="button"
                        className={styles.subtleBtn}
                        disabled={isPublishingNow}
                        onClick={() => setConfirmPublish(false)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className={styles.actionPill}
                      disabled={isPublishingNow || isManagingEntry}
                      onClick={() => setConfirmPublish(true)}
                    >
                      Publish Now
                    </button>
                  )
                )}

                {isEligibleCancel && onCancelEntry && !confirmPublish && (
                  <button
                    type="button"
                    className={styles.subtleBtn}
                    disabled={isManagingEntry || isPublishingNow}
                    onClick={() => runEntryAction(onCancelEntry)}
                  >
                    Cancel Post
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
