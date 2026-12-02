'use client';

import React from 'react';
import styles from './ClipCardSkeleton.module.scss';

export default function ClipCardSkeleton({ showSchedule = false }) {
  return (
    <div className={styles.clipCard} aria-hidden="true">
      <div className={`${styles.thumbBox} ${styles.shimmer}`}>
        <div className={`${styles.durationBadge} ${styles.shimmer}`} />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.titleRow}>
          <div className={`${styles.titleLine} ${styles.shimmer}`} />
          <div className={`${styles.badgeLine} ${styles.shimmer}`} />
        </div>
        <div className={styles.metaRow}>
          <div className={`${styles.metaPill} ${styles.metaPillSm} ${styles.shimmer}`} />
          <div className={`${styles.metaPill} ${styles.metaPillMd} ${styles.shimmer}`} />
        </div>
        {showSchedule ? (
          <div className={styles.scheduleBox}>
            <div className={`${styles.scheduleLine} ${styles.shimmer}`} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
