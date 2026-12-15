'use client';

import React from 'react';
import Link from 'next/link';
import styles from './AutomationList.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

const TRIGGER_META = {
  keyword_dm: { label: 'Keyword in DM', icon: 'hash' },
  comment_post: { label: 'Comment on a Post', icon: 'messageSquare' },
  story_reply: { label: 'Story Reply', icon: 'messageCircle' },
};

function getStatusMeta(status) {
  if (status === 'active') return { label: 'Active', cls: styles.statusActive };
  if (status === 'paused') return { label: 'Paused', cls: styles.statusPaused };
  return { label: 'Draft', cls: styles.statusDraft };
}

export default function AutomationList({
  automations = [],
  loading = false,
  busyId = null,
  onToggleStatus,
  onDelete,
}) {
  return (
    <section className={styles.section} aria-label="Automations">
      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Automations</h2>
          <p className={styles.sectionSubtitle}>Manage saved automation rules, activation status, and edits</p>
        </div>
      </div>

      {loading ? (
        <div className={styles.skeletonCard} aria-busy="true">
          <div className={styles.skeletonRow} />
          <div className={styles.skeletonRow} />
        </div>
      ) : automations.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <AppIcon name="zap" />
          </div>
          <h3 className={styles.emptyTitle}>No DM automations yet</h3>
          <p className={styles.emptyText}>
            Create your first DM automation or pick a template above to set up keyword, comment, or
            story reply triggers.
          </p>
          <Link href="/automations/new" className={styles.emptyBtn}>
            <AppIcon name="plus" strokeWidth={2.25} />
            <span>Create Automation</span>
          </Link>
        </div>
      ) : (
        <div className={styles.listCard}>
          <div className={styles.tableHeader} aria-hidden="true">
            <span>Name</span>
            <span>Trigger</span>
            <span>Status</span>
            <span>Last Activity</span>
            <span className={styles.actionsCol}>Actions</span>
          </div>

          <ul className={styles.listRows}>
            {automations.map((item) => {
              const isActive = item.status === 'active';
              const isBusy = busyId === item.id;
              const trigger = TRIGGER_META[item.triggerType] || { label: 'Trigger', icon: 'zap' };
              const statusMeta = getStatusMeta(item.status);
              const ts = item.lastActivityAt || item.updatedAt;
              const activityLabel = ts
                ? `${formatDisplayDate(ts)} · ${formatDisplayTime(ts)}`
                : 'No activity yet';

              return (
                <li key={item.id} className={styles.row}>
                  <div className={styles.nameCell}>
                    <span className={styles.rowIcon}>
                      <AppIcon name={trigger.icon} />
                    </span>
                    <div className={styles.nameText}>
                      <span className={styles.rowName}>{item.name}</span>
                      {(item.instagramUsername || item.followGate?.enabled || item.analytics?.hasEvents) && (
                        <span className={styles.rowSub}>
                          {[
                            item.instagramUsername ? `@${item.instagramUsername}` : '',
                            item.followGate?.enabled ? 'Follow Gate' : '',
                            item.analytics?.hasEvents
                              ? `${item.analytics.promotionalVisits} promo ${
                                  item.analytics.promotionalVisits === 1 ? 'visit' : 'visits'
                                } · ${item.analytics.accessClicks} link ${
                                  item.analytics.accessClicks === 1 ? 'click' : 'clicks'
                                }`
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={styles.triggerCell}>
                    <span className={styles.mobileLabel}>Trigger</span>
                    <span className={styles.triggerPill}>{trigger.label}</span>
                  </div>

                  <div className={styles.statusCell}>
                    <span className={styles.mobileLabel}>Status</span>
                    <span className={`${styles.statusBadge} ${statusMeta.cls}`}>
                      <span className={styles.statusDot} />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className={styles.activityCell}>
                    <span className={styles.mobileLabel}>Last Activity</span>
                    <span>{activityLabel}</span>
                  </div>

                  <div className={styles.actionsCell}>
                    <Link
                      href={`/automations/new?id=${encodeURIComponent(item.id)}`}
                      className={styles.actionBtn}
                      aria-label={`Edit ${item.name}`}
                    >
                      <AppIcon name="pencil" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => onToggleStatus(item)}
                      disabled={isBusy}
                      aria-label={isActive ? `Deactivate ${item.name}` : `Activate ${item.name}`}
                    >
                      <AppIcon name={isActive ? 'pause' : 'play'} />
                      <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                      onClick={() => onDelete(item)}
                      disabled={isBusy}
                      aria-label={`Delete ${item.name}`}
                      title="Delete automation"
                    >
                      <AppIcon name="trash" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
