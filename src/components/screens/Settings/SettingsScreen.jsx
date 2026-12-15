'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './SettingsScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InstagramAccountsSection from './components/InstagramAccountsSection/InstagramAccountsSection';
import {
  getConnectedAccount,
  initiateInstagramConnect,
  disconnectAccount,
} from '@/services/instagram/instagramService';

export default function SettingsScreen({ initialError = null, initialNotice = null }) {
  const router = useRouter();
  const [accounts, setAccounts] = useState([]);
  const [previousAccounts, setPreviousAccounts] = useState([]);
  const [isConfigured, setIsConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState(initialNotice);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    const res = await getConnectedAccount({ force: true });
    setAccounts(res.accounts || []);
    setPreviousAccounts(res.previousAccounts || []);
    setIsConfigured(res.configured !== false);
    if (res.error) setError(res.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('instagram_error') || params.has('instagram_connected') || params.has('session_id')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    let active = true;
    getConnectedAccount({ force: true }).then((res) => {
      if (!active) return;
      setAccounts(res.accounts || []);
      setPreviousAccounts(res.previousAccounts || []);
      setIsConfigured(res.configured !== false);
      if (res.error) setError(res.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleConnect = async () => {
    if (connecting || !isConfigured) return;
    setConnecting(true);
    setError(null);
    const res = await initiateInstagramConnect('/settings');
    if (res.success && res.authUrl) {
      window.location.href = res.authUrl;
      return;
    }
    setError(res.error || 'Unable to start Instagram account connection.');
    setConnecting(false);
  };

  const handleDisconnect = async (targetAccount) => {
    setError(null);
    const res = await disconnectAccount(targetAccount?.instagram_user_id || targetAccount?.id);
    if (!res.success) {
      setError(res.error || 'Unable to disconnect Instagram account.');
      return;
    }

    setAccounts(res.accounts || []);
    setPreviousAccounts(res.previousAccounts || []);
    setNotice(`Disconnected @${targetAccount?.username || 'Instagram account'}.`);

    if (!res.connected) {
      router.push('/');
      router.refresh();
    } else {
      await loadAccounts();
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
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={() => setError(null)}
            aria-label="Dismiss error"
          >
            <AppIcon name="x" />
          </button>
        </div>
      )}

      {notice && (
        <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
          <div className={styles.alertContent}>
            <AppIcon name="checkCircle" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
          >
            <AppIcon name="x" />
          </button>
        </div>
      )}

      <InstagramAccountsSection
        accounts={accounts}
        previousAccounts={previousAccounts}
        loading={loading}
        isConfigured={isConfigured}
        connecting={connecting}
        onConnectNew={handleConnect}
        onDisconnectConfirm={handleDisconnect}
      />
    </div>
  );
}
