'use client';

import React from 'react';
import styles from './LinkBioEmptyState.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioEmptyState({ accountUsername = '', creating = false, onCreate }) {
  return (
    <section className={styles.emptyCard} aria-label="Create your Link in Bio page">
      <div className={styles.iconWrap}>
        <AppIcon name="link" />
      </div>
      <h2 className={styles.title}>Create your Link in Bio page</h2>
      <p className={styles.description}>
        Build a customizable landing page for{' '}
        <strong>{accountUsername ? `@${accountUsername}` : 'your Instagram profile'}</strong>. Add
        your links, social profiles, and brand styling, preview live, and share one clean URL in
        your Instagram bio.
      </p>

      <div className={styles.stepsRow}>
        <span>1. Add Profile Details</span>
        <span>2. Arrange Links</span>
        <span>3. Customize Theme</span>
        <span>4. Publish &amp; Share</span>
      </div>

      <button type="button" className={styles.createBtn} onClick={onCreate} disabled={creating}>
        <AppIcon name="plus" />
        <span>{creating ? 'Creating page...' : 'Create Link in Bio Page'}</span>
      </button>
    </section>
  );
}
