'use client';

import React, { useState } from 'react';
import styles from './CompactAccountRow.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { getInstagramAvailability } from '@/components/screens/Dashboard/dashboardUtils';

export default function CompactAccountRow({
  account,
  busy = false,
  onReconnect,
  onDisconnect,
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  if (!account) return null;

  const info = getInstagramAvailability(account);
  const initials = (account.username || 'IG').slice(0, 2).toUpperCase();
  const toneClass = info.isTokenExpired ? styles.toneExpired : styles.toneConnected;

  return (
    <li className={styles.row}>
      <div className={styles.identity}>
        {account.profile_picture_url && !avatarFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={account.profile_picture_url}
            alt={`@${account.username}`}
            className={styles.avatar}
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <div className={styles.avatarFallback} aria-hidden="true">
            {initials}
          </div>
        )}

        <div className={styles.details}>
          <div className={styles.nameLine}>
            <span className={styles.username}>@{account.username}</span>
            <span className={`${styles.pill} ${toneClass}`}>
              <span className={styles.dot} />
              {info.badgeLabel}
            </span>
          </div>
          {account.account_name && account.account_name !== account.username ? (
            <span className={styles.subText}>{account.account_name}</span>
          ) : (
            <span className={styles.subText}>{info.description}</span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => onReconnect?.(account)}
          disabled={busy}
          title={`Reconnect @${account.username}`}
          aria-label={`Reconnect @${account.username}`}
        >
          <AppIcon name="refreshCw" spin={busy} />
        </button>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.disconnectIconBtn}`}
          onClick={() => onDisconnect?.(account)}
          disabled={busy}
          title={`Disconnect @${account.username}`}
          aria-label={`Disconnect @${account.username}`}
        >
          <AppIcon name="unlink" />
        </button>
      </div>
    </li>
  );
}
