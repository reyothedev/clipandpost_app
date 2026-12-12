'use client';

import React, { useState } from 'react';
import styles from './PreviousAccountsList.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function PreviousAccountsList({
  accounts = [],
  isConfigured = true,
  isConnecting = false,
  onConnect,
}) {
  const [failedAvatars, setFailedAvatars] = useState({});

  if (!Array.isArray(accounts) || accounts.length === 0) return null;

  return (
    <div className={styles.section} aria-label="Previous Instagram accounts">
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>
          {accounts.length === 1 ? 'Previous Instagram Account' : 'Previous Instagram Accounts'}
        </span>
        <span className={styles.sectionNote}>Linked to this ClipAndPost account</span>
      </div>

      <ul className={styles.accountList}>
        {accounts.map((item) => {
          const key = item.instagram_user_id || item.id || item.username;
          const initials = (item.username || 'IG').slice(0, 2).toUpperCase();
          const showAvatar = Boolean(item.profile_picture_url && !failedAvatars[key]);

          return (
            <li key={key} className={styles.accountRow}>
              <div className={styles.accountMeta}>
                {showAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.profile_picture_url}
                    alt={`@${item.username}`}
                    className={styles.avatarImg}
                    onError={() => setFailedAvatars((prev) => ({ ...prev, [key]: true }))}
                  />
                ) : (
                  <span className={styles.avatarFallback} aria-hidden="true">
                    {initials}
                  </span>
                )}

                <div className={styles.identityText}>
                  <span className={styles.username}>@{item.username}</span>
                  <span className={styles.statusLabel}>Disconnected</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.connectBtn}
                onClick={onConnect}
                disabled={isConnecting || !isConfigured}
              >
                <AppIcon name={isConnecting ? 'loader' : 'instagram'} spin={isConnecting} />
                <span>{isConnecting ? 'Connecting...' : 'Connect'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
