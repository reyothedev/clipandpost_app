'use client';

import React from 'react';
import Link from 'next/link';
import styles from './LinkInBioScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';
import LinkBioEmptyState from './components/LinkBioEmptyState/LinkBioEmptyState';
import LinkBioOverviewBar from './components/LinkBioOverviewBar/LinkBioOverviewBar';
import LinkBioProfileEditor from './components/LinkBioProfileEditor/LinkBioProfileEditor';
import LinkBioLinksEditor from './components/LinkBioLinksEditor/LinkBioLinksEditor';
import LinkBioAppearanceEditor from './components/LinkBioAppearanceEditor/LinkBioAppearanceEditor';
import LinkBioSocialEditor from './components/LinkBioSocialEditor/LinkBioSocialEditor';
import LinkBioAnalyticsPanel from './components/LinkBioAnalyticsPanel/LinkBioAnalyticsPanel';
import LinkBioPreview from './components/LinkBioPreview/LinkBioPreview';
import { useLinkInBio } from './useLinkInBio';

const EDITOR_TABS = [
  { id: 'links', label: 'Links', iconName: 'link' },
  { id: 'profile', label: 'Profile', iconName: 'users' },
  { id: 'appearance', label: 'Appearance', iconName: 'palette' },
  { id: 'social', label: 'Social', iconName: 'globe' },
  { id: 'analytics', label: 'Analytics', iconName: 'barChart' },
];

export default function LinkInBioScreen({ initialAccountId = '' }) {
  const b = useLinkInBio({ initialAccountId });

  if (b.loading) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.skeletonBar} />
        <div className={styles.skeletonGrid}>
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.topRow}>
        <Link href="/" className={styles.backLink}>
          <AppIcon name="arrowLeft" />
          <span>Back to Create</span>
        </Link>

        {b.accounts.length > 0 && (
          <InstagramAccountSelector
            id="link-bio-account"
            label=""
            accounts={b.accounts}
            value={b.selectedAccountId}
            onChange={b.handleAccountChange}
            compact
          />
        )}
      </div>

      {b.errorMsg && (
        <div className={styles.errorBanner} role="alert">
          <span>{b.errorMsg}</span>
          <button type="button" onClick={() => b.setErrorMsg('')}>✕</button>
        </div>
      )}

      {b.feedback && (
        <div className={styles.successBanner} role="status">
          <span>{b.feedback}</span>
          <button type="button" onClick={() => b.setFeedback('')}>✕</button>
        </div>
      )}

      {!b.draft ? (
        <LinkBioEmptyState
          accountUsername={b.selectedAccount?.username || ''}
          creating={b.savingAction === 'creating'}
          onCreate={b.handleCreatePage}
        />
      ) : (
        <>
          <LinkBioOverviewBar
            draft={b.draft}
            publicUrl={b.publicUrl}
            copiedUrl={b.copiedUrl}
            hasUnsavedChanges={b.hasUnsavedChanges}
            savingAction={b.savingAction}
            onCopyUrl={b.handleCopyPublicUrl}
            onSaveDraft={b.handleSaveDraft}
            onPublish={b.handlePublish}
            onUnpublish={b.handleUnpublish}
            onFocusPreview={() => b.setMobilePane('preview')}
          />

          <div className={styles.mobileSwitcher} role="tablist" aria-label="Workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={b.mobilePane === 'editor'}
              onClick={() => b.setMobilePane('editor')}
              className={`${styles.mobileTab} ${b.mobilePane === 'editor' ? styles.mobileTabActive : ''}`}
            >
              Editor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={b.mobilePane === 'preview'}
              onClick={() => b.setMobilePane('preview')}
              className={`${styles.mobileTab} ${b.mobilePane === 'preview' ? styles.mobileTabActive : ''}`}
            >
              Live Preview
            </button>
          </div>

          <div className={styles.workspaceGrid}>
            <div className={`${styles.editorCol} ${b.mobilePane === 'preview' ? styles.hiddenMobile : ''}`}>
              <div className={styles.editorCard}>
                <nav className={styles.editorTabs} aria-label="Builder sections">
                  {EDITOR_TABS.map((tab) => {
                    const count =
                      tab.id === 'links'
                        ? b.draft.links.length
                        : tab.id === 'social'
                        ? b.draft.socialLinks.length
                        : null;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => b.setActiveTab(tab.id)}
                        className={`${styles.editorTab} ${
                          b.activeTab === tab.id ? styles.editorTabActive : ''
                        }`}
                      >
                        <AppIcon name={tab.iconName} />
                        <span>{tab.label}</span>
                        {count !== null && <span className={styles.tabCount}>{count}</span>}
                      </button>
                    );
                  })}
                </nav>

                <div className={styles.tabContent}>
                  {b.activeTab === 'links' && (
                    <LinkBioLinksEditor
                      links={b.draft.links}
                      uploadingTarget={b.uploadingTarget}
                      onAddLink={b.handleAddLink}
                      onUpdateLink={b.handleUpdateLink}
                      onReorderLinks={b.handleReorderLinks}
                      onRemoveLink={b.handleRemoveLink}
                      onUploadThumb={(file, linkId) => b.handleUploadImage(file, 'thumb', linkId)}
                    />
                  )}

                  {b.activeTab === 'profile' && (
                    <LinkBioProfileEditor
                      draft={b.draft}
                      slugStatus={b.slugStatus}
                      uploadingAvatar={b.uploadingTarget === 'avatar'}
                      accountAvatarUrl={b.selectedAccount?.profile_picture_url || ''}
                      onUpdateField={b.updateDraftField}
                      onSlugChange={b.handleSlugChange}
                      onUploadAvatar={(file) => b.handleUploadImage(file, 'avatar')}
                    />
                  )}

                  {b.activeTab === 'appearance' && (
                    <LinkBioAppearanceEditor
                      theme={b.draft.theme}
                      onChangeTheme={(theme) => b.updateDraftField({ theme })}
                    />
                  )}

                  {b.activeTab === 'social' && (
                    <LinkBioSocialEditor
                      socialLinks={b.draft.socialLinks}
                      onAddSocial={b.handleAddSocial}
                      onUpdateSocial={b.handleUpdateSocial}
                      onRemoveSocial={b.handleRemoveSocial}
                    />
                  )}

                  {b.activeTab === 'analytics' && (
                    <LinkBioAnalyticsPanel
                      analytics={b.draft.analytics}
                      links={b.draft.links}
                      pageStatus={b.draft.status}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className={`${styles.previewCol} ${b.mobilePane === 'editor' ? styles.hiddenMobile : ''}`}>
              <LinkBioPreview draft={b.draft} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
