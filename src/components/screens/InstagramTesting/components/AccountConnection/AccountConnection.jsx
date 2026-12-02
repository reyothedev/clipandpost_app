'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './AccountConnection.module.scss';
import { API_BASE_URL } from '@/constants/api';

export default function AccountConnection() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchAccountStatus = useCallback(async (sessionIdOverride = null) => {
    try {
      setLoading(true);
      const url = new URL(`${API_BASE_URL}/api/instagram/account`);
      const storedSession = sessionIdOverride || (typeof window !== 'undefined' ? sessionStorage.getItem('ig_session') : null);
      if (storedSession) {
        url.searchParams.set('session_id', storedSession);
      }

      const res = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error(`Failed to check account status (HTTP ${res.status})`);
      }

      const data = await res.json();
      if (data.connected && data.account) {
        setAccount(data.account);
      } else {
        setAccount(null);
      }
    } catch (err) {
      // Backend may be offline or unreachable
      console.warn('[AccountConnection] Status check notice:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const connectedParam = params.get('instagram_connected');
    const errorParam = params.get('instagram_error');
    const sessionParam = params.get('session_id');

    if (sessionParam) {
      sessionStorage.setItem('ig_session', sessionParam);
    }

    if (connectedParam === 'true') {
      setSuccessMessage('Instagram Professional account connected successfully!');
      setError(null);
      fetchAccountStatus(sessionParam);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (errorParam) {
      setError(decodeURIComponent(errorParam));
      setSuccessMessage(null);
      fetchAccountStatus();
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      fetchAccountStatus();
    }
  }, [fetchAccountStatus]);

  const handleConnect = async () => {
    try {
      setActionLoading(true);
      setError(null);

      const res = await fetch(`${API_BASE_URL}/api/instagram/connect?json=true`, {
        method: 'GET',
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.authUrl) {
        throw new Error(data.message || 'Failed to initiate Instagram OAuth connection.');
      }

      // Redirect browser to Meta / Instagram authorization dialog
      window.location.href = data.authUrl;
    } catch (err) {
      setError(err.message || 'Unable to connect to Instagram. Ensure the backend server is running.');
      setActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setActionLoading(true);
      setError(null);

      const storedSession = typeof window !== 'undefined' ? sessionStorage.getItem('ig_session') : null;

      const res = await fetch(`${API_BASE_URL}/api/instagram/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ session_id: storedSession })
      });

      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('ig_session');
      }

      const data = await res.json();
      if (data.success) {
        setAccount(null);
        setSuccessMessage('Instagram account disconnected.');
      }
    } catch (err) {
      setError(err.message || 'Failed to disconnect Instagram account.');
    } finally {
      setActionLoading(false);
    }
  };

  const isConnected = Boolean(account && account.username);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <div className={styles.iconWrapper}>
            <svg className={styles.instagramIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </div>
          <div>
            <h2 className={styles.title}>Instagram Account Connection</h2>
            <p className={styles.subtitle}>
              Meta Business Login for Instagram Professional (Creator &amp; Business) accounts.
            </p>
          </div>
        </div>

        <div className={styles.statusBadgeWrapper}>
          <span className={`${styles.statusBadge} ${isConnected ? styles.statusConnected : styles.statusDisconnected}`}>
            <span className={styles.statusDot} />
            {loading ? 'Checking...' : isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {error && (
        <div className={styles.alertError}>
          <span>{error}</span>
          <button type="button" className={styles.alertDismiss} onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {successMessage && (
        <div className={styles.alertSuccess}>
          <span>{successMessage}</span>
          <button type="button" className={styles.alertDismiss} onClick={() => setSuccessMessage(null)}>✕</button>
        </div>
      )}

      <div className={styles.content}>
        {loading ? (
          <div className={styles.skeletonCard}>
            <div className={styles.skeletonDot} />
            <span className={styles.skeletonText}>Checking Instagram authorization status...</span>
          </div>
        ) : isConnected ? (
          <div className={styles.accountCard}>
            <div className={styles.accountAvatar}>
              {account.profile_picture_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={account.profile_picture_url} alt={account.username} className={styles.avatarImg} />
              ) : (
                <span>{(account.username || 'IG').slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div className={styles.accountDetails}>
              <div className={styles.accountHandleRow}>
                <span className={styles.accountHandle}>@{account.username}</span>
                <span className={styles.accountType}>{account.account_type || 'PROFESSIONAL'}</span>
              </div>
              <div className={styles.accountMeta}>
                <span>Instagram ID: <strong>{account.instagram_user_id}</strong></span>
                {account.account_name && account.account_name !== account.username && (
                  <>
                    <span className={styles.separator}>•</span>
                    <span>Name: <strong>{account.account_name}</strong></span>
                  </>
                )}
              </div>
            </div>
            <div className={styles.accountActions}>
              <button
                type="button"
                className={styles.disconnectButton}
                onClick={handleDisconnect}
                disabled={actionLoading}
              >
                {actionLoading ? 'Disconnecting...' : 'Disconnect'}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>
              Authorize ClipAndPost to publish videos to your Instagram Professional (Creator or Business) account via Meta Business Login.
            </p>
            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.connectButton}
                onClick={handleConnect}
                disabled={actionLoading}
              >
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                {actionLoading ? 'Redirecting to Meta...' : 'Connect Instagram'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.footerNote}>
        <span className={styles.noteLabel}>Required Permissions:</span>
        <span className={styles.notePermissions}>instagram_business_basic, instagram_business_content_publish</span>
      </div>
    </section>
  );
}
