'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './DashboardConnectedAccounts.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import CompactAccountRow from './components/CompactAccountRow/CompactAccountRow';
import DisconnectConfirmModal from './DisconnectConfirmModal';
import { initiateInstagramConnect, disconnectAccount } from '@/services/instagram/instagramService';
import { getInstagramAvailability } from '../../dashboardUtils';

export default function DashboardConnectedAccounts({
  accounts = [],
  previousAccounts = [],
  isConfigured = true,
  loading = false,
  fetchError = null,
  initialSuccessMessage = null,
  initialError = null,
  onAccountsUpdated,
}) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [disconnectTarget, setDisconnectTarget] = useState(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [successMessage, setSuccessMessage] = useState(initialSuccessMessage);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('instagram_connected') || params.has('instagram_error') || params.has('session_id')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleConnect = async () => {
    if (isConnecting || !isConfigured) return;
    setIsConnecting(true);
    setError(null);
    const result = await initiateInstagramConnect('/');
    if (result.success && result.authUrl) {
      window.location.href = result.authUrl;
    } else {
      setError(result.error || 'Unable to start Instagram connection.');
      setIsConnecting(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    if (!disconnectTarget) return;
    setIsDisconnecting(true);
    setError(null);
    const result = await disconnectAccount(disconnectTarget.instagram_user_id);
    if (result.success) {
      onAccountsUpdated?.({ accounts: result.accounts, previousAccounts: result.previousAccounts });
      setSuccessMessage(`Disconnected @${disconnectTarget.username || 'Instagram account'}.`);
      setDisconnectTarget(null);
    } else {
      setError(result.error || 'Unable to disconnect account.');
    }
    setIsDisconnecting(false);
  };

  const hasConnected = accounts.length > 0;
  const previousAccount = !hasConnected ? previousAccounts[0] || null : null;
  const fallbackInfo = getInstagramAvailability(accounts[0] || null);
  const activeError = error || fetchError;
  const statusToneClass = hasConnected ? styles.statusConnected : styles.statusDisconnected;
  const badgeText = hasConnected ? `${accounts.length} Connected` : 'Disconnected';
  const alertNotice = activeError
    ? { message: activeError, isError: true, onDismiss: () => setError(null) }
    : successMessage
    ? { message: successMessage, isError: false, onDismiss: () => setSuccessMessage(null) }
    : null;

  return (
    <section className={styles.card} aria-label="Instagram Accounts">
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Instagram Accounts</h2>
        <div className={styles.headerRight}>
          {!loading && (
            <span className={`${styles.statusBadge} ${statusToneClass}`}>
              <span className={styles.statusDot} />
              {badgeText}
            </span>
          )}
          <Link href="/settings" className={styles.manageLink}>Manage</Link>
        </div>
      </div>

      {alertNotice && (
        <div
          className={`${styles.alertBox} ${alertNotice.isError ? styles.alertError : styles.alertSuccess}`}
          role={alertNotice.isError ? 'alert' : 'status'}
        >
          <span>{alertNotice.message}</span>
          <button type="button" className={styles.alertDismiss} onClick={alertNotice.onDismiss} aria-label="Dismiss notice">
            <AppIcon name="x" />
          </button>
        </div>
      )}

      {loading ? (
        <div className={styles.skeletonBox} aria-busy="true">
          <div className={styles.skeletonIdentity} />
          <div className={styles.skeletonBtn} />
        </div>
      ) : hasConnected ? (
        <>
          <ul className={styles.accountsList}>
            {accounts.map((acc) => (
              <CompactAccountRow
                key={acc.id || acc.instagram_user_id}
                account={acc}
                busy={isConnecting || isDisconnecting}
                onReconnect={handleConnect}
                onDisconnect={(target) => setDisconnectTarget(target)}
              />
            ))}
          </ul>

          <div className={styles.cardActions}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={handleConnect}
              disabled={isConnecting || isDisconnecting || !isConfigured}
            >
              <AppIcon name={isConnecting ? 'loader' : 'plus'} spin={isConnecting} />
              <span>{isConnecting ? 'Redirecting...' : 'Add Instagram Account'}</span>
            </button>
          </div>
        </>
      ) : (
        <>
          <div className={styles.profileRow}>
            {previousAccount ? (
              <>
                {previousAccount.profile_picture_url && !avatarFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previousAccount.profile_picture_url}
                    alt={`@${previousAccount.username}`}
                    className={styles.profileAvatar}
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <div className={styles.avatarFallback}>
                    {(previousAccount.username || 'IG').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className={styles.profileDetails}>
                  <span className={styles.userHandle}>@{previousAccount.username}</span>
                  <span className={styles.statusText}>Previously connected. Connect to resume publishing.</span>
                </div>
              </>
            ) : (
              <>
                <div className={styles.instagramPlaceholder}><AppIcon name="instagram" /></div>
                <div className={styles.profileDetails}>
                  <span className={styles.disconnectedTitle}>No account connected</span>
                  <span className={styles.statusText}>{fallbackInfo.description}</span>
                </div>
              </>
            )}
          </div>

          <div className={styles.cardActions}>
            <button type="button" className={styles.connectBtn} onClick={handleConnect} disabled={isConnecting || !isConfigured}>
              <AppIcon name="instagram" />
              <span>{isConnecting ? 'Connecting...' : previousAccount ? 'Connect' : 'Connect Instagram'}</span>
            </button>
          </div>
        </>
      )}

      <DisconnectConfirmModal
        isOpen={Boolean(disconnectTarget)}
        username={disconnectTarget?.username}
        isLoading={isDisconnecting}
        onClose={() => !isDisconnecting && setDisconnectTarget(null)}
        onConfirm={handleConfirmDisconnect}
      />
    </section>
  );
}
