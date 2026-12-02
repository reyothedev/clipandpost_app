'use client';

import React, { useRef, useState } from 'react';
import styles from './SharedThumbnailSection.module.scss';
import { formatBytes } from '@/services/storage';
import ReelCoverSafeZoneOverlay from './ReelCoverSafeZoneOverlay';

const MAX_THUMBNAIL_BYTES = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function SharedThumbnailSection({
  thumbnailFile,
  thumbnailPreviewUrl,
  thumbnailStorageKey,
  thumbnailMetadata,
  onSelectFile,
  onRemove,
  disabled = false
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [error, setError] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please upload a JPEG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_THUMBNAIL_BYTES) {
      setError(`Image is too large (${formatBytes(file.size)}). Maximum supported size is 10MB.`);
      return;
    }

    onSelectFile(file);
  };

  const hasThumbnail = Boolean(thumbnailPreviewUrl || thumbnailStorageKey || thumbnailFile);
  const fileName = thumbnailFile?.name || thumbnailMetadata?.name || 'Shared Cover Image';
  const fileSize = thumbnailFile?.size || thumbnailMetadata?.size || 0;

  return (
    <section className={styles.sectionCard}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className={styles.hiddenInput}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
          e.target.value = '';
        }}
      />

      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>3. Shared Cover Thumbnail</h2>
        <span className={styles.optionalTag}>(Optional)</span>
      </div>

      <p className={styles.thumbnailSubtitle}>
        Upload one image to serve as the unified cover thumbnail for all scheduled clips, or leave empty to use individual clip snapshots.
      </p>

      {error ? (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>✕</button>
        </div>
      ) : null}

      {!hasThumbnail ? (
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dropzoneDragging : ''}`}
          onClick={() => { if (!disabled) fileInputRef.current?.click(); }}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!disabled && e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
          }}
          role="button"
          tabIndex={0}
        >
          <div className={styles.dropIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <span className={styles.dropTitle}>Click to upload shared cover image or drag & drop</span>
          <span className={styles.dropSubtitle}>JPEG, PNG, or WebP • Up to 10MB • Stored in Cloudflare R2</span>
        </div>
      ) : (
        <>
          <div className={styles.previewCard}>
            <div className={styles.previewThumbBox}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbnailPreviewUrl || '/placeholder.png'}
                alt="Shared cover preview"
                className={styles.previewThumbImg}
              />
              {showSafeZone && <ReelCoverSafeZoneOverlay />}
            </div>

             <div className={styles.previewActions}>
              <button
                type="button"
                className={`${styles.actionBtn} ${showSafeZone ? styles.actionBtnActive : ''}`}
                onClick={() => setShowSafeZone((prev) => !prev)}
                aria-pressed={showSafeZone}
              >
                {showSafeZone ? 'Hide Guide' : 'Safe-Zone Guide'}
              </button>
              <button
                type="button"
                className={styles.actionBtn}
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
              >
                Replace
              </button>
              <button
                type="button"
                className={styles.removeBtn}
                disabled={disabled}
                onClick={onRemove}
              >
                Remove
              </button>
            </div>

            <div className={styles.previewMeta}>
              <span className={styles.previewFileName}>{fileName}</span>
              {fileSize > 0 && (
                <span className={styles.previewFileSize}>{formatBytes(fileSize)}</span>
              )}
            </div>

           
          </div>

          {showSafeZone && (
            <div className={styles.safeZoneLegend}>
              <span className={styles.legendItem}>
                <i className={`${styles.legendSwatch} ${styles.swatchYellow}`} />
                Reels Tab only (top/bottom 240px)
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.legendSwatch} ${styles.swatchRed}`} />
                Avoid text
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.legendSwatch} ${styles.swatchDark}`} />
                Reel icon
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.legendSwatch} ${styles.swatchWhite}`} />
                Feed safe zone (1080×1440)
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}
