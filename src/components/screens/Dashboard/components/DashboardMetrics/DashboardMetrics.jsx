'use client';

import React from 'react';
import styles from './DashboardMetrics.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function DashboardMetrics({
  loading = false,
  totalProjects = 0,
  clipsCreated = 0,
  scheduledPosts = 0,
  publishedPosts = 0,
}) {
  const cards = [
    {
      id: 'projects',
      label: 'Total Projects',
      value: totalProjects,
      icon: 'folder',
      tone: 'blue',
    },
    {
      id: 'clips',
      label: 'Clips Created',
      value: clipsCreated,
      icon: 'scissors',
      tone: 'navy',
    },
    {
      id: 'scheduled',
      label: 'Scheduled Posts',
      value: scheduledPosts,
      icon: 'calendar',
      tone: 'blue',
    },
    {
      id: 'published',
      label: 'Published Posts',
      value: publishedPosts,
      icon: 'checkCircle',
      tone: 'success',
    },
  ];

  return (
    <section className={styles.metricsSection} aria-label="Overview">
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
          </article>
        ))}
      </div>
    </section>
  );
}
