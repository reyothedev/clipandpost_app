'use client';

import React, { useState } from 'react';
import styles from './InstagramAccountsSection.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import AccountRowCard from '../AccountRowCard/AccountRowCard';
import DisconnectConfirmModal from '@/components/screens/Dashboard/components/DashboardConnectedAccounts/DisconnectConfirmModal';

export default function InstagramAccountsSection({
  accounts = [],
  previousAccounts = [],
  loading = false,
  isConfigured = true,
  connecting = false,
  onConnectNew,
  onDisconnectConfirm,
}) {
  const [disconnectTarget, setDisconnectTarget] = useState(null);
  const [disconnecting, setDisconnecting] = useState(false);

  const handleConfirm = async () => {
    if (!disconnectTarget) return;
    setDisconnecting(true);
    await onDisconnectConfirm?.(disconnectTarget);
    setDisconnecting(false);
    setDisconnectTarget(null);
  };

  return (
    <section className={styles.card} aria-label="Instagram Accounts">
      <div className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.titleRow}>
            <h2 className={styles.title}>Instagram Accounts</h2>
            {!loading && (
              <span className={styles.countBadge}>
                {accounts.length} {accounts.length === 1 ? 'connected' : 'connected'}
              </span>
            )}
          </div>
          <p className={styles.subtitle}>
            Connect and manage Instagram Professional (Business or Creator) accounts for publishing,
            scheduling, and DM automations.
          </p>
        </div>

        <button
          type="button"
          className={styles.connectBtn}
          onClick={onConnectNew}
          disabled={connecting || !isConfigured}
        >
          <AppIcon name={connecting ? 'loader' : 'instagram'} spin={connecting} />
          <span>{connecting ? 'Redirecting...' : 'Connect Instagram Account'}</span>
        </button>
      </div>

      {!isConfigured && (
        <div className={styles.noticeBox} role="status">
          <AppIcon name="alertTriangle" />
          <span>Instagram account connections are temporarily unavailable right now.</span>
        </div>
      )}

      {loading ? (
        <div className={styles.skeletonStack} aria-busy="true">
          <div className={styles.skeletonRow} />
          <div className={styles.skeletonRow} />
        </div>
      ) : accounts.length === 0 && previousAccounts.length === 0 ? (
        <div className={styles.emptyBox}>
          <span className={styles.emptyIcon}>
            <AppIcon name="instagram" />
          </span>
          <h3 className={styles.emptyTitle}>No Instagram accounts connected</h3>
          <p className={styles.emptyText}>
            Connect your first Instagram Professional account to publish Reels and run DM automations.
          </p>
        </div>
      ) : (
        <div className={styles.accountGroups}>
          {accounts.length > 0 && (
            <div className={styles.groupList}>
              {accounts.map((acc) => (
                <AccountRowCard
                  key={acc.id || acc.instagram_user_id}
                  account={acc}
                  busy={connecting || disconnecting}
                  isConfigured={isConfigured}
                  onReconnect={onConnectNew}
                  onDisconnect={(target) => setDisconnectTarget(target)}
                />
              ))}
            </div>
          )}

          {previousAccounts.length > 0 && (
            <div className={styles.previousBlock}>
              <span className={styles.groupLabel}>Previously Connected Accounts</span>
              <div className={styles.groupList}>
                {previousAccounts.map((acc) => (
                  <AccountRowCard
                    key={acc.id || acc.instagram_user_id}
                    account={acc}
                    busy={connecting || disconnecting}
                    isConfigured={isConfigured}
                    onReconnect={onConnectNew}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <DisconnectConfirmModal
        isOpen={Boolean(disconnectTarget)}
        username={disconnectTarget?.username}
        isLoading={disconnecting}
        onClose={() => !disconnecting && setDisconnectTarget(null)}
        onConfirm={handleConfirm}
      />
    </section>
  );
}
