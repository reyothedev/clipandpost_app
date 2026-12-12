'use client';

import React from 'react';
import styles from './ReplyConfigSection.module.scss';
import FieldError from '../FieldError/FieldError';

export default function ReplyConfigSection({
  replyMessage,
  onReplyMessageChange,
  buttonLabel,
  onButtonLabelChange,
  buttonUrl,
  onButtonUrlChange,
  followGateEnabled = false,
  stepNumber = 4,
  fieldError = null,
}) {
  const errField = fieldError?.field;
  const errMsg = fieldError?.message;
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
          className={`${styles.textarea} ${errField === 'replyMessage' ? styles.inputError : ''}`.trim()}
          rows={3}
          maxLength={1000}
          placeholder="Thanks for showing interest! Your link is just one tap away. 👇"
          value={replyMessage}
          onChange={(e) => onReplyMessageChange(e.target.value)}
          aria-invalid={errField === 'replyMessage'}
        />
        {errField === 'replyMessage' && <FieldError message={errMsg} />}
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
            className={`${styles.input} ${errField === 'buttonLabel' ? styles.inputError : ''}`.trim()}
            placeholder="Get Link"
            value={buttonLabel}
            onChange={(e) => onButtonLabelChange(e.target.value)}
            aria-invalid={errField === 'buttonLabel'}
          />
          {errField === 'buttonLabel' && <FieldError message={errMsg} />}
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="button-url-input" className={styles.label}>
            Link URL
          </label>
          <input
            id="button-url-input"
            type="url"
            className={`${styles.input} ${errField === 'buttonUrl' ? styles.inputError : ''}`.trim()}
            placeholder="https://example.com/resource"
            value={buttonUrl}
            onChange={(e) => onButtonUrlChange(e.target.value)}
            aria-invalid={errField === 'buttonUrl'}
          />
          {errField === 'buttonUrl' && <FieldError message={errMsg} />}
        </div>
      </div>
    </section>
  );
}
