'use client';

import React from 'react';
import Link from 'next/link';
import styles from './DashboardMetrics.module.scss';

export default function DashboardMetrics({
  loading = false,
  totalProjects = 0,
  videosImported = 0,
  clipsCreated = 0,
  storageUsedValue = '—',
  storageSubtext = 'Checking storage...'
}) {
  return (
    <section className={styles.metricsSection} aria-label="Overview Metrics and Actions">
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Total Projects</span>
            <span className={styles.metricIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
          <div className={styles.metricValue}>
            {loading ? <span className={styles.metricSkeleton} /> : totalProjects}
          </div>
          <div className={styles.metricSubtext}>Saved in browser storage</div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Videos Imported</span>
            <span className={styles.metricIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </span>
          </div>
          <div className={styles.metricValue}>
            {loading ? <span className={styles.metricSkeleton} /> : videosImported}
          </div>
          <div className={styles.metricSubtext}>Projects with source footage</div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Clips Created</span>
            <span className={styles.metricIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                <line x1="8.12" y1="8.12" x2="12" y2="12" />
              </svg>
            </span>
          </div>
          <div className={styles.metricValue}>
            {loading ? <span className={styles.metricSkeleton} /> : clipsCreated}
          </div>
          <div className={styles.metricSubtext}>Generated video segments</div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Local Storage Used</span>
            <span className={styles.metricIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            </span>
          </div>
          <div className={styles.metricValue}>
            {loading ? <span className={styles.metricSkeleton} /> : storageUsedValue}
          </div>
          <div className={styles.metricSubtext}>{storageSubtext}</div>
        </div>
      </div>

      <div className={styles.quickActionsBar}>
        <div className={styles.quickActionsInfo}>
          <span className={styles.quickActionsTitle}>Quick Actions</span>
          <span className={styles.quickActionsHint}>
            Start a new clipping project or manage existing source videos.
          </span>
        </div>

        <div className={styles.quickActionsButtons}>
          <Link href="/projects/new" className={styles.primaryActionBtn}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Create New Project</span>
          </Link>

          <Link href="/projects" className={styles.secondaryActionBtn}>
            All Projects
          </Link>
        </div>
      </div>
    </section>
  );
}
