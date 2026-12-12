'use client';

import React, { useState } from 'react';
import styles from './FollowGateAdvanced.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function FollowGateAdvanced({ followGate, onUpdateField }) {
  const [open, setOpen] = useState(false);
  const preventDup = followGate?.preventDuplicateDelivery !== false;

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.accordionBtn}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className={styles.btnCopy}>
          <span className={styles.btnTitle}>CRM tags &amp; delivery settings</span>
          <span className={styles.btnHint}>
            {open ? 'Hide optional settings' : 'Auto-tag contacts & duplicate delivery control'}
          </span>
        </div>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`.trim()}>
          <AppIcon name="chevronRight" />
        </span>
      </button>

      {open && (
        <div className={styles.panelBody}>
          <div className={styles.fieldGroup}>
            <label htmlFor="follow-gate-auto-tags" className={styles.label}>
              Auto-Tag Contacts (comma-separated, optional)
            </label>
            <input
              id="follow-gate-auto-tags"
              type="text"
              maxLength={200}
              className={styles.input}
              placeholder="e.g. editing-pack, reel-lead"
              value={followGate.autoTagsText ?? ''}
              onChange={(e) => onUpdateField({ autoTagsText: e.target.value })}
            />
          </div>

          <div className={styles.toggleRow}>
            <div className={styles.toggleCopy}>
              <span className={styles.label}>Send only once per user</span>
              <span className={styles.helperText}>
                Prevent duplicate link delivery after a user verifies. Turn off for repeat testing.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preventDup}
              aria-label="Send only once per user"
              className={`${styles.toggleBtn} ${preventDup ? styles.toggleActive : ''}`.trim()}
              onClick={() => onUpdateField({ preventDuplicateDelivery: !preventDup })}
            >
              <span className={styles.toggleThumb} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
