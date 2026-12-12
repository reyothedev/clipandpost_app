'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardAutomations.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

const TRIGGER_LABELS = {
  keyword_dm: { label: 'Keyword', icon: 'hash' },
  comment_post: { label: 'Comment', icon: 'messageSquare' },
  story_reply: { label: 'Story Reply', icon: 'messageCircle' },
};

export default function DashboardAutomations({
  automations = [],
  loading = false,
  error = null,
  onRetry,
}) {
  const { totalAutomations, activeAutomations, conversationsValue, repliesValue, recentItems } =
    useMemo(() => {
      const total = automations.length;
      const active = automations.filter((a) => a.status === 'active').length;

      const hasTrackedConversations = automations.some((a) => (a.conversationsCount || 0) > 0);
      const hasTrackedReplies = automations.some((a) => (a.repliesCount || 0) > 0);

      const conversations = hasTrackedConversations
        ? automations.reduce((sum, a) => sum + (a.conversationsCount || 0), 0)
        : null;
      const replies = hasTrackedReplies
        ? automations.reduce((sum, a) => sum + (a.repliesCount || 0), 0)
        : null;

      const sorted = [...automations].sort((a, b) => {
        const tsA = new Date(a.lastActivityAt || a.updatedAt || 0).getTime();
        const tsB = new Date(b.lastActivityAt || b.updatedAt || 0).getTime();
        return tsB - tsA;
      });

      return {
        totalAutomations: total,
        activeAutomations: active,
        conversationsValue: conversations,
        repliesValue: replies,
        recentItems: sorted.slice(0, 4),
      };
    }, [automations]);

  const cards = [
    {
      id: 'total-automations',
      label: 'Total Automations',
      value: totalAutomations,
      description: 'Created DM automations',
      icon: 'zap',
      tone: 'blue',
    },
    {
      id: 'active-automations',
      label: 'Active Automations',
      value: activeAutomations,
      description: activeAutomations > 0 ? 'Currently active rules' : 'None currently active',
      icon: 'checkCircle',
      tone: 'success',
    },
    {
      id: 'conversations',
      label: 'Conversations',
      value: conversationsValue === null ? '—' : conversationsValue,
      description:
        conversationsValue === null ? 'Tracking not enabled yet' : 'Handled by automations',
      icon: 'messageSquare',
      tone: conversationsValue === null ? 'neutral' : 'navy',
    },
    {
      id: 'automated-replies',
      label: 'Automated Replies',
      value: repliesValue === null ? '—' : repliesValue,
      description:
        repliesValue === null ? 'Tracking not enabled yet' : 'Successfully sent replies',
      icon: 'send',
      tone: repliesValue === null ? 'neutral' : 'blue',
    },
  ];

  return (
    <section className={styles.section} aria-label="DM Automation Overview">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>DM Automation Overview</h2>
        <Link href="/automations" className={styles.viewAllLink}>
          <span>View All Automations</span>
          <AppIcon name="chevronRight" />
        </Link>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          {onRetry && (
            <button type="button" className={styles.retryBtn} onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      )}

      <div className={styles.metricsGrid}>
        {cards.map((card) => (
          <article key={card.id} className={styles.metricCard}>
            <div className={styles.metricTop}>
              <span className={styles.metricLabel}>{card.label}</span>
              <span className={`${styles.metricIcon} ${styles[`tone_${card.tone}`]}`}>
                <AppIcon name={card.icon} />
              </span>
            </div>
            <div className={styles.metricValue}>
              {loading ? <span className={styles.metricSkeleton} aria-label="Loading" /> : card.value}
            </div>
            <div className={styles.metricDesc}>
              {loading ? <span className={styles.descSkeleton} /> : card.description}
            </div>
          </article>
        ))}
      </div>

      <div className={styles.activityCard}>
        <div className={styles.activityHeader}>
          <h3 className={styles.activityTitle}>Recent Automation Activity</h3>
          {recentItems.length > 0 && (
            <Link href="/automations" className={styles.manageLink}>
              Manage Automations
            </Link>
          )}
        </div>

        {loading ? (
          <div className={styles.skeletonList} aria-busy="true">
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
          </div>
        ) : recentItems.length === 0 ? (
          <div className={styles.emptyBox}>
            <p className={styles.emptyText}>
              No automations yet. Create your first DM automation to start engaging with your audience.
            </p>
            <Link href="/automations/new" className={styles.createBtn}>
              <AppIcon name="plus" strokeWidth={2.25} />
              <span>Create Automation</span>
            </Link>
          </div>
        ) : (
          <ul className={styles.activityList}>
            {recentItems.map((item) => {
              const trigger = TRIGGER_LABELS[item.triggerType] || { label: 'Trigger', icon: 'zap' };
              const isActive = item.status === 'active';
              const ts = item.lastActivityAt || item.updatedAt;
              const activityLabel = ts
                ? `${formatDisplayDate(ts)} · ${formatDisplayTime(ts)}`
                : 'No activity yet';

              return (
                <li key={item.id}>
                  <Link
                    href={`/automations/new?id=${encodeURIComponent(item.id)}`}
                    className={styles.activityRow}
                  >
                    <span className={styles.rowIcon}>
                      <AppIcon name={trigger.icon} />
                    </span>
                    <div className={styles.rowMain}>
                      <div className={styles.rowName}>{item.name}</div>
                      <div className={styles.rowMeta}>
                        <span>{trigger.label}</span>
                        <span aria-hidden="true">•</span>
                        <span>{activityLabel}</span>
                      </div>
                    </div>
                    <span
                      className={`${styles.statusBadge} ${
                        isActive ? styles.statusActive : styles.statusInactive
                      }`}
                    >
                      {isActive ? 'Active' : 'Inactive'}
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
