'use client';

import React, { useState } from 'react';
import styles from './AccountRowCard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayDate } from '@/services/schedule/scheduleCalculator';

function formatAccountType(rawType) {
  const clean = String(rawType || '').trim().toUpperCase();
  if (clean === 'BUSINESS') return 'Business';
  if (clean === 'MEDIA_CREATOR' || clean === 'CREATOR') return 'Creator';
  return 'Professional';
}

function getStatusMeta(account) {
  const expiresAt = account?.token_expires_at ? new Date(account.token_expires_at) : null;
  const isExpired =
    account?.status === 'expired' ||
    (expiresAt && !Number.isNaN(expiresAt.getTime()) && expiresAt <= new Date());

  if (account?.status === 'connected' && !isExpired) {
    return { label: 'Connected', tone: 'connected', isConnected: true };
  }
  if (isExpired) {
    return { label: 'Reconnect Needed', tone: 'warning', isConnected: false };
  }
  return { label: 'Disconnected', tone: 'muted', isConnected: false };
}

export default function AccountRowCard({
  account,
  busy = false,
  isConfigured = true,
  onReconnect,
  onDisconnect,
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  if (!account) return null;

  const statusMeta = getStatusMeta(account);
  const typeLabel = formatAccountType(account.account_type);
  const connectedDate = account.created_at ? formatDisplayDate(account.created_at) : 'Recently';
  const initials = (account.username || 'IG').slice(0, 2).toUpperCase();

  return (
    <article className={styles.rowCard}>
      <div className={styles.identityBlock}>
        {account.profile_picture_url && !avatarFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={account.profile_picture_url}
            alt={`@${account.username}`}
            className={styles.avatarImg}
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <div className={styles.avatarFallback} aria-hidden="true">
            {initials}
          </div>
        )}

        <div className={styles.metaColumn}>
          <div className={styles.titleRow}>
            <span className={styles.username}>@{account.username}</span>
            <span className={styles.typeBadge}>{typeLabel}</span>
            <span className={`${styles.statusBadge} ${styles[`tone_${statusMeta.tone}`]}`}>
              <span className={styles.statusDot} />
              {statusMeta.label}
            </span>
          </div>

          <div className={styles.subMeta}>
            {account.account_name && account.account_name !== account.username && (
              <span>{account.account_name} · </span>
            )}
            <span>Connected {connectedDate}</span>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={statusMeta.isConnected ? styles.secondaryBtn : styles.primaryBtn}
          onClick={() => onReconnect?.(account)}
          disabled={busy || !isConfigured}
        >
          <AppIcon name={statusMeta.isConnected ? 'refreshCw' : 'instagram'} spin={busy} />
          <span>{statusMeta.isConnected ? 'Reconnect' : 'Connect'}</span>
        </button>

        {account.status === 'connected' && (
          <button
            type="button"
            className={styles.disconnectBtn}
            onClick={() => onDisconnect?.(account)}
            disabled={busy}
          >
            <AppIcon name="unlink" />
            <span>Disconnect</span>
          </button>
        )}
      </div>
    </article>
  );
}
