'use client';

import React, { useEffect } from 'react';
import styles from './UploadConfirmModal.module.scss';

export default function UploadConfirmModal({
  isOpen,
  isConfirming,
  isUploading,
  onClose,
  onConfirm
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isConfirming) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirming, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="continue-dialog-title"
      aria-describedby="continue-dialog-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isConfirming) {
          onClose();
        }
      }}
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalIconWrap}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.modalAlertIcon}
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h3 id="continue-dialog-title" className={styles.modalTitle}>
            Ready to upload your clips?
          </h3>
        </div>

        <div className={styles.modalBody}>
          <p id="continue-dialog-desc" className={styles.modalText}>
            Your generated clips will be uploaded to Cloudflare storage so they
            can be scheduled for publishing.
          </p>
        </div>

        <div className={styles.modalActions}>
          <button
            type="button"
            className={styles.modalBackBtn}
            disabled={isConfirming}
            onClick={onClose}
          >
            Go Back
          </button>
          <button
            type="button"
            className={styles.modalConfirmBtn}
            disabled={isConfirming || isUploading}
            onClick={onConfirm}
          >
            Upload Clips
          </button>
        </div>
      </div>
    </div>
  );
}
