'use client';

import React from 'react';
import styles from './FollowGateDeliveryPanel.module.scss';

export default function FollowGateDeliveryPanel({ followGate, onUpdateField }) {
  return (
    <div className={styles.stepBox}>
      <span className={styles.stepTitle}>Step 3 · Post-Follow Success &amp; Gated Delivery</span>

      <div className={styles.fieldGroup}>
        <label htmlFor="post-follow-message" className={styles.label}>
          Post-Follow Success Message
        </label>
        <textarea
          id="post-follow-message"
          rows={3}
          maxLength={1000}
          className={styles.textarea}
          placeholder="Thanks for following! Here is the content you requested:"
          value={followGate.postFollowMessage ?? ''}
          onChange={(e) => onUpdateField({ postFollowMessage: e.target.value })}
        />
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="gated-content-input" className={styles.label}>
          Gated Content / Resource Note (optional)
        </label>
        <input
          id="gated-content-input"
          type="text"
          maxLength={500}
          className={styles.input}
          placeholder="e.g. Discount code CLIP20 or access instructions"
          value={followGate.gatedContent || ''}
          onChange={(e) => onUpdateField({ gatedContent: e.target.value })}
        />
      </div>

      <div className={styles.twoCol}>
        <div className={styles.fieldGroup}>
          <label htmlFor="gated-btn-label" className={styles.label}>
            Link Button Label (optional)
          </label>
          <input
            id="gated-btn-label"
            type="text"
            maxLength={40}
            className={styles.input}
            placeholder="e.g. Download Guide"
            value={followGate.gatedButtonLabel || ''}
            onChange={(e) => onUpdateField({ gatedButtonLabel: e.target.value })}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="gated-btn-url" className={styles.label}>
            Link URL (optional)
          </label>
          <input
            id="gated-btn-url"
            type="url"
            className={styles.input}
            placeholder="https://example.com/resource"
            value={followGate.gatedButtonUrl || ''}
            onChange={(e) => onUpdateField({ gatedButtonUrl: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}
