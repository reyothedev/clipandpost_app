'use client';

import React from 'react';
import styles from './WorkspaceSkeleton.module.scss';
import ClipCardSkeleton from '../ClipCardSkeleton/ClipCardSkeleton';

export default function WorkspaceSkeleton() {
  return (
    <div className={styles.workspaceWrapper} aria-label="Loading Workspace" aria-busy="true">
      <div className={styles.container}>
        <div className={styles.breadcrumbRow}>
          <div className={`${styles.breadcrumbLine} ${styles.shimmer}`} />
        </div>

        <header className={styles.header}>
          <div className={styles.headerMain}>
            <div className={styles.titleRow}>
              <div className={`${styles.titleLine} ${styles.shimmer}`} />
              <div className={`${styles.badgeLine} ${styles.shimmer}`} />
            </div>
            <div className={styles.metaRow}>
              <div className={`${styles.metaPill} ${styles.metaPillSm} ${styles.shimmer}`} />
              <div className={`${styles.metaPill} ${styles.metaPillMd} ${styles.shimmer}`} />
            </div>
            <div className={`${styles.descLine} ${styles.shimmer}`} />
          </div>
          <div className={`${styles.headerAction} ${styles.shimmer}`} />
        </header>

        <section className={styles.stageCard}>
          <div className={styles.stageHeader}>
            <div className={`${styles.stageTitle} ${styles.shimmer}`} />
            <div className={`${styles.stagePercent} ${styles.shimmer}`} />
          </div>
          <div className={`${styles.stageBar} ${styles.shimmer}`} />
        </section>

        <section className={styles.libraryContainer}>
          <div className={styles.libraryHeader}>
            <div className={`${styles.libraryTitle} ${styles.shimmer}`} />
            <div className={`${styles.librarySubtitle} ${styles.shimmer}`} />
          </div>
          <div className={styles.clipsGrid}>
            {[1, 2, 3].map((i) => (
              <ClipCardSkeleton key={i} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
