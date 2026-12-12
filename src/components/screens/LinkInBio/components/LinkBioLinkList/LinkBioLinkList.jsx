'use client';

import React from 'react';
import styles from './LinkBioLinkList.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioLinkList({
  links = [],
  onUpdateLink,
  onMoveLink,
  onRemoveLink,
}) {
  if (links.length === 0) {
    return (
      <div className={styles.emptyState}>
        No links added yet. Use <strong>Add Link</strong> above to share websites, Reels, offers, or booking pages.
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {links.map((item, idx) => (
        <div key={item.id} className={styles.row}>
          <div className={styles.rowHeader}>
            <span className={styles.rowBadge}>Link {idx + 1}</span>
            <div className={styles.rowControls}>
              <label className={styles.toggleWrap}>
                <input
                  type="checkbox"
                  checked={item.enabled !== false}
                  onChange={(e) => onUpdateLink(item.id, 'enabled', e.target.checked)}
                />
                <span>{item.enabled !== false ? 'Visible' : 'Hidden'}</span>
              </label>

              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => onMoveLink(idx, -1)}
                disabled={idx === 0}
                aria-label="Move link up"
                title="Move up"
              >
                <AppIcon name="chevronUp" />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => onMoveLink(idx, 1)}
                disabled={idx === links.length - 1}
                aria-label="Move link down"
                title="Move down"
              >
                <AppIcon name="chevronDown" />
              </button>
              <button
                type="button"
                className={`${styles.iconBtn} ${styles.deleteBtn}`}
                onClick={() => onRemoveLink(item.id)}
                aria-label="Delete link"
                title="Delete link"
              >
                <AppIcon name="trash" />
              </button>
            </div>
          </div>

          <div className={styles.fieldsGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={`link-title-${item.id}`}>
                Button Title
              </label>
              <input
                id={`link-title-${item.id}`}
                type="text"
                className={styles.input}
                placeholder="e.g. Watch my latest YouTube video"
                value={item.title}
                onChange={(e) => onUpdateLink(item.id, 'title', e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor={`link-url-${item.id}`}>
                Destination URL
              </label>
              <input
                id={`link-url-${item.id}`}
                type="url"
                className={styles.input}
                placeholder="https://example.com"
                value={item.url}
                onChange={(e) => onUpdateLink(item.id, 'url', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
