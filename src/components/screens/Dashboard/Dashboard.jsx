'use client';

import React, { useState, useEffect } from 'react';
import styles from './Dashboard.module.scss';
import DashboardMetrics from './components/DashboardMetrics/DashboardMetrics';
import DashboardConnectedAccounts from './components/DashboardConnectedAccounts/DashboardConnectedAccounts';
import DashboardSchedules from './components/DashboardSchedules/DashboardSchedules';
import DashboardProjects from './components/DashboardProjects/DashboardProjects';
import { getHydratedProjects, getStorageInfo } from '@/services/storage';
import { getAllSchedules } from '@/services/schedule/scheduleService';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [storageInfo, setStorageInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchDashboardData() {
      try {
        const [hydratedProjects, quota, allSchedules] = await Promise.all([
          getHydratedProjects(),
          getStorageInfo(),
          getAllSchedules()
        ]);

        if (!active) return;
        setProjects(hydratedProjects || []);
        setStorageInfo(quota);
        setSchedules(allSchedules || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error('[Dashboard] Failed to load workspace metrics:', err);
        setError(err.message || 'Unable to read local workspace data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDashboardData();
    return () => { active = false; };
  }, []);

  // Overview metrics from IndexedDB state
  const totalProjects = projects.length;
  const videosImported = projects.filter((p) => Boolean(p.sourceVideo)).length;
  const clipsCreated = projects.reduce((sum, p) => sum + (p.clipCount || 0), 0);

  let storageUsedValue = '—';
  let storageSubtext = 'Checking browser storage...';
  if (!loading && storageInfo) {
    if (!storageInfo.supported || storageInfo.usageFormatted === 'Unknown') {
      storageUsedValue = 'Unavailable';
      storageSubtext = 'Storage estimate unavailable';
    } else {
      storageUsedValue = storageInfo.usageFormatted;
      storageSubtext =
        storageInfo.quota > 0
          ? `of ${storageInfo.quotaFormatted} (${storageInfo.usagePercent}%)`
          : 'Local IndexedDB footprint';
    }
  }

  return (
    <div className={styles.dashboardContainer}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            ✕
          </button>
        </div>
      )}

      <DashboardMetrics
        loading={loading}
        totalProjects={totalProjects}
        videosImported={videosImported}
        clipsCreated={clipsCreated}
        storageUsedValue={storageUsedValue}
        storageSubtext={storageSubtext}
      />

      <DashboardConnectedAccounts />

      <DashboardSchedules
        schedules={schedules}
        projects={projects}
        loading={loading}
      />

      <DashboardProjects
        projects={projects}
        loading={loading}
      />
    </div>
  );
}
