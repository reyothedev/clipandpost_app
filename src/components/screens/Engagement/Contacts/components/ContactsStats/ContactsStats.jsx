'use client';

import React from 'react';
import styles from './ContactsStats.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function ContactsStats({ stats }) {
  const cards = [
    {
      id: 'total',
      label: 'Total Contacts',
      value: stats?.total || 0,
      subtext: 'Audience members engaged',
      icon: 'users',
      tone: 'blue',
    },
    {
      id: 'converted',
      label: 'Converted Followers',
      value: stats?.convertedFollowers || 0,
      subtext: 'Verified via Follow Gate',
      icon: 'userCheck',
      tone: 'success',
    },
    {
      id: 'pending',
      label: 'Pending Verification',
      value: stats?.pendingFollow || 0,
      subtext: 'Awaiting follow or email',
      icon: 'clock',
      tone: 'warning',
    },
    {
      id: 'emails',
      label: 'Emails Captured',
      value: stats?.emailsCaptured || 0,
      subtext: 'DM lead capture leads',
      icon: 'send',
      tone: 'navy',
    },
  ];

  return (
    <section className={styles.statsGrid} aria-label="Contacts summary">
      {cards.map((card) => (
        <article key={card.id} className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>{card.label}</span>
            <span className={`${styles.statIcon} ${styles[`tone_${card.tone}`]}`}>
              <AppIcon name={card.icon} />
            </span>
          </div>
          <div className={styles.statValue}>{card.value}</div>
          <div className={styles.statSubtext}>{card.subtext}</div>
        </article>
      ))}
    </section>
  );
}
