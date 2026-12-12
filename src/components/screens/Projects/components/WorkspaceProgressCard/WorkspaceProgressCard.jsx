'use client';

import React from 'react';
import styles from './WorkspaceProgressCard.module.scss';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';

export default function WorkspaceProgressCard({
  mode,
  progressState,
  elapsedSeconds = 0,
  onCancelGeneration,
  projectId,
  uploadPhase,
  clips = [],
  clipUploadStates = {},
  uploadError = null,
  isUploading = false,
  onRetryFailed,
  onPauseUpload,
  onResumeUpload,
  cleanupFailed = false,
  onRetryCleanup,
  onProceedToSchedule,
  embedded = false
}) {
  if (mode === 'generating' && progressState) {
    return (
      <section
        className={embedded ? styles.progressCardEmbedded : styles.progressCard}
        role="status"
        aria-live="polite"
      >
        <div className={styles.progressHeader}>
          <div>
            <h3 className={styles.progressTitle}>Generating Clips</h3>
            <p className={styles.progressMeta}>
              Clip {progressState.currentClipIndex + 1} of {progressState.totalClips} • Elapsed {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <span className={styles.progressPercent}>{progressState.overallPercent}%</span>
        </div>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${progressState.overallPercent}%` }} />
        </div>
        <div className={styles.progressFooter}>
          <span className={styles.progressStatus}>{progressState.statusMessage}</span>
          <button type="button" className={styles.cancelGenBtn} onClick={onCancelGeneration}>
            Cancel Generation
          </button>
        </div>
      </section>
    );
  }

  if (mode !== 'upload' || clips.length === 0) return null;

  const totalClips = clips.length;
  const totalBytes = clips.reduce((acc, c) => acc + (c.size || c.blob?.size || 0), 0);
  const uploadedBytes = clips.reduce((acc, c) => acc + (clipUploadStates[c.id]?.loadedBytes || 0), 0);
  const completedCount = clips.filter((c) => clipUploadStates[c.id]?.status === 'uploaded').length;
  const failedCount = clips.filter((c) => clipUploadStates[c.id]?.status === 'failed').length;
  const activeNames = clips
    .filter((c) => clipUploadStates[c.id]?.status === 'uploading')
    .map((c) => c.name)
    .join(', ');
  const overallPercent =
    totalBytes > 0
      ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100))
      : uploadPhase === 'completed'
      ? 100
      : 0;

  const isCompleted = uploadPhase === 'completed';
  const isFailed = uploadPhase === 'failed';
  const stateSuffix = isCompleted ? 'Success' : isFailed ? 'Error' : '';

  return (
    <section
      className={`${embedded ? styles.progressCardEmbedded : styles.progressCard} ${
        !embedded && stateSuffix ? styles[`progressCard${stateSuffix}`] : ''
      }`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className={styles.progressHeader}>
        <div>
          <h3 className={styles.progressTitle}>
            {isCompleted
              ? 'Upload complete'
              : isFailed
              ? 'Upload failed'
              : uploadPhase === 'paused'
              ? 'Upload paused'
              : uploadPhase === 'interrupted'
              ? 'Upload interrupted'
              : uploadPhase === 'retrying'
              ? 'Retrying failed clips'
              : 'Uploading clips'}
          </h3>
          <p className={styles.progressMeta}>
            {completedCount} of {totalClips} clips uploaded • {formatBytes(uploadedBytes)} / {formatBytes(totalBytes)}
            {isUploading && activeNames ? ` • Current: ${activeNames}` : ''}
          </p>
        </div>
        <span className={`${styles.progressPercent} ${stateSuffix ? styles[`progressPercent${stateSuffix}`] : ''}`}>
          {overallPercent}%
        </span>
      </div>

      {isUploading ? (
        <div className={styles.uploadWarningBanner} role="alert">
          <strong>⚠ Don&apos;t close your browser while uploads are in progress.</strong>
          <p>Your clips are being uploaded from this browser. Closing the tab or browser may interrupt the upload process.</p>
        </div>
      ) : null}

      <div className={`${styles.progressTrack} ${stateSuffix ? styles[`progressTrack${stateSuffix}`] : ''}`}>
        <div
          className={`${styles.progressFill} ${stateSuffix ? styles[`progressFill${stateSuffix}`] : ''}`}
          style={{ width: `${overallPercent}%` }}
        />
      </div>

      <div className={styles.progressFooter}>
        <span className={styles.progressStatus}>
          {isCompleted
            ? cleanupFailed
              ? 'Clips uploaded successfully.'
              : `${completedCount} of ${totalClips} clips uploaded and ready to schedule.`
            : isFailed
            ? uploadError || `${failedCount} clip${failedCount === 1 ? '' : 's'} failed to upload.`
            : uploadPhase === 'paused'
            ? 'Upload paused. Click Resume Upload to continue from where you left off.'
            : uploadPhase === 'interrupted'
            ? 'Previous upload was interrupted. Click Resume Upload to verify and continue.'
            : activeNames
            ? `Uploading ${activeNames}...`
            : 'Preparing clip uploads...'}
        </span>

        {isUploading && onPauseUpload ? (
          <button type="button" className={styles.retryUploadBtn} onClick={onPauseUpload}>
            Pause Upload
          </button>
        ) : (uploadPhase === 'paused' || uploadPhase === 'interrupted') && onResumeUpload ? (
          <button type="button" className={styles.scheduleContinueBtn} onClick={onResumeUpload}>
            Resume Upload →
          </button>
        ) : isFailed ? (
          <button type="button" className={styles.retryUploadBtn} disabled={isUploading} onClick={onRetryFailed}>
            Retry Failed Clips ({failedCount || totalClips - completedCount})
          </button>
        ) : isCompleted && cleanupFailed && onRetryCleanup ? (
          <button type="button" className={styles.retryUploadBtn} onClick={onRetryCleanup}>
            Retry Cleanup
          </button>
        ) : isCompleted ? (
          <button
            type="button"
            className={styles.scheduleContinueBtn}
            onClick={onProceedToSchedule}
          >
            Proceed to Scheduling →
          </button>
        ) : null}
      </div>
    </section>
  );
}
