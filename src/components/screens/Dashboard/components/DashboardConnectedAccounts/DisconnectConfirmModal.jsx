'use client';

import React, { useEffect } from 'react';
import styles from './DisconnectConfirmModal.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function DisconnectConfirmModal({
  isOpen,
  username,
  isLoading,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="disconnect-title"
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalIcon}>
            <AppIcon name="alertTriangle" strokeWidth={2} />
          </div>
          <h3 id="disconnect-title" className={styles.modalTitle}>
            Disconnect Instagram Account?
          </h3>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.modalText}>
            Are you sure you want to disconnect{' '}
            {username ? <strong>@{username}</strong> : 'your Instagram account'}? Your scheduled
            clips and project data will remain intact, but future publishing from this account will
            be paused.
          </p>
        </div>

        <div className={styles.modalActions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.confirmBtn}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Disconnecting...' : 'Disconnect Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
