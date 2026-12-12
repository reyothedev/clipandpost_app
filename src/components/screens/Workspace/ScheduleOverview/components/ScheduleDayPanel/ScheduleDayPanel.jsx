'use client';

import React from 'react';
import Link from 'next/link';
import styles from './ScheduleDayPanel.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayTime } from '@/services/schedule/scheduleCalculator';
import { formatSelectedDateTitle, getCalendarEntryMeta } from '../../scheduleCalendarUtils';

export default function ScheduleDayPanel({
  selectedDateKey,
  entries = [],
  busyKey = null,
  isInstagramConnected = false,
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onTogglePause,
}) {
  const dateTitle = formatSelectedDateTitle(selectedDateKey);

  return (
    <aside className={styles.panelCard} aria-label="Selected Day Posts">
      <div className={styles.panelHeader}>
        <div>
          <h3 className={styles.panelTitle}>{dateTitle}</h3>
          <p className={styles.panelSub}>
            {entries.length} {entries.length === 1 ? 'post' : 'posts'} on this day
          </p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className={styles.emptyBox}>
          <span className={styles.emptyIcon}>
            <AppIcon name="calendar" />
          </span>
          <p className={styles.emptyTitle}>Nothing scheduled</p>
          <p className={styles.emptyText}>
            Select another highlighted day or configure a schedule inside a project workspace.
          </p>
          <Link href="/projects" className={styles.projectsBtn}>
            <AppIcon name="folder" />
            <span>Open Projects</span>
          </Link>
        </div>
      ) : (
        <ul className={styles.entryList}>
          {entries.map((entry) => {
            const meta = getCalendarEntryMeta(entry.status, entry.scheduleStatus);
            const timeLabel = formatDisplayTime(entry.published_at || entry.scheduled_at);
            const isBusy = busyKey === `entry:${entry.id}` || busyKey === `plan:${entry.projectId}`;
            const canPublish = ['scheduled', 'pending', 'retrying', 'failed'].includes(entry.status);
            const canRetry = entry.status === 'failed';
            const canCancel = ['scheduled', 'pending', 'retrying', 'failed'].includes(entry.status);
            const canPauseToggle =
              entry.status !== 'published' &&
              entry.status !== 'cancelled' &&
              (entry.scheduleStatus === 'scheduled' || entry.scheduleStatus === 'paused');

            return (
              <li key={entry.id} className={styles.entryCard}>
                <div className={styles.entryTop}>
                  <span className={styles.timeTag}>{timeLabel}</span>
                  <span className={`${styles.badge} ${styles[`tone_${meta.tone}`]}`}>
                    {meta.label}
                  </span>
                </div>

                <div className={styles.entryBody}>
                  <p className={styles.clipTitle}>
                    #{entry.sequence} · {entry.clip_name || `Clip ${entry.sequence}`}
                  </p>
                  <Link
                    href={`/projects/${entry.projectId}?stage=schedule`}
                    className={styles.projectLink}
                  >
                    {entry.projectName}
                  </Link>
                  {entry.last_error_message && (
                    <p className={styles.errorText}>{entry.last_error_message}</p>
                  )}
                </div>

                <div className={styles.entryActions}>
                  {canPublish && (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      disabled={isBusy || !isInstagramConnected}
                      onClick={() => onPublishNow(entry)}
                    >
                      <AppIcon name="send" />
                      <span>Publish Now</span>
                    </button>
                  )}
                  {canRetry && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      disabled={isBusy}
                      onClick={() => onRetryEntry(entry)}
                    >
                      <AppIcon name="refreshCw" />
                      <span>Retry</span>
                    </button>
                  )}
                  {canPauseToggle && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      disabled={isBusy}
                      onClick={() =>
                        onTogglePause(entry.projectId, entry.projectName, entry.scheduleStatus)
                      }
                    >
                      <AppIcon name={entry.scheduleStatus === 'paused' ? 'play' : 'pause'} />
                      <span>{entry.scheduleStatus === 'paused' ? 'Resume' : 'Pause'}</span>
                    </button>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      className={styles.dangerBtn}
                      disabled={isBusy}
                      onClick={() => onCancelEntry(entry)}
                      aria-label={`Cancel ${entry.clip_name || `Clip ${entry.sequence}`}`}
                    >
                      <AppIcon name="x" />
                    </button>
                  )}
                  {entry.instagram_permalink && (
                    <a
                      href={entry.instagram_permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.secondaryBtn}
                    >
                      <span>View Reel</span>
                      <AppIcon name="arrowUpRight" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
