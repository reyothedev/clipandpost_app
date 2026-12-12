'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardProjects.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ThumbnailImage from '@/components/screens/Projects/components/ThumbnailImage/ThumbnailImage';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';
import { formatDuration } from '@/services/video/metadata';
import { formatDisplayDate } from '@/services/schedule/scheduleCalculator';

export default function DashboardProjects({
  projects = [],
  schedules = [],
  loading = false,
  limit = 4,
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
        <h2 className={styles.sectionTitle}>Recent Projects</h2>
        {projects.length > 0 && (
          <Link href="/projects" className={styles.viewAllLink}>
            <span>View All Projects</span>
            <AppIcon name="chevronRight" />
          </Link>
        )}
      </div>

      {loading ? (
        <div className={styles.projectsGrid}>
          {[1, 2, 3, 4].map((n) => (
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
          <span className={styles.emptyIcon}>
            <AppIcon name="film" />
          </span>
          <h3 className={styles.emptyTitle}>No projects yet</h3>
          <p className={styles.emptySubtitle}>
            Create your first video project to generate clips and schedule Reels.
          </p>
          <Link href="/projects/new" className={styles.primaryActionBtn}>
            <AppIcon name="plus" strokeWidth={2.25} />
            <span>New Project</span>
          </Link>
        </div>
      ) : (
        <div className={styles.projectsGrid}>
          {recentProjects.map((proj) => {
            const video = proj.sourceVideo;
            const schedule = scheduleByProjectId.get(proj.id) || null;
            const clipTotal = proj.clipCount || schedule?.clipCount || 0;
            const updatedLabel = formatDisplayDate(proj.updatedAt || proj.createdAt);
            const localThumb = video?.thumbnail || proj.fallbackThumbnail || null;
            const coverUrl = getR2PublicUrl(
              proj.thumbnailStorageKey || schedule?.thumbnailStorageKey
            );
            const firstClipUrl = getR2PublicUrl(proj.firstClipKey);
            const displayDuration = video?.duration || proj.totalDuration || 0;

            return (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className={styles.projectCard}
              >
                <div className={styles.thumbBox}>
                  {localThumb ? (
                    <ThumbnailImage
                      blob={localThumb}
                      alt={proj.name}
                      className={styles.thumbImg}
                    />
                  ) : coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverUrl} alt={proj.name} className={styles.thumbImg} />
                  ) : firstClipUrl ? (
                    <video
                      src={`${firstClipUrl}#t=0.5`}
                      preload="metadata"
                      muted
                      playsInline
                      className={styles.thumbImg}
                    />
                  ) : (
                    <div className={styles.thumbPlaceholder}>
                      <AppIcon name="video" strokeWidth={1.5} />
                    </div>
                  )}

                  {displayDuration > 0 && (
                    <span className={styles.durationTag}>{formatDuration(displayDuration)}</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle} title={proj.name}>
                    {proj.name}
                  </h3>
                  <div className={styles.metaRow}>
                    <span>
                      {clipTotal} {clipTotal === 1 ? 'clip' : 'clips'}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span>Updated {updatedLabel}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
