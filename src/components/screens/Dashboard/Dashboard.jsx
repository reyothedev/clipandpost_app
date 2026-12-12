'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Dashboard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import DashboardMetrics from './components/DashboardMetrics/DashboardMetrics';
import DashboardSchedules from './components/DashboardSchedules/DashboardSchedules';
import DashboardConnectedAccounts from './components/DashboardConnectedAccounts/DashboardConnectedAccounts';
import DashboardProjects from './components/DashboardProjects/DashboardProjects';
import DashboardActivity from './components/DashboardActivity/DashboardActivity';
import { getHydratedProjects, getStorageInfo } from '@/services/storage';
import { getAllSchedules } from '@/services/schedule/scheduleService';
import { getConnectedAccount } from '@/services/instagram/instagramService';

export default function Dashboard({
  initialInstagramStatus = null,
  initialConnectedNotice = null,
  initialInstagramError = null,
}) {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [storageInfo, setStorageInfo] = useState(null);
  const [accountState, setAccountState] = useState(() => ({
    configured: initialInstagramStatus?.configured !== false,
    account:
      initialInstagramStatus?.connected && initialInstagramStatus?.account
        ? initialInstagramStatus.account
        : null,
    error: initialInstagramStatus?.error || null,
  }));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hasInitialAccount = Boolean(initialInstagramStatus);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [hydratedProjects, quota, allSchedules, igStatus] = await Promise.all([
        getHydratedProjects(),
        getStorageInfo(),
        getAllSchedules(),
        hasInitialAccount ? Promise.resolve(null) : getConnectedAccount(),
      ]);

      setProjects(hydratedProjects || []);
      setStorageInfo(quota);
      setSchedules(allSchedules || []);
      if (igStatus) {
        setAccountState({
          configured: igStatus.configured !== false,
          account: igStatus.connected && igStatus.account ? igStatus.account : null,
          error: igStatus.error || null,
        });
      }
      setError(null);
    } catch (err) {
      console.error('[Dashboard] Failed to load workspace metrics:', err);
      setError(err.message || 'Unable to read workspace data.');
    } finally {
      setLoading(false);
    }
  }, [hasInitialAccount]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const [hydratedProjects, quota, allSchedules, igStatus] = await Promise.all([
          getHydratedProjects(),
          getStorageInfo(),
          getAllSchedules(),
          hasInitialAccount ? Promise.resolve(null) : getConnectedAccount(),
        ]);

        if (!active) return;
        setProjects(hydratedProjects || []);
        setStorageInfo(quota);
        setSchedules(allSchedules || []);
        if (igStatus) {
          setAccountState({
            configured: igStatus.configured !== false,
            account: igStatus.connected && igStatus.account ? igStatus.account : null,
            error: igStatus.error || null,
          });
        }
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error('[Dashboard] Failed to load workspace metrics:', err);
        setError(err.message || 'Unable to read workspace data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [hasInitialAccount]);

  const totalProjects = projects.length;
  const videosImported = projects.filter((p) => Boolean(p.sourceVideo)).length;
  const clipsCreated = projects.reduce((sum, p) => sum + (p.clipCount || 0), 0);
  const publishedPosts = schedules.reduce((sum, s) => sum + (s.publishedCount || 0), 0);
  const queuedPosts = schedules.reduce((sum, s) => sum + (s.pendingCount || 0), 0);
  const failedPosts = schedules.reduce((sum, s) => sum + (s.failedCount || 0), 0);

  let storageSubtext = 'Source videos imported';
  if (!loading && storageInfo?.supported && storageInfo.usageFormatted !== 'Unknown') {
    storageSubtext = `${storageInfo.usageFormatted} in browser storage`;
  }

  const isInstagramConnected = Boolean(accountState.account && accountState.account.username);

  return (
    <div className={styles.dashboardContainer}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <div className={styles.errorContent}>
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
          <div className={styles.errorActions}>
            <button type="button" className={styles.retryBtn} onClick={handleRetry}>
              Retry
            </button>
            <button
              type="button"
              className={styles.dismissBtn}
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              <AppIcon name="x" />
            </button>
          </div>
        </div>
      )}

      <DashboardMetrics
        loading={loading}
        totalProjects={totalProjects}
        videosImported={videosImported}
        clipsCreated={clipsCreated}
        publishedPosts={publishedPosts}
        queuedPosts={queuedPosts}
        failedPosts={failedPosts}
        storageSubtext={storageSubtext}
      />

      <div className={styles.workspaceGrid}>
        <DashboardSchedules
          schedules={schedules}
          projects={projects}
          loading={loading}
          isInstagramConnected={isInstagramConnected}
        />

        <DashboardConnectedAccounts
          account={accountState.account}
          isConfigured={accountState.configured}
          loading={loading}
          fetchError={accountState.error}
          initialSuccessMessage={initialConnectedNotice}
          initialError={initialInstagramError}
          onAccountUpdated={(nextAccount) => {
            setAccountState((prev) => ({ ...prev, account: nextAccount }));
            if (!nextAccount) {
              router.refresh();
            }
          }}
        />
      </div>

      <DashboardProjects
        projects={projects}
        schedules={schedules}
        loading={loading}
      />

      <DashboardActivity
        schedules={schedules}
        projects={projects}
        loading={loading}
      />
    </div>
  );
}
