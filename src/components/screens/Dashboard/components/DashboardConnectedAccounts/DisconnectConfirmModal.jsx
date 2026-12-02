'use client';

import React from 'react';
import styles from './DisconnectConfirmModal.module.scss';

export default function DisconnectConfirmModal({
  isOpen,
  username,
  isLoading,
  onClose,
  onConfirm
}) {
  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-labelledby="disconnect-title">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <h3 id="disconnect-title" className={styles.modalTitle}>
            Disconnect Instagram Account?
          </h3>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.modalText}>
            Are you sure you want to disconnect {username ? <strong>@{username}</strong> : 'your Instagram account'}? Your scheduled clips and project data will remain intact, but future publishing from this account will be paused.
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
