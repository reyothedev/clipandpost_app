'use client';

import React from 'react';
import styles from './FollowGateIntroPanel.module.scss';

export default function FollowGateIntroPanel({
  followGate,
  handleDisplay,
  onUpdateField,
}) {
  return (
    <div className={styles.stack}>
      <div className={styles.stepBox}>
        <span className={styles.stepTitle}>Step 1 · First DM (Sent Immediately After Comment)</span>

        <div className={styles.fieldGroup}>
          <label htmlFor="follow-gate-initial-msg" className={styles.label}>
            Initial DM Message
          </label>
          <textarea
            id="follow-gate-initial-msg"
            rows={2}
            maxLength={1000}
            className={styles.textarea}
            placeholder="Here's the link you requested!"
            value={followGate.initialMessage ?? ''}
            onChange={(e) => onUpdateField({ initialMessage: e.target.value })}
          />
          <span className={styles.helperText}>
            Sent automatically when someone comments, before any follower check runs.
          </span>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="follow-gate-initial-btn" className={styles.label}>
            Initial Button Label
          </label>
          <input
            id="follow-gate-initial-btn"
            type="text"
            maxLength={40}
            className={styles.input}
            placeholder="Unlock Link"
            value={followGate.initialButtonLabel ?? ''}
            onChange={(e) => onUpdateField({ initialButtonLabel: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.stepBox}>
        <span className={styles.stepTitle}>Step 2 · Follow Request (When Not Following)</span>

        <div className={styles.fieldGroup}>
          <label htmlFor="follow-request-message" className={styles.label}>
            Follow Request Message
          </label>
          <textarea
            id="follow-request-message"
            rows={3}
            maxLength={1000}
            className={styles.textarea}
            placeholder={`Hey! Please follow ${handleDisplay} first, then tap "I'm Following" so I can verify and send your link.`}
            value={followGate.followRequestMessage ?? ''}
            onChange={(e) => onUpdateField({ followRequestMessage: e.target.value })}
          />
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
      </div>
    </div>
  );
}
