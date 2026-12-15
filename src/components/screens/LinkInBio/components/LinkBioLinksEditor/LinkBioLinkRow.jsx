'use client';

import React from 'react';
import Image from 'next/image';
import styles from './LinkBioLinksEditor.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { LINK_ICON_OPTIONS } from '@/services/linkInBio/linkInBioThemes';
import { isValidDestinationUrl } from '@/services/linkInBio/linkInBioService';

export default function LinkBioLinkRow({
  item,
  index,
  totalCount,
  isDragging,
  isUploading,
  onDragStart,
  onDragDrop,
  onDragEnd,
  onUpdate,
  onMove,
  onRemove,
  onTriggerThumbUpload,
}) {
  const urlTyped = Boolean(String(item.url || '').trim());
  const urlInvalid = urlTyped && !isValidDestinationUrl(item.url);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDragDrop}
      onDragEnd={onDragEnd}
      className={`${styles.row} ${isDragging ? styles.rowDragging : ''}`}
    >
      <div className={styles.rowHeader}>
        <div className={styles.rowLeft}>
          <span className={styles.dragHandle} title="Drag to reorder">
            <AppIcon name="gripVertical" />
          </span>
          <span className={styles.rowLabel}>Link {index + 1}</span>
          {(item.redirectVisits > 0 || item.continueClicks > 0) ? (
            <>
              <span className={styles.clicksPill}>{item.redirectVisits || 0} promo visits</span>
              <span className={styles.clicksPill}>{item.continueClicks || 0} clicks</span>
            </>
          ) : (
            <span className={styles.clicksPill}>{item.clickCount || 0} clicks</span>
          )}
        </div>

        <div className={styles.rowControls}>
          <label className={styles.toggleWrap}>
            <input
              type="checkbox"
              checked={item.enabled !== false}
              onChange={(e) => onUpdate(item.id, 'enabled', e.target.checked)}
            />
            <span>{item.enabled !== false ? 'Visible' : 'Hidden'}</span>
          </label>
          <button type="button" className={styles.iconBtn} disabled={index === 0} aria-label="Move up" onClick={() => onMove(index, index - 1)}>
            <AppIcon name="chevronUp" />
          </button>
          <button type="button" className={styles.iconBtn} disabled={index === totalCount - 1} aria-label="Move down" onClick={() => onMove(index, index + 1)}>
            <AppIcon name="chevronDown" />
          </button>
          <button type="button" className={`${styles.iconBtn} ${styles.deleteBtn}`} aria-label="Delete link" onClick={() => onRemove(item.id)}>
            <AppIcon name="trash" />
          </button>
        </div>
      </div>

      <div className={styles.fieldsGrid}>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor={`link-title-${item.id}`}>Title</label>
          <input
            id={`link-title-${item.id}`}
            type="text"
            maxLength={80}
            className={styles.input}
            placeholder="e.g. Watch my latest Reel"
            value={item.title}
            onChange={(e) => onUpdate(item.id, 'title', e.target.value)}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor={`link-url-${item.id}`}>Destination URL</label>
          <input
            id={`link-url-${item.id}`}
            type="url"
            className={`${styles.input} ${urlInvalid ? styles.inputError : ''}`}
            placeholder="https://example.com"
            value={item.url}
            onChange={(e) => onUpdate(item.id, 'url', e.target.value)}
          />
          {urlInvalid && <span className={styles.fieldErr}>Enter a valid URL (https://...)</span>}
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor={`link-desc-${item.id}`}>
          Description (optional)
        </label>
        <input
          id={`link-desc-${item.id}`}
          type="text"
          maxLength={240}
          className={styles.input}
          placeholder="Short description shown on the promotional redirect page"
          value={item.description || ''}
          onChange={(e) => onUpdate(item.id, 'description', e.target.value)}
        />
      </div>

      <div className={styles.mediaRow}>
        <div className={styles.iconSelectWrap}>
          <label className={styles.fieldLabel} htmlFor={`link-icon-${item.id}`}>Icon</label>
          <select
            id={`link-icon-${item.id}`}
            className={styles.select}
            value={item.iconName || ''}
            onChange={(e) => onUpdate(item.id, 'iconName', e.target.value)}
          >
            {LINK_ICON_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.thumbControl}>
          {item.thumbnailUrl ? (
            <div className={styles.thumbPreviewWrap}>
              <Image src={item.thumbnailUrl} alt="" width={28} height={28} unoptimized className={styles.thumbImg} />
              <button
                type="button"
                className={styles.clearThumbBtn}
                onClick={() => {
                  onUpdate(item.id, 'thumbnailKey', null);
                  onUpdate(item.id, 'thumbnailUrl', null);
                }}
              >
                Remove image
              </button>
            </div>
          ) : (
            <button type="button" className={styles.thumbBtn} disabled={isUploading} onClick={() => onTriggerThumbUpload(item.id)}>
              <AppIcon name="image" />
              <span>{isUploading ? 'Uploading...' : 'Thumbnail'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
