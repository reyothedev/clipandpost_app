'use client';

import React from 'react';
import styles from './VideoDropzone.module.scss';

export default function VideoDropzone({
  isInspectingVideo,
  isSubmitting,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onClick
}) {
  return (
    <div
      className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''} ${isInspectingVideo ? styles.dropzoneBusy : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => {
        if (!isInspectingVideo && !isSubmitting) onClick();
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !isInspectingVideo && !isSubmitting) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {isInspectingVideo ? (
        <div className={styles.inspectingState}>
          <div className={styles.spinner} />
          <span className={styles.dropTitle}>Reading video metadata...</span>
          <span className={styles.dropSubtitle}>Validating format, duration, and local storage availability.</span>
        </div>
      ) : (
        <div className={styles.dropContent}>
          <div className={styles.dropIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <span className={styles.dropTitle}>Click to select a video or drag and drop</span>
          <span className={styles.dropSubtitle}>MP4, MOV, or WebM • Up to 3 hours • Processed locally in your browser</span>
        </div>
      )}
    </div>
  );
}
