'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardSchedules.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';
import { buildScheduleOverview, getEntryTone } from '../../dashboardUtils';

export default function DashboardSchedules({
  schedules = [],
  projects = [],
  loading = false,
  isInstagramConnected = false,
}) {
  const projectMap = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const overview = useMemo(
    () => buildScheduleOverview(schedules, projectMap, isInstagramConnected),
    [schedules, projectMap, isInstagramConnected]
  );

  const scheduleHref = overview.primarySchedule
    ? `/app/projects/${overview.primarySchedule.projectId}?stage=schedule`
    : '/app/projects';

  return (
    <section className={styles.card} aria-label="Publishing Overview">
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.cardTitle}>Publishing Overview</h2>
          <p className={styles.cardSubtitle}>Upcoming queued clips and schedule status</p>
        </div>
        <Link href={scheduleHref} className={styles.headerLink}>
          <span>{overview.primarySchedule ? 'Open Schedule' : 'View Projects'}</span>
          <AppIcon name="chevronRight" />
        </Link>
      </div>

      <div className={styles.summaryStrip}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Status</span>
          {loading ? (
            <span className={styles.skeletonPill} />
          ) : (
            <span className={`${styles.statusBadge} ${styles[`tone_${overview.publishingState.tone}`]}`}>
              <span className={styles.statusDot} />
              {overview.publishingState.label}
            </span>
          )}
        </div>

        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Next Publish</span>
          {loading ? (
            <span className={styles.skeletonLine} />
          ) : (
            <span className={styles.summaryValue}>{overview.nextPublishingTime}</span>
          )}
        </div>

        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Queued</span>
          {loading ? (
            <span className={styles.skeletonShort} />
          ) : (
            <span className={styles.summaryValue}>
              {overview.queuedCount} {overview.queuedCount === 1 ? 'post' : 'posts'}
            </span>
          )}
        </div>
      </div>

      <div className={styles.listArea}>
        {loading ? (
          <div className={styles.skeletonList}>
            {[1, 2, 3].map((n) => (
              <div key={n} className={styles.skeletonRow} />
            ))}
          </div>
        ) : overview.upcomingEntries.length === 0 ? (
          <div className={styles.emptyBox}>
            <span className={styles.emptyIcon}>
              <AppIcon name="calendar" />
            </span>
            <p className={styles.emptyTitle}>No upcoming scheduled posts</p>
            <p className={styles.emptyText}>
              {schedules.length > 0
                ? 'All scheduled clips in your active plans have finished or are paused.'
                : 'Generate clips in a project and configure a schedule to queue Instagram posts.'}
            </p>
          </div>
        ) : (
          <ul className={styles.upcomingList}>
            {overview.upcomingEntries.map((item) => {
              const badge = getEntryTone(item.status, item.scheduleStatus);
              const formattedTime = `${formatDisplayDate(item.scheduledAt)} · ${formatDisplayTime(item.scheduledAt)}`;

              return (
                <li key={item.id}>
                  <Link
                    href={`/app/projects/${item.projectId}?stage=schedule`}
                    className={styles.upcomingRow}
                  >
                    <span className={styles.rowIcon}>
                      <AppIcon name="clock" />
                    </span>
                    <div className={styles.rowMain}>
                      <div className={styles.rowTitle}>{item.clipName}</div>
                      <div className={styles.rowMeta}>
                        <span>{item.projectName}</span>
                        <span aria-hidden="true">•</span>
                        <span>{formattedTime}</span>
                      </div>
                    </div>
                    <span className={`${styles.entryBadge} ${styles[`tone_${badge.tone}`]}`}>
                      {badge.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
