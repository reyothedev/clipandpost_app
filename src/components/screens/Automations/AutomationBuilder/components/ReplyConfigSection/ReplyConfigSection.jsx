'use client';

import React from 'react';
import styles from './ReplyConfigSection.module.scss';

export default function ReplyConfigSection({
  replyMessage,
  onReplyMessageChange,
  hasButton,
  onToggleButton,
  buttonLabel,
  onButtonLabelChange,
  buttonUrl,
  onButtonUrlChange,
  followGateEnabled = false,
}) {
  return (
    <section className={styles.sectionCard} aria-label="Reply Configuration">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>4. Reply Configuration</h2>
        <p className={styles.sectionSubtitle}>
          {followGateEnabled
            ? 'Standard reply used when Follow to Continue is turned off.'
            : 'Compose the direct message sent automatically when the trigger fires.'}
        </p>
      </div>

      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>
          <label htmlFor="reply-message-editor" className={styles.label}>
            Automated DM Message
          </label>
          <span className={styles.charCount}>{replyMessage.length} / 1000</span>
        </div>

        <textarea
          id="reply-message-editor"
          className={styles.textarea}
          rows={4}
          maxLength={1000}
          placeholder="Hey! Thanks for reaching out — here is the link you asked for:"
          value={replyMessage}
          onChange={(e) => onReplyMessageChange(e.target.value)}
        />
      </div>

      <div className={styles.buttonSection}>
        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={hasButton}
            onChange={(e) => onToggleButton(e.target.checked)}
            className={styles.checkbox}
          />
          <span className={styles.checkboxLabel}>Include optional link button</span>
        </label>

        {hasButton && (
          <div className={styles.buttonFields}>
            <div className={styles.fieldGroup}>
              <label htmlFor="button-label-input" className={styles.label}>
                Button Label
              </label>
              <input
                id="button-label-input"
                type="text"
                maxLength={40}
                className={styles.input}
                placeholder="e.g. Get Access"
                value={buttonLabel}
                onChange={(e) => onButtonLabelChange(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="button-url-input" className={styles.label}>
                Button URL
              </label>
              <input
                id="button-url-input"
                type="url"
                className={styles.input}
                placeholder="https://example.com/offer"
                value={buttonUrl}
                onChange={(e) => onButtonUrlChange(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
