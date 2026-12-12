'use client';

import React from 'react';
import Link from 'next/link';
import styles from './LinkInBioScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';
import LinkBioLinkList from './components/LinkBioLinkList/LinkBioLinkList';
import LinkBioPreview from './components/LinkBioPreview/LinkBioPreview';
import { LINK_BIO_THEMES } from '@/services/linkInBio/linkInBioStore';
import { useLinkInBio } from './useLinkInBio';

export default function LinkInBioScreen({ initialAccountId = '' }) {
  const b = useLinkInBio({ initialAccountId });

  return (
    <div className={styles.pageContainer}>
      <div className={styles.topRow}>
        <Link href="/" className={styles.backLink}>
          <AppIcon name="arrowLeft" />
          <span>Back to Create</span>
        </Link>
        {b.accounts.length > 0 && (
          <div className={styles.accountBox}>
            <InstagramAccountSelector
              id="link-bio-account"
              label=""
              accounts={b.accounts}
              value={b.selectedAccountId}
              onChange={b.handleAccountChange}
              compact
            />
          </div>
        )}
      </div>

      <div className={styles.workspaceGrid}>
        <div className={styles.editorCol}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Page Details &amp; Theme</h2>
              <span className={styles.cardSub}>Saved for @{b.activeAccount?.username || 'account'}</span>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="bio-display-name" className={styles.fieldLabel}>Page Title</label>
              <input
                id="bio-display-name"
                type="text"
                className={styles.input}
                value={b.displayName}
                onChange={(e) => b.setDisplayName(e.target.value)}
                placeholder="Your creator or brand name"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="bio-intro" className={styles.fieldLabel}>Bio Description</label>
              <textarea
                id="bio-intro"
                rows={3}
                className={styles.textarea}
                value={b.bio}
                onChange={(e) => b.setBio(e.target.value)}
                placeholder="Tell visitors what you share and offer"
              />
            </div>

            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>Appearance</span>
              <div className={styles.themeRow}>
                {LINK_BIO_THEMES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.themeBtn} ${b.theme === item.id ? styles.themeBtnActive : ''}`}
                    onClick={() => b.setTheme(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Links</h2>
              <button type="button" className={styles.addBtn} onClick={b.handleAddLink}>
                <AppIcon name="plus" />
                <span>Add Link</span>
              </button>
            </div>
            <LinkBioLinkList
              links={b.links}
              onUpdateLink={b.handleUpdateLink}
              onMoveLink={b.handleMoveLink}
              onRemoveLink={b.handleRemoveLink}
            />
          </section>

          {b.errorMsg && <div className={styles.errorBanner}>{b.errorMsg}</div>}
          {b.feedback && <div className={styles.successBanner}>{b.feedback}</div>}

          <div className={styles.actionBar}>
            <button type="button" className={styles.secondaryBtn} onClick={() => b.persistPage('draft')}>
              Save Draft
            </button>
            <button type="button" className={styles.primaryBtn} onClick={() => b.persistPage('published')}>
              <AppIcon name="checkCircle" />
              <span>{b.status === 'published' ? 'Update Published Page' : 'Publish Page'}</span>
            </button>
          </div>
        </div>

        <div className={styles.previewCol}>
          <LinkBioPreview
            username={b.activeAccount?.username || ''}
            profilePictureUrl={b.activeAccount?.profile_picture_url || ''}
            displayName={b.displayName}
            bio={b.bio}
            theme={b.theme}
            links={b.links}
            status={b.status}
          />
        </div>
      </div>
    </div>
  );
}
