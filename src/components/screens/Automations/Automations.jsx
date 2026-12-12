'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Automations.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import AutomationList from './components/AutomationList/AutomationList';
import {
  listAutomations,
  updateAutomation,
  deleteAutomation,
} from '@/services/automations/automationsService';

export default function Automations({ initialSuccess = null }) {
  const router = useRouter();
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(initialSuccess);

  const loadAutomations = useCallback(async () => {
    let redirecting = false;
    try {
      const items = await listAutomations();
      if (items.length === 0) {
        redirecting = true;
        router.replace('/app/automations/new');
        return;
      }
      setAutomations(items);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load DM automations.');
    } finally {
      if (!redirecting) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('notice')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    let active = true;
    let redirecting = false;
    async function init() {
      try {
        const items = await listAutomations();
        if (!active) return;
        if (items.length === 0) {
          redirecting = true;
          router.replace('/app/automations/new');
          return;
        }
        setAutomations(items);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load DM automations.');
      } finally {
        if (active && !redirecting) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [router]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'active' ? 'paused' : 'active';
    setBusyId(item.id);
    setError(null);
    try {
      const updated = await updateAutomation(item.id, { status: nextStatus });
      setAutomations((prev) => prev.map((a) => (a.id === item.id ? updated : a)));
      setSuccessMessage(
        nextStatus === 'active'
          ? `"${item.name}" is now active.`
          : `"${item.name}" has been deactivated.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update automation status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    setBusyId(item.id);
    setError(null);
    try {
      await deleteAutomation(item.id);
      const nextItems = automations.filter((a) => a.id !== item.id);
      if (nextItems.length === 0) {
        router.replace('/app/automations/new');
        return;
      }
      setAutomations(nextItems);
      setSuccessMessage(`Deleted "${item.name}".`);
    } catch (err) {
      setError(err.message || 'Failed to delete automation.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={styles.pageContainer}>
      {error && (
        <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
          <div className={styles.alertContent}>
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
          <div className={styles.alertActions}>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={() => {
                setLoading(true);
                loadAutomations();
              }}
            >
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

      {successMessage && (
        <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
          <div className={styles.alertContent}>
            <AppIcon name="checkCircle" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss message"
          >
            <AppIcon name="x" />
          </button>
        </div>
      )}

      <AutomationList
        automations={automations}
        loading={loading}
        busyId={busyId}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />
    </div>
  );
}
