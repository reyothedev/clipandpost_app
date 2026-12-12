'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import styles from './DashboardActivity.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

const EVENT_CONFIG = {
  published: {
    label: 'Clip published successfully',
    badge: 'Published',
    icon: 'checkCircle',
    tone: 'success',
    priority: 2,
    spin: false,
  },
  processing: {
    label: 'Clip processing',
    badge: 'Processing',
    icon: 'loader',
    tone: 'processing',
    priority: 1,
    spin: true,
  },
  failed: {
    label: 'Publishing failure',
    badge: 'Failed',
    icon: 'alertCircle',
    tone: 'error',
    priority: 0,
    spin: false,
  },
  retrying: {
    label: 'Publishing failure — retrying',
    badge: 'Retrying',
    icon: 'alertTriangle',
    tone: 'warning',
    priority: 1,
    spin: false,
  },
  scheduled: {
    label: 'Scheduled post',
    badge: 'Scheduled',
    icon: 'clock',
    tone: 'neutral',
    priority: 3,
    spin: false,
  },
  pending: {
    label: 'Scheduled post',
    badge: 'Queued',
    icon: 'clock',
    tone: 'neutral',
    priority: 3,
    spin: false,
  },
};

export default function DashboardActivity({ schedules = [], projects = [], loading = false }) {
  const events = useMemo(() => {
    const projectMap = new Map();
    projects.forEach((p) => projectMap.set(p.id, p.name));

    const items = [];
    schedules.forEach((sch) => {
      const projectName = projectMap.get(sch.projectId) || 'Untitled Project';
      (sch.entries || []).forEach((entry) => {
        const meta = EVENT_CONFIG[entry.status];
        if (!meta || !entry.scheduled_at) return;
        const ts = new Date(entry.scheduled_at).getTime();
        if (Number.isNaN(ts)) return;

        items.push({
          id: entry.id,
          projectId: sch.projectId,
          projectName,
          clipName: entry.clip_name || `Clip ${entry.sequence}`,
          scheduledAt: entry.scheduled_at,
          ts,
          ...meta,
        });
      });
    });

    items.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      if (a.priority === 3) return a.ts - b.ts;
      return b.ts - a.ts;
    });

    return items.slice(0, 6);
  }, [schedules, projects]);

  if (loading || events.length === 0) {
    return null;
  }

  return (
    <section className={styles.section} aria-label="Recent Activity">
      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Recent Activity</h2>
          <p className={styles.sectionSubtitle}>Latest publishing and schedule events</p>
        </div>
      </div>

      <div className={styles.activityCard}>
        <ul className={styles.activityList}>
          {events.map((ev) => (
            <li key={ev.id} className={styles.activityItem}>
              <Link
                href={`/app/projects/${ev.projectId}?stage=schedule`}
                className={styles.activityLink}
              >
                <span className={`${styles.eventIcon} ${styles[`tone_${ev.tone}`]}`}>
                  <AppIcon name={ev.icon} spin={ev.spin} />
                </span>

                <div className={styles.eventMain}>
                  <div className={styles.eventTitle}>
                    <span className={styles.eventVerb}>{ev.label}</span>
                    <span className={styles.eventClip}>{ev.clipName}</span>
                  </div>
                  <div className={styles.eventMeta}>
                    <span>{ev.projectName}</span>
                    <span aria-hidden="true">•</span>
                    <time dateTime={ev.scheduledAt}>
                      {formatDisplayDate(ev.scheduledAt)} at {formatDisplayTime(ev.scheduledAt)}
                    </time>
                  </div>
                </div>

                <span className={`${styles.statusTag} ${styles[`tone_${ev.tone}`]}`}>
                  {ev.badge}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
