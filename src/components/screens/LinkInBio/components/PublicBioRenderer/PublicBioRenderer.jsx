'use client';

import React from 'react';
import Image from 'next/image';
import styles from './PublicBioRenderer.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { DEFAULT_THEME, SOCIAL_PLATFORMS } from '@/services/linkInBio/linkInBioThemes';
import FONTS from '@/styles/fonts';

const SOCIAL_ICON_MAP = new Map(SOCIAL_PLATFORMS.map((s) => [s.id, s]));

export default function PublicBioRenderer({
  displayName = '',
  username = '',
  bio = '',
  verifiedBadge = false,
  profileImageUrl = '',
  theme = DEFAULT_THEME,
  links = [],
  socialLinks = [],
  isPreview = false,
  onLinkClick,
}) {
  const t = { ...DEFAULT_THEME, ...(theme || {}) };
  const visibleLinks = (links || []).filter((l) => l.enabled !== false && String(l.title || '').trim());
  const validSocials = (socialLinks || []).filter((s) => String(s.url || '').trim());
  const avatarFallbackText = (displayName || username || 'CP').replace(/^@/, '').slice(0, 2).toUpperCase();
  const cleanHandle = String(username || '').replace(/^@+/, '').trim();

  const fontClass =
    t.fontFamily === 'poppins'
      ? `${FONTS.font1} ${styles.font_poppins}`
      : styles[`font_${t.fontFamily}`] || styles.font_inter;

  const rootClasses = [
    styles.bioPage,
    styles[`bg_${t.backgroundColor}`] || styles.bg_slate,
    styles[`text_${t.textColor}`] || styles.text_navy,
    styles[`btnStyle_${t.buttonStyle}`] || styles.btnStyle_filled,
    styles[`btnColor_${t.buttonColor}`] || styles.btnColor_blue,
    styles[`shape_${t.buttonShape}`] || styles.shape_rounded,
    fontClass,
    isPreview ? styles.previewCompact : '',
  ]
    .filter(Boolean)
    .join(' ');

  const avatarShapeClass = styles[`avatar_${t.profilePresentation}`] || styles.avatar_circle;

  return (
    <div className={rootClasses}>
      <div className={styles.innerColumn}>
        <header className={styles.profileHeader}>
          {profileImageUrl ? (
            <Image
              src={profileImageUrl}
              alt={displayName || cleanHandle || 'Creator profile'}
              width={88}
              height={88}
              unoptimized
              className={`${styles.avatarImg} ${avatarShapeClass}`}
            />
          ) : (
            <div className={`${styles.avatarFallback} ${avatarShapeClass}`}>
              {avatarFallbackText}
            </div>
          )}

          <div className={styles.nameRow}>
            <h1 className={styles.displayName}>{displayName || 'Your Name'}</h1>
            {verifiedBadge && (
              <span className={styles.verifiedBadge} title="Verified creator" aria-label="Verified">
                <AppIcon name="check" strokeWidth={2.5} />
              </span>
            )}
          </div>

          {cleanHandle && <p className={styles.username}>@{cleanHandle}</p>}
          {bio && <p className={styles.bioText}>{bio}</p>}

          {validSocials.length > 0 && (
            <nav className={styles.socialRow} aria-label="Social links">
              {validSocials.map((item) => {
                const meta = SOCIAL_ICON_MAP.get(item.platform) || SOCIAL_ICON_MAP.get('website');
                return (
                  <a
                    key={item.id || `${item.platform}-${item.url}`}
                    href={item.url}
                    target={item.platform === 'email' ? undefined : '_blank'}
                    rel={item.platform === 'email' ? undefined : 'noopener noreferrer'}
                    className={styles.socialChip}
                    aria-label={meta?.label || item.platform}
                    title={meta?.label || item.platform}
                  >
                    <AppIcon name={meta?.iconName || 'globe'} />
                  </a>
                );
              })}
            </nav>
          )}
        </header>

        <main className={styles.linksStack}>
          {visibleLinks.length === 0 ? (
            <div className={styles.emptyNotice}>
              {isPreview
                ? 'Add and enable links to see them appear here.'
                : 'No links are currently listed on this page.'}
            </div>
          ) : (
            visibleLinks.map((item) => (
              <a
                key={item.id}
                href={item.url || '#'}
                target={isPreview ? undefined : '_blank'}
                rel={isPreview ? undefined : 'noopener noreferrer'}
                className={styles.linkCard}
                onClick={(e) => {
                  if (isPreview) {
                    e.preventDefault();
                    return;
                  }
                  onLinkClick?.(item);
                }}
              >
                {item.thumbnailUrl ? (
                  <Image
                    src={item.thumbnailUrl}
                    alt=""
                    width={40}
                    height={40}
                    unoptimized
                    className={styles.linkThumb}
                  />
                ) : item.iconName ? (
                  <span className={styles.linkIconWrap}>
                    <AppIcon name={item.iconName} />
                  </span>
                ) : null}

                <span className={styles.linkTitle}>{item.title}</span>

                <span className={styles.linkChevron}>
                  <AppIcon name="chevronRight" />
                </span>
              </a>
            ))
          )}
        </main>

        <footer className={styles.brandFooter}>Powered by ClipAndPost</footer>
      </div>
    </div>
  );
}
