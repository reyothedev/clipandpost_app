'use client';

import React from 'react';
import styles from './ScheduleSkeleton.module.scss';

export default function ScheduleSkeleton() {
  return (
    <section className={styles.container} aria-label="Loading Schedule Configuration" aria-busy="true">
      <div className={styles.header}>
        <div className={`${styles.titleLine} ${styles.shimmer}`} />
        <div className={`${styles.subtitleLine} ${styles.shimmer}`} />
      </div>

      <div className={styles.section}>
        <div className={`${styles.sectionTitle} ${styles.shimmer}`} />
        <div className={styles.inputsRow}>
          <div className={`${styles.inputBox} ${styles.shimmer}`} />
          <div className={`${styles.inputBox} ${styles.shimmer}`} />
        </div>
        <div className={styles.presetsRow}>
          {[1, 2, 3, 4, 5, 6].map((p) => (
            <div key={p} className={`${styles.presetPill} ${styles.shimmer}`} />
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={`${styles.sectionTitle} ${styles.shimmer}`} />
        <div className={`${styles.textareaBox} ${styles.shimmer}`} />
      </div>

      <div className={styles.section}>
        <div className={`${styles.sectionTitle} ${styles.shimmer}`} />
        <div className={`${styles.dropzoneBox} ${styles.shimmer}`} />
      </div>

      <div className={styles.summaryCard}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={styles.summaryCol}>
            <div className={`${styles.summaryLabel} ${styles.shimmer}`} />
            <div className={`${styles.summaryVal} ${styles.shimmer}`} />
          </div>
        ))}
      </div>

      <div className={styles.actionBar}>
        <div className={`${styles.buttonPlaceholder} ${styles.shimmer}`} />
      </div>
    </section>
  );
}
