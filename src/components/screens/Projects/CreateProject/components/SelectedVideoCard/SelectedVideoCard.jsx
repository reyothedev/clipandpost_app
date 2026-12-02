'use client';

import React from 'react';
import styles from './SelectedVideoCard.module.scss';
import ThumbnailImage from '../../../components/ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';

export default function SelectedVideoCard({
  file,
  videoMeta,
  videoThumbnail,
  disabled = false,
  onReplace,
  onRemove
}) {
  if (!file || !videoMeta) return null;

  return (
    <div className={styles.selectedVideoCard}>
      <div className={styles.selectedThumbBox}>
        {videoThumbnail ? (
          <ThumbnailImage blob={videoThumbnail} alt={file.name} className={styles.selectedThumbImg} />
        ) : (
          <div className={styles.selectedThumbPlaceholder}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </div>
        )}
      </div>

      <div className={styles.selectedMeta}>
        <div className={styles.selectedFileHeader}>
          <h4 className={styles.selectedFileName} title={file.name}>{file.name}</h4>
          <div className={styles.selectedFileActions}>
            <button type="button" className={styles.fileActionBtn} disabled={disabled} onClick={onReplace}>
              Replace
            </button>
            <button type="button" className={styles.fileRemoveBtn} disabled={disabled} onClick={onRemove}>
              Remove
            </button>
          </div>
        </div>

        <div className={styles.metaSpecsGrid}>
          <div className={styles.metaSpec}>
            <span className={styles.specLabel}>Duration</span>
            <span className={styles.specValue}>{formatDuration(videoMeta.duration)}</span>
          </div>
          <div className={styles.metaSpec}>
            <span className={styles.specLabel}>File Size</span>
            <span className={styles.specValue}>{formatBytes(file.size)}</span>
          </div>
          <div className={styles.metaSpec}>
            <span className={styles.specLabel}>Resolution</span>
            <span className={styles.specValue}>{videoMeta.resolution || 'Standard'}</span>
          </div>
          <div className={styles.metaSpec}>
            <span className={styles.specLabel}>Format</span>
            <span className={styles.specValue}>{file.type || 'video/mp4'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
