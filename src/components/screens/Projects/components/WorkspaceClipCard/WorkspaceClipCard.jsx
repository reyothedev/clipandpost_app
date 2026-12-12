'use client';

import React from 'react';
import styles from './WorkspaceClipCard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InlineVideo from './InlineVideo';
import ClipStatusSection from './ClipStatusSection';
import ThumbnailImage from '../ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';

function getClipStatusBadge(scheduleEntry, uploadState) {
  if (scheduleEntry) {
    const st = scheduleEntry.status || 'scheduled';
    if (st === 'published') return { label: 'Published', tone: 'success' };
    if (st === 'failed') return { label: 'Failed', tone: 'error' };
    if (st === 'retrying') return { label: 'Retrying', tone: 'warning' };
    if (st === 'processing') return { label: 'Publishing...', tone: 'processing' };
    if (st === 'cancelled') return { label: 'Cancelled', tone: 'neutral' };
    return { label: 'Scheduled', tone: 'blue' };
  }
  const up = uploadState?.status || 'ready';
  if (up === 'uploaded') return { label: 'Uploaded', tone: 'success' };
  if (up === 'uploading') return { label: `Uploading ${uploadState?.progress ?? 0}%`, tone: 'processing' };
  if (up === 'failed') return { label: 'Failed', tone: 'error' };
  return null;
}

export default function WorkspaceClipCard({
  clip,
  isPlaying,
  onPlayToggle,
  onDelete,
  isConfirmingDelete,
  isDeleting,
  isUploadLocked,
  uploadState,
  uploadPhase,
  scheduleEntry,
  onPublishNow,
  onRetryEntry,
  onCancelEntry,
  onUnpublishEntry,
  onEditSchedule
}) {
  const statusBadge = getClipStatusBadge(scheduleEntry, uploadState);
  const videoUrl = getR2PublicUrl(clip.storageKey);
  const hasSegment =
    typeof clip.startTime === 'number' &&
    typeof clip.endTime === 'number' &&
    clip.endTime > clip.startTime;

  return (
    <article className={`${styles.clipCard} ${isPlaying ? styles.clipCardActive : ''}`.trim()}>
      {isPlaying ? (
        <InlineVideo
          storageKey={clip?.storageKey}
          blob={clip.blob}
          onError={(msg) => console.warn(msg)}
        />
      ) : (
        <button
          type="button"
          className={styles.thumbButton}
          disabled={isUploadLocked}
          onClick={onPlayToggle}
          aria-label={`Play ${clip.name}`}
        >
          {statusBadge && (
            <span className={`${styles.statusBadge} ${styles[`tone_${statusBadge.tone}`]}`}>
              {statusBadge.label}
            </span>
          )}

          {clip.thumbnail ? (
            <ThumbnailImage blob={clip.thumbnail} alt={clip.name} className={styles.thumbImg} />
          ) : videoUrl ? (
            <video
              src={`${videoUrl}#t=0.5`}
              className={styles.thumbImg}
              preload="metadata"
              muted
              playsInline
            />
          ) : (
            <div className={styles.thumbFallback}>
              <AppIcon name="film" />
            </div>
          )}

          <span className={styles.playCircle} aria-hidden="true">
            <AppIcon name="play" />
          </span>

          {clip.duration > 0 && (
            <span className={styles.durationOverlay}>{formatDuration(clip.duration)}</span>
          )}
        </button>
      )}

      <div className={styles.cardBody}>
        <h4 className={styles.clipName} title={clip.name}>
          {clip.name}
        </h4>

        <div className={styles.metaLine}>
          {clip.duration > 0 && <span>{formatDuration(clip.duration)}</span>}
          {clip.size > 0 && (
            <>
              <span aria-hidden="true">•</span>
              <span>{formatBytes(clip.size)}</span>
            </>
          )}
          {hasSegment && (
            <>
              <span aria-hidden="true">•</span>
              <span>
                {formatDuration(clip.startTime)}–{formatDuration(clip.endTime)}
              </span>
            </>
          )}
        </div>

        <ClipStatusSection
          uploadPhase={uploadPhase}
          uploadState={uploadState}
          scheduleEntry={scheduleEntry}
          onPublishNow={onPublishNow}
          onRetryEntry={onRetryEntry}
          onCancelEntry={onCancelEntry}
          onUnpublishEntry={onUnpublishEntry}
          onEditSchedule={onEditSchedule}
        />

        <div className={styles.cardActions}>
          <button
            type="button"
            className={`${styles.playActionBtn} ${isPlaying ? styles.playActionBtnActive : ''}`}
            disabled={isUploadLocked}
            onClick={onPlayToggle}
          >
            <AppIcon name={isPlaying ? 'pause' : 'play'} />
            <span>{isPlaying ? 'Stop' : 'Play'}</span>
          </button>

          <button
            type="button"
            className={`${styles.deleteBtn} ${isConfirmingDelete ? styles.deleteConfirmBtn : ''}`}
            onClick={onDelete}
            disabled={isDeleting || isUploadLocked}
            aria-label={isConfirmingDelete ? `Confirm delete ${clip.name}` : `Delete ${clip.name}`}
            title={isConfirmingDelete ? 'Click again to delete' : 'Delete clip'}
          >
            {isDeleting ? (
              <span>...</span>
            ) : isConfirmingDelete ? (
              <span>Confirm?</span>
            ) : (
              <AppIcon name="trash" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
