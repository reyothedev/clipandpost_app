'use client';

import React from 'react';
import styles from './FollowGateEssentials.module.scss';
import FieldError from '../../../FieldError/FieldError';

export default function FollowGateEssentials({
  followGate,
  handleDisplay,
  onUpdateField,
  fieldError = null,
}) {
  const errField = fieldError?.field;
  const errMsg = fieldError?.message;
  return (
    <div className={styles.stack}>
      <div className={styles.fieldGroup}>
        <label htmlFor="follow-request-message" className={styles.label}>
          Follow Request Message (If Not Following)
        </label>
        <textarea
          id="follow-request-message"
          rows={2}
          maxLength={1000}
          className={`${styles.textarea} ${errField === 'followRequestMessage' ? styles.inputError : ''}`.trim()}
          placeholder={`Hey! Please follow ${handleDisplay} first, then tap "I'm Following" so I can verify and send your link.`}
          value={followGate.followRequestMessage ?? ''}
          onChange={(e) => onUpdateField({ followRequestMessage: e.target.value })}
          aria-invalid={errField === 'followRequestMessage'}
        />
        {errField === 'followRequestMessage' && <FieldError message={errMsg} />}
      </div>

      <div className={styles.twoCol}>
        <div className={styles.fieldGroup}>
          <label htmlFor="visit-profile-label" className={styles.label}>
            Visit Profile Button Label
          </label>
          <input
            id="visit-profile-label"
            type="text"
            maxLength={40}
            className={styles.input}
            placeholder="Visit Profile"
            value={followGate.visitProfileLabel ?? ''}
            onChange={(e) => onUpdateField({ visitProfileLabel: e.target.value })}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="im-following-label" className={styles.label}>
            I&apos;m Following Button Label
          </label>
          <input
            id="im-following-label"
            type="text"
            maxLength={40}
            className={styles.input}
            placeholder="I'm Following"
            value={followGate.imFollowingLabel ?? ''}
            onChange={(e) => onUpdateField({ imFollowingLabel: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="post-follow-message" className={styles.label}>
          Post-Follow Success Message (Once Verified)
        </label>
        <textarea
          id="post-follow-message"
          rows={2}
          maxLength={1000}
          className={`${styles.textarea} ${errField === 'postFollowMessage' ? styles.inputError : ''}`.trim()}
          placeholder="Thanks for following! Here is the content you requested:"
          value={followGate.postFollowMessage ?? ''}
          onChange={(e) => onUpdateField({ postFollowMessage: e.target.value })}
          aria-invalid={errField === 'postFollowMessage'}
        />
        {errField === 'postFollowMessage' && <FieldError message={errMsg} />}
      </div>
    </div>
  );
}
