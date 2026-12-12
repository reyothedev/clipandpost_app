'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './StorageQuota.module.scss';
import {
  getStorageInfo,
  requestPersistentStorage
} from '@/services/storage';

export default function StorageQuota({ onQuotaChange }) {
  const [storageInfo, setStorageInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [persisting, setPersisting] = useState(false);
  const [persistMessage, setPersistMessage] = useState(null);

  const fetchQuota = useCallback(async () => {
    try {
      const info = await getStorageInfo();
      setStorageInfo(info);
      if (onQuotaChange) onQuotaChange(info);
    } catch (err) {
      console.warn('[StorageQuota] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [onQuotaChange]);

  useEffect(() => {
    fetchQuota();
  }, [fetchQuota]);

  const handleRequestPersist = async () => {
    try {
      setPersisting(true);
      const granted = await requestPersistentStorage();
      if (granted) {
        setPersistMessage('Device storage protection enabled.');
      } else {
        setPersistMessage('Storage protection was declined by your browser.');
      }
      await fetchQuota();
      setTimeout(() => setPersistMessage(null), 4000);
    } catch {
      setPersistMessage('Unable to update device storage protection.');
    } finally {
      setPersisting(false);
    }
  };

  if (loading || !storageInfo || !storageInfo.supported) {
    return null;
  }

  const { usageFormatted, quotaFormatted, usagePercent, isPersistent } =
    storageInfo;

  return (
    <div className={styles.storageCard}>
      <div className={styles.header}>
        <div className={styles.labelGroup}>
          <svg
            className={styles.storageIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="6" x2="6.01" y2="6" />
            <line x1="6" y1="18" x2="6.01" y2="18" />
          </svg>
          <span className={styles.title}>Device Storage</span>
          <span
            className={`${styles.persistenceBadge} ${
              isPersistent ? styles.badgePersistent : styles.badgeVolatile
            }`}
          >
            {isPersistent ? 'Protected' : 'Standard'}
          </span>
        </div>

        {!isPersistent && (
          <button
            type="button"
            className={styles.persistButton}
            onClick={handleRequestPersist}
            disabled={persisting}
            title="Ask your browser to protect saved project videos from automatic cleanup"
          >
            {persisting ? 'Requesting...' : 'Protect Storage'}
          </button>
        )}
      </div>

      <div className={styles.progressBarWrapper}>
        <div
          className={`${styles.progressBar} ${
            usagePercent > 85 ? styles.barCritical : usagePercent > 70 ? styles.barWarning : ''
          }`}
          style={{ width: `${Math.max(1, Math.min(100, usagePercent))}%` }}
        />
      </div>

      <div className={styles.footerRow}>
        <span className={styles.usageText}>
          <strong>{usageFormatted}</strong> of {quotaFormatted} used ({usagePercent}%)
        </span>
        {persistMessage && (
          <span className={styles.persistNotice}>{persistMessage}</span>
        )}
      </div>
    </div>
  );
}
