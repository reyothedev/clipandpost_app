'use client';

import React, { useEffect } from 'react';
import styles from './DeleteAutomationModal.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function DeleteAutomationModal({
  automation,
  isLoading = false,
  onClose,
  onConfirm,
}) {
  const isOpen = Boolean(automation);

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
      aria-labelledby="delete-automation-title"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalIcon}>
            <AppIcon name="alertTriangle" strokeWidth={2} />
          </div>
          <h3 id="delete-automation-title" className={styles.modalTitle}>
            Delete Automation?
          </h3>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.modalText}>
            Are you sure you want to delete{' '}
            {automation?.name ? <strong>{automation.name}</strong> : 'this automation'}? This
            action cannot be undone and the automation will stop running immediately.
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
            {isLoading ? 'Deleting...' : 'Delete Automation'}
          </button>
        </div>
      </div>
    </div>
  );
}
