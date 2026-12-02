'use client';

import React from 'react';
import Link from 'next/link';
import styles from './DashboardProjects.module.scss';
import ThumbnailImage from '@/components/screens/Projects/components/ThumbnailImage/ThumbnailImage';
import { formatBytes } from '@/services/storage';
import { formatDuration } from '@/services/video/metadata';

export default function DashboardProjects({
  projects = [],
  loading = false,
  limit = 6
}) {
  const recentProjects = projects.slice(0, limit);

  return (
    <section className={styles.section} aria-label="Recent Projects">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Recent Projects</h2>
        {projects.length > 0 && (
          <Link href="/projects" className={styles.viewAllLink}>
            View All
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </div>
          <h3 className={styles.emptyTitle}>Your projects will appear here</h3>
          <p className={styles.emptySubtitle}>Create your first project to get started.</p>
          <Link href="/projects/new" className={styles.primaryActionBtn}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Create Project</span>
          </Link>
        </div>
      ) : (
        <div className={styles.projectsGrid}>
          {recentProjects.map((proj) => {
            const video = proj.sourceVideo;
            const hasVideo = Boolean(video);

            return (
              <article key={proj.id} className={styles.projectCard}>
                <Link href={`/projects/${proj.id}`} className={styles.thumbLink}>
                  {video?.thumbnail ? (
                    <ThumbnailImage blob={video.thumbnail} alt={proj.name} className={styles.thumbImg} />
                  ) : (
                    <div className={styles.thumbPlaceholder}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <polygon points="23 7 16 12 23 17 23 7" />
                        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                      </svg>
                      <span>{hasVideo ? 'Video Ready' : 'No Video'}</span>
                    </div>
                  )}

                  {hasVideo && video.duration ? (
                    <span className={styles.durationTag}>{formatDuration(video.duration)}</span>
                  ) : null}
                </Link>

                <div className={styles.cardBody}>
                  <div className={styles.cardHeaderRow}>
                    <Link href={`/projects/${proj.id}`} className={styles.cardTitleLink}>
                      <h3 className={styles.cardTitle}>{proj.name}</h3>
                    </Link>
                    <span className={`${styles.statusPill} ${hasVideo ? styles.statusImported : styles.statusDraft}`}>
                      {hasVideo ? 'Video Imported' : 'Draft'}
                    </span>
                  </div>

                  <div className={styles.cardDetails}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Source Video</span>
                      <span className={styles.detailValue} title={video?.name || ''}>
                        {hasVideo ? video.name : 'Not imported'}
                      </span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Duration / Size</span>
                      <span className={styles.detailValue}>
                        {hasVideo ? `${video.duration ? formatDuration(video.duration) : '—'} • ${formatBytes(video.size)}` : '—'}
                      </span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Clips</span>
                      <span className={styles.detailValue}>{proj.clipCount}</span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Last Updated</span>
                      <span className={styles.detailValue}>
                        {new Date(proj.updatedAt || proj.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <Link href={`/projects/${proj.id}`} className={styles.openProjectBtn}>
                      Open Project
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
