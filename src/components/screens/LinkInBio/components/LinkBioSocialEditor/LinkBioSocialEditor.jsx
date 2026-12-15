'use client';

import React from 'react';
import styles from './LinkBioSocialEditor.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { SOCIAL_PLATFORMS } from '@/services/linkInBio/linkInBioThemes';

const PLATFORM_MAP = new Map(SOCIAL_PLATFORMS.map((p) => [p.id, p]));

export default function LinkBioSocialEditor({
  socialLinks = [],
  onAddSocial,
  onUpdateSocial,
  onRemoveSocial,
}) {
  return (
    <div className={styles.panel}>
      <div className={styles.topRow}>
        <div>
          <h3 className={styles.title}>Social Profiles</h3>
          <p className={styles.subtitle}>Display social icons below your bio for quick cross-platform discovery.</p>
        </div>
        <button type="button" className={styles.addBtn} onClick={() => onAddSocial('instagram')}>
          <AppIcon name="plus" />
          <span>Add Social</span>
        </button>
      </div>

      {socialLinks.length === 0 ? (
        <div className={styles.emptyBox}>
          No social links added yet. Click <strong>Add Social</strong> to connect Instagram, YouTube, TikTok, or your website.
        </div>
      ) : (
        <div className={styles.list}>
          {socialLinks.map((item) => {
            const meta = PLATFORM_MAP.get(item.platform) || SOCIAL_PLATFORMS[0];
            return (
              <div key={item.id} className={styles.row}>
                <select
                  aria-label="Social platform"
                  className={styles.select}
                  value={item.platform}
                  onChange={(e) => onUpdateSocial(item.id, 'platform', e.target.value)}
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>

                <input
                  type="text"
                  className={styles.input}
                  placeholder={meta.placeholder}
                  value={item.url}
                  onChange={(e) => onUpdateSocial(item.id, 'url', e.target.value)}
                />

                <button
                  type="button"
                  className={styles.deleteBtn}
                  aria-label="Remove social link"
                  onClick={() => onRemoveSocial(item.id)}
                >
                  <AppIcon name="trash" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
