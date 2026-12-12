'use client';

import React from 'react';
import styles from './ReplyConfigSection.module.scss';

export default function ReplyConfigSection({
  replyMessage,
  onReplyMessageChange,
  buttonLabel,
  onButtonLabelChange,
  buttonUrl,
  onButtonUrlChange,
  followGateEnabled = false,
  stepNumber = 4,
}) {
  return (
    <section className={styles.sectionCard} aria-label="DM Message">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{stepNumber}. DM Message</h2>
        <p className={styles.sectionSubtitle}>
          {followGateEnabled
            ? 'Sent first with your button. Because Follow to Continue is on, tapping the button runs the follow check before opening your Link URL.'
            : 'Compose the direct message and optional link button sent automatically when the trigger fires.'}
        </p>
      </div>

      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>
          <label htmlFor="reply-message-editor" className={styles.label}>
            DM Message
          </label>
          <span className={styles.charCount}>{replyMessage.length} / 1000</span>
        </div>

        <textarea
          id="reply-message-editor"
          className={styles.textarea}
          rows={3}
          maxLength={1000}
          placeholder="Thanks for showing interest! Your link is just one tap away. 👇"
          value={replyMessage}
          onChange={(e) => onReplyMessageChange(e.target.value)}
        />
      </div>

      <div className={styles.twoCol}>
        <div className={styles.fieldGroup}>
          <label htmlFor="button-label-input" className={styles.label}>
            Button Label
          </label>
          <input
            id="button-label-input"
            type="text"
            maxLength={40}
            className={styles.input}
            placeholder="Get Link"
            value={buttonLabel}
            onChange={(e) => onButtonLabelChange(e.target.value)}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="button-url-input" className={styles.label}>
            Link URL
          </label>
          <input
            id="button-url-input"
            type="url"
            className={styles.input}
            placeholder="https://example.com/resource"
            value={buttonUrl}
            onChange={(e) => onButtonUrlChange(e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
