'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardSchedules.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ThumbnailImage from '@/components/screens/Projects/components/ThumbnailImage/ThumbnailImage';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';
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

  return (
    <section className={styles.card} aria-label="Publishing Activity">
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.cardTitle}>Publishing Activity</h2>
          <p className={styles.cardSubtitle}>Upcoming scheduled posts</p>
        </div>
        <Link href="/schedule" className={styles.headerLink}>
          <span>View Schedule</span>
          <AppIcon name="chevronRight" />
        </Link>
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
            <p className={styles.emptyTitle}>No scheduled posts</p>
            <p className={styles.emptyText}>
              Pick a project and choose when your clips should go live on Instagram.
            </p>
            <Link href="/projects" className={styles.scheduleCta}>
              <AppIcon name="plus" strokeWidth={2.25} />
              <span>Schedule a Post</span>
            </Link>
          </div>
        ) : (
          <ul className={styles.upcomingList}>
            {overview.upcomingEntries.map((item) => {
              const badge = getEntryTone(item.status, item.scheduleStatus);
              const formattedTime = `${formatDisplayDate(item.scheduledAt)} · ${formatDisplayTime(item.scheduledAt)}`;
              const proj = projectMap.get(item.projectId);
              const localThumb = proj?.sourceVideo?.thumbnail || proj?.fallbackThumbnail || null;
              const coverUrl = getR2PublicUrl(item.thumbnailStorageKey);

              return (
                <li key={item.id}>
                  <Link
                    href={`/projects/${item.projectId}?stage=schedule`}
                    className={styles.upcomingRow}
                  >
                    <span className={styles.thumbBox}>
                      {localThumb ? (
                        <ThumbnailImage blob={localThumb} alt="" className={styles.thumbImg} />
                      ) : coverUrl ? (
                        <img src={coverUrl} alt="" className={styles.thumbImg} />
                      ) : (
                        <AppIcon name="film" />
                      )}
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
