'use client';

import React from 'react';
import styles from './DashboardMetrics.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function DashboardMetrics({
  loading = false,
  totalProjects = 0,
  videosImported = 0,
  clipsCreated = 0,
  publishedPosts = 0,
  queuedPosts = 0,
  failedPosts = 0,
  storageSubtext = 'Source videos imported',
}) {
  const publishedSubtext =
    failedPosts > 0
      ? `${failedPosts} failed • ${queuedPosts} queued`
      : queuedPosts > 0
      ? `${queuedPosts} queued in schedule`
      : 'Published to Instagram';

  const cards = [
    {
      id: 'projects',
      label: 'Total Projects',
      value: totalProjects,
      subtext: videosImported > 0 ? `${videosImported} with source video` : 'Workspace projects',
      icon: 'folder',
      tone: 'blue',
    },
    {
      id: 'videos',
      label: 'Videos Imported',
      value: videosImported,
      subtext: storageSubtext,
      icon: 'video',
      tone: 'navy',
    },
    {
      id: 'clips',
      label: 'Clips Created',
      value: clipsCreated,
      subtext: queuedPosts > 0 ? `${queuedPosts} queued to publish` : 'Generated video segments',
      icon: 'scissors',
      tone: 'blue',
    },
    {
      id: 'published',
      label: 'Published Posts',
      value: publishedPosts,
      subtext: publishedSubtext,
      icon: 'send',
      tone: 'success',
    },
  ];

  return (
    <section className={styles.metricsSection} aria-label="Overview statistics">
      <div className={styles.metricsGrid}>
        {cards.map((card) => (
          <article key={card.id} className={styles.metricCard}>
            <div className={styles.metricTop}>
              <span className={styles.metricLabel}>{card.label}</span>
              <span
                className={`${styles.metricIcon} ${
                  card.tone === 'success'
                    ? styles.iconSuccess
                    : card.tone === 'navy'
                    ? styles.iconNavy
                    : styles.iconBlue
                }`}
              >
                <AppIcon name={card.icon} />
              </span>
            </div>

            <div className={styles.metricValue}>
              {loading ? <span className={styles.metricSkeleton} aria-label="Loading" /> : card.value}
            </div>

            <div className={styles.metricSubtext}>
              {loading ? <span className={styles.subtextSkeleton} /> : card.subtext}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
