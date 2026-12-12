'use client';

import React, { useState, useEffect } from 'react';
import styles from './DashboardConnectedAccounts.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import DisconnectConfirmModal from './DisconnectConfirmModal';
import {
  initiateInstagramConnect,
  disconnectAccount,
} from '@/services/instagram/instagramService';
import { getInstagramAvailability } from '../../dashboardUtils';

export default function DashboardConnectedAccounts({
  account = null,
  isConfigured = true,
  loading = false,
  fetchError = null,
  initialSuccessMessage = null,
  initialError = null,
  onAccountUpdated,
}) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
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
      onAccountUpdated?.(null);
      setShowDisconnectModal(false);
      setSuccessMessage('Instagram account disconnected.');
    } else {
      setError(result.error || 'Failed to disconnect account.');
    }
    setIsDisconnecting(false);
  };

  const info = getInstagramAvailability(account);
  const activeError = error || fetchError;
  const statusToneClass = !info.isConnected
    ? styles.statusDisconnected
    : info.isTokenExpired
    ? styles.statusExpired
    : styles.statusConnected;

  const alertNotice = activeError
    ? { message: activeError, isError: true, onDismiss: () => setError(null) }
    : successMessage
    ? { message: successMessage, isError: false, onDismiss: () => setSuccessMessage(null) }
    : null;

  return (
    <section className={styles.card} aria-label="Instagram Account">
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.cardTitle}>Instagram Account</h2>
          <p className={styles.cardSubtitle}>Publishing identity &amp; connection health</p>
        </div>
        {!loading && (
          <span className={`${styles.statusBadge} ${statusToneClass}`}>
            <span className={styles.statusDot} />
            {info.badgeLabel}
          </span>
        )}
      </div>

      {alertNotice && (
        <div className={`${styles.alertBox} ${alertNotice.isError ? styles.alertError : styles.alertSuccess}`} role={alertNotice.isError ? 'alert' : 'status'}>
          <span>{alertNotice.message}</span>
          <button type="button" className={styles.alertDismiss} onClick={alertNotice.onDismiss} aria-label="Dismiss notice">
            <AppIcon name="x" />
          </button>
        </div>
      )}

      {loading ? (
        <div className={styles.skeletonBox} aria-busy="true">
          <div className={styles.skeletonIdentity} />
          <div className={styles.skeletonAvailability} />
          <div className={styles.skeletonBtn} />
        </div>
      ) : (
        <>
          <div className={styles.identityPanel}>
            {info.isConnected ? (
              <div className={styles.profileRow}>
                {account.profile_picture_url && !avatarFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={account.profile_picture_url} alt={`@${account.username}`} className={styles.profileAvatar} onError={() => setAvatarFailed(true)} />
                ) : (
                  <div className={styles.avatarFallback}>{(account.username || 'IG').slice(0, 2).toUpperCase()}</div>
                )}
                <div className={styles.profileDetails}>
                  <span className={styles.userHandle}>@{account.username}</span>
                  <span className={styles.accountMeta}>
                    {account.account_name && account.account_name !== account.username ? account.account_name : 'Instagram Professional Account'}
                  </span>
                </div>
              </div>
            ) : (
              <div className={styles.profileRow}>
                <div className={styles.instagramPlaceholder}><AppIcon name="instagram" /></div>
                <div className={styles.profileDetails}>
                  <span className={styles.disconnectedTitle}>No account connected</span>
                  <span className={styles.accountMeta}>Connect an Instagram Business or Creator account</span>
                </div>
              </div>
            )}
          </div>

          <div className={`${styles.availabilityBox} ${info.isConnected && !info.isTokenExpired ? styles.availabilityReady : styles.availabilityPaused}`}>
            <span className={styles.availabilityIcon}>
              <AppIcon name={info.isConnected && !info.isTokenExpired ? 'shieldCheck' : 'alertCircle'} />
            </span>
            <div className={styles.availabilityCopy}>
              <div className={styles.availabilityTitle}>{info.title}</div>
              <p className={styles.availabilityDesc}>{info.description}</p>
            </div>
          </div>

          {!isConfigured && !info.isConnected && (
            <div className={styles.configNotice}>
              <AppIcon name="alertTriangle" />
              <span>Meta App ID &amp; Secret are not configured in the backend environment.</span>
            </div>
          )}

          <div className={styles.cardActions}>
            {info.isConnected ? (
              <>
                <button type="button" className={styles.reconnectBtn} onClick={handleConnect} disabled={isConnecting || isDisconnecting}>
                  <AppIcon name="refreshCw" spin={isConnecting} />
                  <span>{isConnecting ? 'Redirecting...' : 'Reconnect'}</span>
                </button>
                <button type="button" className={styles.disconnectBtn} onClick={() => setShowDisconnectModal(true)} disabled={isDisconnecting || isConnecting}>
                  <AppIcon name="unlink" />
                  <span>Disconnect</span>
                </button>
              </>
            ) : (
              <button type="button" className={styles.connectBtn} onClick={handleConnect} disabled={isConnecting || !isConfigured}>
                <AppIcon name="instagram" />
                <span>{isConnecting ? 'Connecting...' : 'Connect Instagram'}</span>
              </button>
            )}
          </div>
        </>
      )}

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
