'use client';

import React from 'react';
import Image from 'next/image';
import styles from './LinkBioPreview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioPreview({
  username = '',
  profilePictureUrl = '',
  displayName = '',
  bio = '',
  theme = 'classic',
  links = [],
  status = 'draft',
}) {
  const visibleLinks = links.filter((item) => item.enabled !== false && item.title?.trim());
  const avatarText = (username || displayName || 'CP').slice(0, 2).toUpperCase();

  const themeClassMap = {
    classic: styles.themeClassic,
    'soft-blue': styles.themeSoftBlue,
    navy: styles.themeNavy,
  };

  return (
    <aside className={styles.previewPanel} aria-label="Link in Bio live preview">
      <div className={styles.previewHeader}>
        <h3 className={styles.previewTitle}>Live Preview</h3>
        <span
          className={`${styles.statusPill} ${
            status === 'published' ? styles.statusPublished : styles.statusDraft
          }`}
        >
          {status === 'published' ? 'Published' : 'Draft'}
        </span>
      </div>

      <div className={styles.phoneFrame}>
        <div className={styles.phoneNotch} aria-hidden="true" />
        <div className={`${styles.phoneScreen} ${themeClassMap[theme] || styles.themeClassic}`}>
          <div className={styles.profileBlock}>
            {profilePictureUrl ? (
              <Image
                src={profilePictureUrl}
                alt={username ? `@${username}` : 'Creator profile'}
                width={64}
                height={64}
                unoptimized
                className={styles.avatarImage}
              />
            ) : (
              <div className={styles.avatarFallback}>{avatarText}</div>
            )}
            <div className={styles.name}>{displayName || 'Creator Page'}</div>
            {username && <div className={styles.handle}>@{username}</div>}
            {bio && <p className={styles.bio}>{bio}</p>}
          </div>

          <div className={styles.linksStack}>
            {visibleLinks.length === 0 ? (
              <div className={styles.emptyLinks}>
                Add and enable links on the left to preview your page.
              </div>
            ) : (
              visibleLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkButton}
                >
                  <span className={styles.linkButtonText}>{item.title}</span>
                  <AppIcon name="chevronRight" />
                </a>
              ))
            )}
          </div>

          <div className={styles.brandFoot}>ClipAndPost</div>
        </div>
      </div>
    </aside>
  );
}
