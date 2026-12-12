'use client';

import React, { useState } from 'react';
import styles from './FollowGateLeadOptions.module.scss';

export default function FollowGateLeadOptions({
  followGate,
  couponSummary = null,
  onUpdateField,
}) {
  const captureEmail = Boolean(followGate?.captureEmail);
  const [showCoupons, setShowCoupons] = useState(() =>
    Boolean(String(followGate?.couponCodesText || '').trim())
  );

  const handleToggleCoupons = () => {
    const next = !showCoupons;
    setShowCoupons(next);
    if (!next && followGate?.couponCodesText) {
      onUpdateField({ couponCodesText: '' });
    }
  };

  return (
    <div className={styles.extrasCard}>
      <label className={styles.checkRow}>
        <input
          type="checkbox"
          checked={captureEmail}
          onChange={(e) => onUpdateField({ captureEmail: e.target.checked })}
        />
        <span className={styles.checkLabel}>Collect user&apos;s email before sending link</span>
      </label>

      {captureEmail && (
        <div className={styles.nestedField}>
          <label htmlFor="follow-gate-email-prompt" className={styles.label}>
            Email Question Message
          </label>
          <textarea
            id="follow-gate-email-prompt"
            rows={2}
            maxLength={500}
            className={styles.textarea}
            placeholder="Almost there! Reply with your best email address so I can send your exclusive access & link."
            value={followGate.emailPromptMessage ?? ''}
            onChange={(e) => onUpdateField({ emailPromptMessage: e.target.value })}
          />
        </div>
      )}

      <label className={styles.checkRow}>
        <input
          type="checkbox"
          checked={showCoupons}
          onChange={handleToggleCoupons}
        />
        <span className={styles.checkLabel}>
          Give each verified follower a unique single-use coupon code
        </span>
        {couponSummary && couponSummary.total > 0 && (
          <span className={styles.poolBadge}>
            {couponSummary.available}/{couponSummary.total} left
          </span>
        )}
      </label>

      {showCoupons && (
        <div className={styles.nestedField}>
          <label htmlFor="follow-gate-coupons" className={styles.label}>
            Paste Coupon Codes (one per line)
          </label>
          <textarea
            id="follow-gate-coupons"
            rows={3}
            className={styles.textarea}
            placeholder={'CLIP-A101\nCLIP-B202\nCLIP-C303'}
            value={followGate.couponCodesText ?? ''}
            onChange={(e) => onUpdateField({ couponCodesText: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
