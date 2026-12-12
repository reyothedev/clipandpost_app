'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import styles from './PublishedOverview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import PublishedPostList from './components/PublishedPostList/PublishedPostList';
import { getAllProjects } from '@/services/storage';
import { getAllSchedules } from '@/services/schedule/scheduleService';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

export default function PublishedOverview() {
  const [schedules, setSchedules] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [allSchedules, localProjects] = await Promise.all([
        getAllSchedules(),
        getAllProjects().catch(() => []),
      ]);
      setSchedules(allSchedules || []);
      setProjects(localProjects || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load published posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [allSchedules, localProjects] = await Promise.all([
          getAllSchedules(),
          getAllProjects().catch(() => []),
        ]);
        if (!active) return;
        setSchedules(allSchedules || []);
        setProjects(localProjects || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load published posts.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const publishedPosts = useMemo(() => {
    const projectMap = new Map(projects.map((p) => [p.id, p]));
    const items = [];
    schedules.forEach((sch) => {
      const projectName = projectMap.get(sch.projectId)?.name || sch.projectName || 'Untitled Project';
      (sch.entries || []).forEach((entry) => {
        if (entry.status !== 'published') return;
        const publishedAt = entry.published_at || entry.scheduled_at;
        items.push({
          ...entry,
          projectId: sch.projectId,
          projectName,
          thumbnailStorageKey: sch.thumbnailStorageKey,
          caption: entry.resolved_caption || sch.caption || '',
          publishedAt,
        });
      });
    });
    return items.sort(
      (a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()
    );
  }, [schedules, projects]);

  const projectOptions = useMemo(() => {
    const map = new Map();
    publishedPosts.forEach((item) => {
      if (!map.has(item.projectId)) map.set(item.projectId, item.projectName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedPosts.filter((item) => {
      if (projectFilter !== 'all' && item.projectId !== projectFilter) return false;
      if (!q) return true;
      return (
        String(item.clip_name || '').toLowerCase().includes(q) ||
        String(item.projectName || '').toLowerCase().includes(q) ||
        String(item.caption || '').toLowerCase().includes(q)
      );
    });
  }, [publishedPosts, projectFilter, search]);

  const latestLabel = publishedPosts[0]?.publishedAt
    ? `${formatDisplayDate(publishedPosts[0].publishedAt)} · ${formatDisplayTime(publishedPosts[0].publishedAt)}`
    : 'No posts yet';

  return (
    <div className={styles.pageContainer}>
      {error && (
        <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
          <div className={styles.alertContent}>
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
          <button type="button" className={styles.retryBtn} onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.toneSuccess}`}>
            <AppIcon name="checkCircle" />
          </div>
          <div className={styles.statCopy}>
            <span className={styles.statValue}>{loading ? '—' : publishedPosts.length}</span>
            <span className={styles.statLabel}>Published Clips</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.toneBlue}`}>
            <AppIcon name="folder" />
          </div>
          <div className={styles.statCopy}>
            <span className={styles.statValue}>{loading ? '—' : projectOptions.length}</span>
            <span className={styles.statLabel}>Published Projects</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.toneNavy}`}>
            <AppIcon name="instagram" />
          </div>
          <div className={styles.statCopy}>
            <span className={styles.statValueSmall}>{loading ? '—' : latestLabel}</span>
            <span className={styles.statLabel}>Latest Publish</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={styles.skeletonCard} aria-busy="true">
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
        </div>
      ) : publishedPosts.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <AppIcon name="checkCircle" />
          </div>
          <h2 className={styles.emptyTitle}>No published posts yet</h2>
          <p className={styles.emptyText}>
            Once your scheduled clips finish publishing or you click Publish Now, they will appear
            here with direct Instagram links.
          </p>
          <div className={styles.emptyActions}>
            <Link href="/schedule" className={styles.primaryBtn}>
              <AppIcon name="calendar" />
              <span>View Schedule</span>
            </Link>
            <Link href="/projects" className={styles.secondaryBtn}>
              <AppIcon name="folder" />
              <span>Open Projects</span>
            </Link>
          </div>
        </div>
      ) : (
        <PublishedPostList
          posts={filteredPosts}
          projectOptions={projectOptions}
          search={search}
          onSearchChange={setSearch}
          projectFilter={projectFilter}
          onProjectFilterChange={setProjectFilter}
        />
      )}
    </div>
  );
}
