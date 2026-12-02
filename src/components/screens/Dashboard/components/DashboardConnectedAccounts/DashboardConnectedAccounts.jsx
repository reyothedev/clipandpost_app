'use client';

import React, { useState, useEffect } from 'react';
import styles from './DashboardConnectedAccounts.module.scss';
import DisconnectConfirmModal from './DisconnectConfirmModal';
import {
  getConnectedAccount,
  initiateInstagramConnect,
  disconnectAccount
} from '@/services/instagram/instagramService';

export default function DashboardConnectedAccounts() {
  const [account, setAccount] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('instagram_connected') === 'true'
      ? 'Instagram account successfully connected.'
      : null;
  });
  const [error, setError] = useState(() => {
    if (typeof window === 'undefined') return null;
    const err = new URLSearchParams(window.location.search).get('instagram_error');
    return err ? decodeURIComponent(err) : null;
  });

  useEffect(() => {
    let active = true;
    async function fetchAccountData() {
      try {
        const result = await getConnectedAccount();
        if (!active) return;
        setIsConfigured(result.configured);
        setAccount(result.connected && result.account ? result.account : null);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('instagram_connected') || params.has('instagram_error')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    fetchAccountData();
    return () => { active = false; };
  }, []);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    const result = await initiateInstagramConnect();
    if (result.success && result.authUrl) {
      window.location.href = result.authUrl;
    } else {
      setError(result.error || 'Failed to start Instagram connection.');
      setIsConnecting(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    setIsDisconnecting(true);
    setError(null);
    const result = await disconnectAccount(account?.instagram_user_id);
    if (result.success) {
      setAccount(null);
      setShowDisconnectModal(false);
      setSuccessMessage('Instagram account disconnected.');
    } else {
      setError(result.error || 'Failed to disconnect account.');
    }
    setIsDisconnecting(false);
  };

  const isConnected = Boolean(account && account.username);

  return (
    <section className={styles.section} aria-label="Connected Accounts">
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Connected Accounts</h3>
        <p className={styles.sectionSubtitle}>Manage social accounts connected to ClipAndPost.</p>
      </div>

      {error && (
        <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.alertDismiss} onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {successMessage && (
        <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
          <span>{successMessage}</span>
          <button type="button" className={styles.alertDismiss} onClick={() => setSuccessMessage(null)}>✕</button>
        </div>
      )}

      <div className={styles.accountsGrid}>
        {loading ? (
          <div className={styles.skeletonCard} aria-busy="true">
            <div className={styles.skeletonHeader}>
              <div className={`${styles.skeletonIcon} ${styles.shimmer}`} />
              <div className={`${styles.skeletonLineSm} ${styles.shimmer}`} />
            </div>
            <div className={`${styles.skeletonLineMd} ${styles.shimmer}`} />
            <div className={`${styles.skeletonBtn} ${styles.shimmer}`} />
          </div>
        ) : (
          <div className={`${styles.accountCard} ${isConnected ? styles.cardConnected : styles.cardDisconnected}`}>
            <div className={styles.cardTop}>
              <div className={styles.platformInfo}>
                <div className={styles.platformIconWrapper}>
                  <svg className={styles.instagramSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </div>
                <div className={styles.platformDetails}>
                  <h4 className={styles.platformName}>Instagram</h4>
                  <p className={styles.platformSubtext}>
                    {isConnected ? 'Professional Publishing' : 'Direct Publishing & Scheduling'}
                  </p>
                </div>
              </div>

              <span className={`${styles.statusBadge} ${isConnected ? styles.statusConnected : styles.statusNotConnected}`}>
                <span className={styles.statusDot} />
                {isConnected ? 'Connected' : 'Not connected'}
              </span>
            </div>

            {!isConfigured && !isConnected && (
              <div className={styles.configNotice}>
                ⚠️ Meta credentials not configured. Please set App ID &amp; Secret in environment.
              </div>
            )}

            <div className={styles.cardBody}>
              {isConnected ? (
                <div className={styles.userProfile}>
                  {account.profile_picture_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={account.profile_picture_url} alt={account.username} className={styles.profileAvatar} />
                  ) : (
                    <div className={styles.avatarFallback}>{(account.username || 'IG').slice(0, 2).toUpperCase()}</div>
                  )}
                  <span className={styles.userHandle}>@{account.username}</span>
                </div>
              ) : (
                <span className={styles.platformSubtext}>Status: Not connected</span>
              )}

              <div className={styles.cardActions}>
                {isConnected ? (
                  <button
                    type="button"
                    className={styles.disconnectBtn}
                    onClick={() => setShowDisconnectModal(true)}
                    disabled={isDisconnecting}
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.connectBtn}
                    onClick={handleConnect}
                    disabled={isConnecting || !isConfigured}
                  >
                    {isConnecting ? 'Connecting...' : 'Connect Instagram'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <DisconnectConfirmModal
        isOpen={showDisconnectModal}
        username={account?.username}
        isLoading={isDisconnecting}
        onClose={() => setShowDisconnectModal(false)}
        onConfirm={handleConfirmDisconnect}
      />
    </section>
  );
}
