'use client';

import React from 'react';
import styles from './LinkBioPreview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import PublicBioRenderer from '../PublicBioRenderer/PublicBioRenderer';

export default function LinkBioPreview({ draft }) {
  if (!draft) return null;

  return (
    <aside className={styles.previewPanel} aria-label="Live mobile preview">
      <div className={styles.previewHeader}>
        <div className={styles.titleRow}>
          <AppIcon name="smartphone" />
          <h3 className={styles.previewTitle}>Live Preview</h3>
        </div>
        <span className={styles.slugPreview}>/{draft.slug || 'your-slug'}</span>
      </div>

      <div className={styles.phoneFrame}>
        <div className={styles.phoneNotch} aria-hidden="true" />
        <div className={styles.phoneViewport}>
          <PublicBioRenderer
            displayName={draft.displayName}
            username={draft.username}
            bio={draft.bio}
            verifiedBadge={draft.verifiedBadge}
            profileImageUrl={draft.profileImageUrl}
            theme={draft.theme}
            links={draft.links}
            socialLinks={draft.socialLinks}
            isPreview
          />
        </div>
      </div>
    </aside>
  );
}
