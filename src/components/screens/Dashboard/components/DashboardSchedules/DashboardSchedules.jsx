'use client';

import React from 'react';
import Link from 'next/link';
import styles from './DashboardSchedules.module.scss';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

export default function DashboardSchedules({
  schedules = [],
  projects = [],
  loading = false
}) {
  const projectMap = React.useMemo(() => {
    const map = new Map();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const overview = React.useMemo(() => {
    let totalScheduled = 0;
    let totalPublished = 0;
    let totalFailed = 0;
    let nextTs = null;

    schedules.forEach((s) => {
      totalScheduled += s.clipCount || 0;
      totalPublished += s.publishedCount || 0;
      totalFailed += s.failedCount || 0;

      if (s.status === 'scheduled' && s.nextPlannedAt) {
        const ts = new Date(s.nextPlannedAt).getTime();
        if (!Number.isNaN(ts) && (nextTs === null || ts < nextTs)) {
          nextTs = ts;
        }
      }
    });

    const nextPostLabel = nextTs
      ? `${formatDisplayDate(new Date(nextTs).toISOString())} at ${formatDisplayTime(new Date(nextTs).toISOString())}`
      : 'None queued';

    return { totalScheduled, totalPublished, totalFailed, nextPostLabel };
  }, [schedules]);

  return (
    <section className={styles.section} aria-label="Publishing Schedules">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Publishing Schedules</h2>
      </div>

      {!loading && (
        <div className={styles.overviewGrid}>
          <div className={styles.overviewCard}>
            <span className={styles.overviewLabel}>Total Scheduled Posts</span>
            <span className={styles.overviewValue}>{overview.totalScheduled}</span>
          </div>
          <div className={styles.overviewCard}>
            <span className={styles.overviewLabel}>Successfully Published</span>
            <span className={`${styles.overviewValue} ${styles.valueSuccess}`}>{overview.totalPublished}</span>
          </div>
          <div className={styles.overviewCard}>
            <span className={styles.overviewLabel}>Failed Posts</span>
            <span className={`${styles.overviewValue} ${overview.totalFailed > 0 ? styles.valueError : ''}`}>{overview.totalFailed}</span>
          </div>
          <div className={styles.overviewCard}>
            <span className={styles.overviewLabel}>Next Scheduled Post</span>
            <span className={styles.overviewValueSmall}>{overview.nextPostLabel}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className={styles.emptyCard}>
          <span className={styles.emptyText}>Loading publishing schedules...</span>
        </div>
      ) : schedules.length === 0 ? (
        <div className={styles.emptyCard}>
          <h3 className={styles.emptyTitle}>No Publishing Schedules Yet</h3>
          <p className={styles.emptyText}>
            Publishing schedules plan when your generated clips will be posted. Once you upload clips in a project, you can create a schedule plan with shared captions and cover thumbnails.
          </p>
        </div>
      ) : (
        <div className={styles.schedulesList}>
          {schedules.map((sch) => {
            const proj = projectMap.get(sch.projectId);
            const projectName = proj?.name || 'Project';
            const intervalLabel =
              sch.intervalUnit === 'minutes'
                ? `Every ${sch.intervalValue}m`
                : `Every ${sch.intervalValue}h`;

            const firstPostStr = sch.firstScheduledAt
              ? `${formatDisplayDate(sch.firstScheduledAt)} at ${formatDisplayTime(sch.firstScheduledAt)}`
              : '—';

            const nextPostStr = sch.nextPlannedAt
              ? `${formatDisplayDate(sch.nextPlannedAt)} at ${formatDisplayTime(sch.nextPlannedAt)}`
              : firstPostStr;

            return (
              <article key={sch.id || sch.projectId} className={styles.scheduleCard}>
                <div className={styles.cardMain}>
                  <div className={styles.iconBox} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </div>

                  <div className={styles.infoArea}>
                    <div className={styles.projectTitleRow}>
                      <h3 className={styles.projectName}>{projectName}</h3>
                      <span className={styles.statusPill}>Planned / Scheduled</span>
                    </div>

                    <div className={styles.metaRow}>
                      <span className={styles.metaItem}>
                        <strong>Clips:</strong> {sch.clipCount}
                      </span>
                      <span>•</span>
                      <span className={styles.metaItem}>
                        <strong>Interval:</strong> {intervalLabel}
                      </span>
                      <span>•</span>
                      <span className={styles.metaItem}>
                        <strong>First Post:</strong> {firstPostStr}
                      </span>
                      <span>•</span>
                      <span className={styles.metaItem}>
                        <strong>Next Post:</strong> {nextPostStr}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/projects/${sch.projectId}?stage=schedule`}
                  className={styles.viewBtn}
                >
                  View Schedule
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
