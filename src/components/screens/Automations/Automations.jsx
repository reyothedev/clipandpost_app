'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import styles from './Automations.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import AutomationStats from './components/AutomationStats/AutomationStats';
import AutomationTemplates from './components/AutomationTemplates/AutomationTemplates';
import AutomationList from './components/AutomationList/AutomationList';
import {
  listAutomations,
  updateAutomation,
  deleteAutomation,
} from '@/services/automations/automationsService';

export default function Automations({ initialSuccess = null }) {
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(initialSuccess);

  const loadAutomations = useCallback(async () => {
    try {
      const items = await listAutomations();
      setAutomations(items);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load DM automations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('notice')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    let active = true;
    async function init() {
      try {
        const items = await listAutomations();
        if (!active) return;
        setAutomations(items);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load DM automations.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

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
      setAutomations((prev) => prev.filter((a) => a.id !== item.id));
      setSuccessMessage(`Deleted "${item.name}".`);
    } catch (err) {
      setError(err.message || 'Failed to delete automation.');
    } finally {
      setBusyId(null);
    }
  };

  const totalAutomations = automations.length;
  const activeAutomations = automations.filter((a) => a.status === 'active').length;
  const conversations = automations.reduce((sum, a) => sum + (a.conversationsCount || 0), 0);
  const automatedReplies = automations.reduce((sum, a) => sum + (a.repliesCount || 0), 0);

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageIntro}>
        <div className={styles.introCopy}>
          <h2 className={styles.pageTitle}>DM Automations</h2>
          <p className={styles.pageDescription}>
            Automate Instagram DM replies using keyword triggers, post comments, and Story replies.
          </p>
        </div>

        <Link href="/app/automations/new" className={styles.createBtn}>
          <AppIcon name="plus" strokeWidth={2.25} />
          <span>Create Automation</span>
        </Link>
      </div>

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

      <AutomationStats
        totalAutomations={totalAutomations}
        activeAutomations={activeAutomations}
        conversations={conversations}
        automatedReplies={automatedReplies}
      />

      <AutomationTemplates />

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
