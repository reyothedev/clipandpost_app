'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Dashboard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import DashboardMetrics from './components/DashboardMetrics/DashboardMetrics';
import DashboardSchedules from './components/DashboardSchedules/DashboardSchedules';
import DashboardConnectedAccounts from './components/DashboardConnectedAccounts/DashboardConnectedAccounts';
import DashboardAutomations from './components/DashboardAutomations/DashboardAutomations';
import { getHydratedProjects } from '@/services/storage';
import { getAllSchedules } from '@/services/schedule/scheduleService';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import { listAutomations } from '@/services/automations/automationsService';

function buildAccountState(igStatus) {
  const accounts = Array.isArray(igStatus?.accounts)
    ? igStatus.accounts
    : igStatus?.account
    ? [igStatus.account]
    : [];
  return {
    configured: igStatus?.configured !== false,
    accounts,
    previousAccounts: Array.isArray(igStatus?.previousAccounts) ? igStatus.previousAccounts : [],
    error: igStatus?.error || null,
  };
}

export default function Dashboard({
  initialInstagramStatus = null,
  initialConnectedNotice = null,
  initialInstagramError = null,
}) {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [automationsError, setAutomationsError] = useState(null);
  const [accountState, setAccountState] = useState(() => buildAccountState(initialInstagramStatus));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hasInitialAccount = Boolean(initialInstagramStatus);

  const loadSnapshot = useCallback(async () => {
    const [hydratedProjects, allSchedules, igStatus, automationsRes] = await Promise.all([
      getHydratedProjects(),
      getAllSchedules(),
      hasInitialAccount ? Promise.resolve(null) : getConnectedAccount(),
      listAutomations()
        .then((items) => ({ items, err: null }))
        .catch((err) => ({ items: [], err: err.message || 'Unable to load automations.' })),
    ]);
    return { hydratedProjects, allSchedules, igStatus, automationsRes };
  }, [hasInitialAccount]);

  const applySnapshot = useCallback(({ hydratedProjects, allSchedules, igStatus, automationsRes }) => {
    setProjects(hydratedProjects || []);
    setSchedules(allSchedules || []);
    setAutomations(automationsRes.items || []);
    setAutomationsError(automationsRes.err);
    if (igStatus) setAccountState(buildAccountState(igStatus));
    setError(null);
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    try {
      applySnapshot(await loadSnapshot());
    } catch (err) {
      console.error('[Dashboard] Failed to load workspace metrics:', err);
      setError(err.message || 'Unable to read workspace data.');
    } finally {
      setLoading(false);
    }
  }, [applySnapshot, loadSnapshot]);

  useEffect(() => {
    let active = true;
    loadSnapshot()
      .then((snap) => {
        if (active) applySnapshot(snap);
      })
      .catch((err) => {
        if (!active) return;
        console.error('[Dashboard] Failed to load workspace metrics:', err);
        setError(err.message || 'Unable to read workspace data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applySnapshot, loadSnapshot]);

  const { totalProjects, clipsCreated, scheduledPosts, publishedPosts } = useMemo(() => {
    const schedMap = new Map(schedules.map((s) => [s.projectId, s]));
    const clips = projects.reduce(
      (sum, p) => sum + (p.clipCount || schedMap.get(p.id)?.clipCount || 0),
      0
    );
    const scheduled = schedules.reduce((sum, s) => sum + (s.pendingCount || 0), 0);
    const published = schedules.reduce((sum, s) => sum + (s.publishedCount || 0), 0);
    return { totalProjects: projects.length, clipsCreated: clips, scheduledPosts: scheduled, publishedPosts: published };
  }, [projects, schedules]);

  return (
    <div className={styles.dashboardContainer}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <div className={styles.errorContent}>
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
          <div className={styles.errorActions}>
            <button type="button" className={styles.retryBtn} onClick={handleRetry}>Retry</button>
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
        clipsCreated={clipsCreated}
        scheduledPosts={scheduledPosts}
        publishedPosts={publishedPosts}
      />

      <div className={styles.workspaceGrid}>
        <DashboardSchedules
          schedules={schedules}
          projects={projects}
          loading={loading}
          isInstagramConnected={Boolean(accountState.accounts.length > 0)}
        />

        <DashboardConnectedAccounts
          accounts={accountState.accounts}
          previousAccounts={accountState.previousAccounts}
          isConfigured={accountState.configured}
          loading={loading}
          fetchError={accountState.error}
          initialSuccessMessage={initialConnectedNotice}
          initialError={initialInstagramError}
          onAccountsUpdated={({ accounts: nextAccounts, previousAccounts: nextPrev }) => {
            setAccountState((prev) => ({
              ...prev,
              accounts: nextAccounts || [],
              previousAccounts: nextPrev ?? prev.previousAccounts,
            }));
            if (!nextAccounts || nextAccounts.length === 0) router.refresh();
          }}
        />
      </div>

      <DashboardAutomations
        automations={automations}
        loading={loading}
        error={automationsError}
        onRetry={handleRetry}
      />
    </div>
  );
}
