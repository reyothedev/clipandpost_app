'use client';

import React from 'react';
import styles from './AutomationStats.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function AutomationStats({
  totalAutomations = 0,
  activeAutomations = 0,
  conversations = 0,
  automatedReplies = 0,
}) {
  const cards = [
    {
      id: 'total',
      label: 'Total Automations',
      value: totalAutomations,
      subtext: 'Configured DM workflows',
      icon: 'zap',
      tone: 'blue',
    },
    {
      id: 'active',
      label: 'Active Automations',
      value: activeAutomations,
      subtext: activeAutomations > 0 ? 'Ready for triggers' : 'None currently active',
      icon: 'checkCircle',
      tone: 'success',
    },
    {
      id: 'conversations',
      label: 'Conversations',
      value: conversations,
      subtext: 'Triggered DM threads',
      icon: 'messageSquare',
      tone: 'navy',
    },
    {
      id: 'replies',
      label: 'Automated Replies',
      value: automatedReplies,
      subtext: 'Messages sent by rules',
      icon: 'send',
      tone: 'blue',
    },
  ];

  return (
    <section className={styles.statsSection} aria-label="DM Automation statistics">
      <div className={styles.statsGrid}>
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
      </div>
    </section>
  );
}
