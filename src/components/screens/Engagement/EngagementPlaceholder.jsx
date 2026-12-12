'use client';

import React from 'react';
import Link from 'next/link';
import styles from './EngagementPlaceholder.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

const PLACEHOLDER_COPY = {
  conversations: {
    title: 'Conversations',
    description:
      'View incoming Instagram direct messages, inspect automated replies, and monitor engagement threads in one place.',
    iconName: 'messageSquare',
  },
  contacts: {
    title: 'Contacts',
    description:
      'Browse Instagram followers and leads who have interacted with your Reels, Stories, or DM automations.',
    iconName: 'users',
  },
};

export default function EngagementPlaceholder({ mode = 'conversations' }) {
  const copy = PLACEHOLDER_COPY[mode] || PLACEHOLDER_COPY.conversations;

  return (
    <div className={styles.pageContainer}>
      <div className={styles.placeholderCard}>
        <div className={styles.iconBox}>
          <AppIcon name={copy.iconName} />
        </div>
        <span className={styles.badge}>Coming Soon</span>
        <h2 className={styles.title}>{copy.title}</h2>
        <p className={styles.description}>{copy.description}</p>

        <div className={styles.actions}>
          <Link href="/app/automations" className={styles.primaryLink}>
            <AppIcon name="zap" />
            <span>Open DM Automations</span>
          </Link>
          <Link href="/app/dashboard" className={styles.secondaryLink}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
