'use client';

import React from 'react';
import styles from './LinkBioOverviewBar.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioOverviewBar({
  draft,
  publicUrl,
  copiedUrl,
  hasUnsavedChanges,
  savingAction,
  onCopyUrl,
  onSaveDraft,
  onPublish,
  onUnpublish,
  onFocusPreview,
}) {
  const status = draft?.status || 'draft';
  const isPublished = status === 'published';
  const statusLabel = isPublished ? 'Published' : status === 'unpublished' ? 'Unpublished' : 'Draft';
  const statusClass = isPublished
    ? styles.statusPublished
    : status === 'unpublished'
    ? styles.statusUnpublished
    : styles.statusDraft;

  const isBusy = Boolean(savingAction);

  return (
    <section className={styles.overviewCard} aria-label="Link in Bio Overview">
      <div className={styles.leftCol}>
        <div className={styles.statusRow}>
          <span className={`${styles.statusBadge} ${statusClass}`}>
            <span className={styles.dot} />
            <span>{statusLabel}</span>
          </span>
          {hasUnsavedChanges && <span className={styles.unsavedPill}>Unsaved changes</span>}
          <span className={styles.statsText}>
            <AppIcon name="barChart" />
            <span>
              {draft.viewCount || 0} {draft.viewCount === 1 ? 'view' : 'views'} · {draft.totalClicks || 0}{' '}
              {draft.totalClicks === 1 ? 'link click' : 'link clicks'}
              {draft.analytics?.hasEvents
                ? ` · ${draft.analytics.promotionalVisits} promo ${
                    draft.analytics.promotionalVisits === 1 ? 'visit' : 'visits'
                  }`
                : ''}
            </span>
          </span>
        </div>

        <div className={styles.urlRow}>
          <AppIcon name="globe" />
          <span className={styles.urlText} title={publicUrl}>
            {publicUrl || 'Choose a URL slug'}
          </span>
          <button type="button" className={styles.urlBtn} onClick={onCopyUrl} disabled={!draft.slug}>
            <AppIcon name={copiedUrl ? 'check' : 'copy'} />
            <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
          </button>
          {isPublished && draft.slug && (
            <a
              href={`/bio/${encodeURIComponent(draft.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.urlBtn}
            >
              <AppIcon name="externalLink" />
              <span>Open</span>
            </a>
          )}
          <button type="button" className={styles.urlBtnMobilePreview} onClick={onFocusPreview}>
            <AppIcon name="eye" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      <div className={styles.actionsCol}>
        <button type="button" className={styles.secondaryBtn} onClick={onSaveDraft} disabled={isBusy}>
          {savingAction === 'draft' ? 'Saving...' : 'Save Draft'}
        </button>

        {isPublished && (
          <button
            type="button"
            className={styles.ghostDangerBtn}
            onClick={onUnpublish}
            disabled={isBusy}
          >
            {savingAction === 'unpublish' ? 'Unpublishing...' : 'Unpublish'}
          </button>
        )}

        <button type="button" className={styles.primaryBtn} onClick={onPublish} disabled={isBusy}>
          <AppIcon name="checkCircle" />
          <span>
            {savingAction === 'publish'
              ? 'Publishing...'
              : isPublished
              ? 'Update Page'
              : 'Publish Page'}
          </span>
        </button>
      </div>
    </section>
  );
}
