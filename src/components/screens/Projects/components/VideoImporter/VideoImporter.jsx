'use client';

import React, { useState, useRef } from 'react';
import styles from './VideoImporter.module.scss';
import {
  validateVideoFile,
  extractVideoMetadata,
  generateVideoThumbnail,
  formatDuration
} from '@/services/video/metadata';
import {
  saveSourceVideo,
  checkStorageAvailability,
  formatBytes
} from '@/services/storage';

export default function VideoImporter({
  projectId,
  onImportSuccess,
  isReplacing = false,
  onCancelReplace
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;

    try {
      setIsProcessing(true);
      setError(null);

      // 1. Validate file format and size
      setStatusMessage('Validating video file format...');
      const validation = validateVideoFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // 2. Check storage quota availability before processing
      setStatusMessage('Checking browser local storage availability...');
      const quotaCheck = await checkStorageAvailability(file.size);
      if (!quotaCheck.available) {
        throw new Error(
          quotaCheck.message ||
            `Insufficient browser storage. Video is ${formatBytes(file.size)}, but only ${formatBytes(quotaCheck.availableBytes)} available.`
        );
      }

      // 3. Extract metadata using browser-native HTMLVideoElement
      setStatusMessage('Extracting video dimensions and duration (supports up to 3h)...');
      const meta = await extractVideoMetadata(file);

      // 4. Generate snapshot thumbnail from the video
      setStatusMessage('Generating video thumbnail snapshot...');
      let thumbnail = null;
      try {
        thumbnail = await generateVideoThumbnail(file, 1.5);
      } catch (thumbErr) {
        console.warn('[VideoImporter] Thumbnail extraction warning:', thumbErr.message);
      }

      // 5. Save raw File/Blob directly into IndexedDB without Base64 encoding
      setStatusMessage('Storing original video in local browser IndexedDB...');
      const savedVideo = await saveSourceVideo(projectId, file, {
        name: file.name,
        duration: meta.duration,
        width: meta.width,
        height: meta.height,
        resolution: meta.resolution,
        thumbnail,
        mimeType: file.type || 'video/mp4'
      });

      setStatusMessage('Video imported successfully!');
      if (onImportSuccess) {
        onImportSuccess(savedVideo);
      }
    } catch (err) {
      console.error('[VideoImporter] Import failed:', err);
      setError(err.message || 'Failed to import video.');
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (isProcessing) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleTriggerPicker = () => {
    if (fileInputRef.current && !isProcessing) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className={styles.importerWrapper}>
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        className={styles.hiddenInput}
        onChange={handleFileChange}
        disabled={isProcessing}
      />

      <div
        className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''} ${
          isProcessing ? styles.dropzoneProcessing : ''
        }`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleTriggerPicker}
        role="button"
        tabIndex={0}
      >
        <div className={styles.iconContainer}>
          {isProcessing ? (
            <div className={styles.spinner} />
          ) : (
            <svg
              className={styles.uploadIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          )}
        </div>

        <div className={styles.textContainer}>
          <p className={styles.primaryText}>
            {isProcessing ? (
              statusMessage || 'Importing and processing video...'
            ) : isDragging ? (
              'Drop video file here to import'
            ) : isReplacing ? (
              <>
                <strong>Click to choose a replacement video</strong> or drag and drop
              </>
            ) : (
              <>
                <strong>Click to upload</strong> or drag and drop your source video
              </>
            )}
          </p>

          <p className={styles.secondaryText}>
            Supported formats: <strong>MP4, MOV, WebM</strong> • Duration: up to <strong>3 hours</strong>
          </p>

          <div className={styles.localNotice}>
            <span className={styles.shieldIcon}>🔒</span>
            <span>100% Local-First: File is stored directly in browser IndexedDB. Never uploaded to external servers.</span>
          </div>
        </div>

        {isReplacing && onCancelReplace && (
          <button
            type="button"
            className={styles.cancelButton}
            onClick={(e) => {
              e.stopPropagation();
              onCancelReplace();
            }}
          >
            Cancel Replacement
          </button>
        )}
      </div>

      {error && (
        <div className={styles.errorAlert}>
          <div className={styles.errorContent}>
            <span className={styles.errorIcon}>✕</span>
            <span className={styles.errorText}>{error}</span>
          </div>
          <button
            type="button"
            className={styles.dismissError}
            onClick={() => setError(null)}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
