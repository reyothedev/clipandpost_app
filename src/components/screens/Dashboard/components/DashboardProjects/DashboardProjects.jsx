'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardProjects.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ThumbnailImage from '@/components/screens/Projects/components/ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { formatDisplayDate } from '@/services/schedule/scheduleCalculator';

function getProjectStatusMeta(proj, schedule) {
  if (schedule) {
    if (schedule.status === 'completed') return { label: 'Completed', tone: 'success' };
    if (schedule.failedCount > 0 && schedule.pendingCount === 0) {
      return { label: 'Attention', tone: 'error' };
    }
    if (schedule.status === 'paused') return { label: 'Paused', tone: 'warning' };
    if (schedule.status === 'scheduled') return { label: 'Scheduled', tone: 'blue' };
  }
  if ((proj.clipCount || 0) > 0) return { label: 'Clips Ready', tone: 'blue' };
  if (proj.sourceVideo) return { label: 'Video Imported', tone: 'navy' };
  if (proj.isCloudOnly) return { label: 'Synced', tone: 'neutral' };
  return { label: 'Draft', tone: 'neutral' };
}

export default function DashboardProjects({
  projects = [],
  schedules = [],
  loading = false,
  limit = 6,
}) {
  const scheduleByProjectId = useMemo(() => {
    const map = new Map();
    schedules.forEach((sch) => {
      if (sch.projectId) map.set(sch.projectId, sch);
    });
    return map;
  }, [schedules]);

  const recentProjects = projects.slice(0, limit);

  return (
    <section className={styles.section} aria-label="Recent Projects">
      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Recent Projects</h2>
          <p className={styles.sectionSubtitle}>Jump back into clipping, previewing, or scheduling</p>
        </div>
        {projects.length > 0 && (
          <Link href="/app/projects" className={styles.viewAllLink}>
            <span>View All</span>
            <AppIcon name="chevronRight" />
          </Link>
        )}
      </div>

      {loading ? (
        <div className={styles.projectsGrid}>
          {[1, 2, 3].map((n) => (
            <div key={n} className={styles.skeletonCard}>
              <div className={styles.skeletonThumb} />
              <div className={styles.skeletonBody}>
                <div className={styles.skeletonLineLg} />
                <div className={styles.skeletonLineSm} />
              </div>
            </div>
          ))}
        </div>
      ) : recentProjects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <AppIcon name="film" />
          </div>
          <h3 className={styles.emptyTitle}>No projects yet</h3>
          <p className={styles.emptySubtitle}>
            Create your first video project to import footage, generate clips, and schedule Reels.
          </p>
          <Link href="/app/projects/new" className={styles.primaryActionBtn}>
            <AppIcon name="plus" strokeWidth={2.25} />
            <span>New Project</span>
          </Link>
        </div>
      ) : (
        <div className={styles.projectsGrid}>
          {recentProjects.map((proj) => {
            const video = proj.sourceVideo;
            const hasVideo = Boolean(video);
            const schedule = scheduleByProjectId.get(proj.id) || null;
            const statusMeta = getProjectStatusMeta(proj, schedule);
            const clipTotal = proj.clipCount || schedule?.clipCount || 0;
            const updatedLabel = formatDisplayDate(proj.updatedAt || proj.createdAt);

            return (
              <article key={proj.id} className={styles.projectCard}>
                <Link href={`/app/projects/${proj.id}`} className={styles.thumbLink}>
                  {video?.thumbnail ? (
                    <ThumbnailImage
                      blob={video.thumbnail}
                      alt={proj.name}
                      className={styles.thumbImg}
                    />
                  ) : (
                    <div className={styles.thumbPlaceholder}>
                      <AppIcon name="video" strokeWidth={1.5} />
                      <span>{hasVideo ? 'Video Ready' : proj.isCloudOnly ? 'Cloud Project' : 'No Video'}</span>
                    </div>
                  )}

                  {hasVideo && video.duration ? (
                    <span className={styles.durationTag}>{formatDuration(video.duration)}</span>
                  ) : null}
                </Link>

                <div className={styles.cardBody}>
                  <div className={styles.cardHeaderRow}>
                    <Link href={`/app/projects/${proj.id}`} className={styles.cardTitleLink}>
                      <h3 className={styles.cardTitle} title={proj.name}>
                        {proj.name}
                      </h3>
                    </Link>
                    <span className={`${styles.statusPill} ${styles[`tone_${statusMeta.tone}`]}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className={styles.metaRow}>
                    <span className={styles.metaItem}>
                      <AppIcon name="scissors" />
                      <span>
                        {clipTotal} {clipTotal === 1 ? 'clip' : 'clips'}
                      </span>
                    </span>
                    <span className={styles.metaDot} aria-hidden="true">•</span>
                    <span className={styles.metaItem}>Updated {updatedLabel}</span>
                  </div>

                  <div className={styles.cardFooter}>
                    <Link href={`/app/projects/${proj.id}`} className={styles.openProjectBtn}>
                      <span>Open Project</span>
                      <AppIcon name="arrowUpRight" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
