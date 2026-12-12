'use client';

import React from 'react';
import styles from './FollowGateSection.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import FollowGateIntroPanel from './components/FollowGateIntroPanel/FollowGateIntroPanel';
import FollowGateDeliveryPanel from './components/FollowGateDeliveryPanel/FollowGateDeliveryPanel';

export default function FollowGateSection({
  accountUsername = '',
  followGate,
  onChange,
  capability = null,
}) {
  const isEnabled = Boolean(followGate?.enabled);
  const isUnsupported = Boolean(capability && !capability.supported);
  const cleanHandle = accountUsername ? accountUsername.replace(/^@/, '') : '';
  const handleDisplay = cleanHandle ? `@${cleanHandle}` : 'your Instagram account';

  const updateField = (patch) => {
    onChange({ ...followGate, ...patch });
  };

  return (
    <section className={styles.sectionCard} aria-label="Follow to Continue">
      <div className={styles.headerRow}>
        <div className={styles.titleBlock}>
          <div className={styles.titleLine}>
            <span className={styles.iconBox}>
              <AppIcon name="userCheck" />
            </span>
            <h2 className={styles.sectionTitle}>3. Follow to Continue</h2>
            {isUnsupported && (
              <span className={styles.unavailableBadge}>Unavailable</span>
            )}
          </div>
          <p className={styles.sectionSubtitle}>
            Require users to follow your Instagram account before receiving the automated content.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isEnabled}
          aria-label="Enable Follow to Continue"
          className={`${styles.toggleBtn} ${isEnabled ? styles.toggleActive : ''}`.trim()}
          onClick={() => updateField({ enabled: !isEnabled })}
        >
          <span className={styles.toggleThumb} />
        </button>
      </div>

      {isUnsupported && (
        <div className={styles.limitationBanner} role="status">
          <AppIcon name="alertTriangle" />
          <div className={styles.limitationCopy}>
            <span className={styles.limitationTitle}>
              Follower verification unavailable on current Meta permissions
            </span>
            <p className={styles.limitationDesc}>{capability.limitation}</p>
          </div>
        </div>
      )}

      {isEnabled && (
        <div className={styles.fieldsWrap}>
          <FollowGateIntroPanel
            followGate={followGate}
            handleDisplay={handleDisplay}
            onUpdateField={updateField}
          />
          <FollowGateDeliveryPanel
            followGate={followGate}
            onUpdateField={updateField}
          />
        </div>
      )}
    </section>
  );
}
