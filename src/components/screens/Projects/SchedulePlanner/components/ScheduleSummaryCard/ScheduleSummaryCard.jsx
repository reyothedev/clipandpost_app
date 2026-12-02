'use client';

import React from 'react';
import styles from './ScheduleSummaryCard.module.scss';

export default function ScheduleSummaryCard({ summary }) {
  if (!summary) return null;

  return (
    <div className={styles.summaryCard}>
      <h2 className={styles.title}>Schedule Summary</h2>

      <div className={styles.summaryGrid}>
        <div className={styles.item}>
          <span className={styles.label}>Total Clips</span>
          <span className={`${styles.value} ${styles.highlightValue}`}>{summary.totalClips}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>Posting Interval</span>
          <span className={styles.value}>{summary.intervalLabel}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>Timezone</span>
          <span className={styles.value}>{summary.timezone}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>First Scheduled Post</span>
          <span className={styles.value}>{summary.firstScheduledPost}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>Last Scheduled Post</span>
          <span className={styles.value}>{summary.lastScheduledPost}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>Shared Caption</span>
          <span className={styles.value}>{summary.captionStatus}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.label}>Thumbnail / Cover</span>
          <span className={styles.value}>{summary.thumbnailStatus}</span>
        </div>
      </div>
    </div>
  );
}
