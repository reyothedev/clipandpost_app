'use client';

import React, { useState } from 'react';
import styles from './SchedulePreviewTable.module.scss';
import ThumbnailImage from '@/components/screens/Projects/components/ThumbnailImage/ThumbnailImage';
import { formatDuration } from '@/services/video/metadata';
import { resolveCaptionTemplate } from '@/services/schedule/scheduleCalculator';

export default function SchedulePreviewTable({
  entries = [],
  sharedThumbnailUrl = null,
  caption = '',
  projectName = ''
}) {
  const [expanded, setExpanded] = useState(false);

  if (!entries || entries.length === 0) return null;

  const captionTrimmed = resolveCaptionTemplate((caption || '').trim(), {
    clipNo: entries[0]?.sequence ?? 1,
    projectName
  });
  const isLongCaption = captionTrimmed.length > 120;
  const displayedCaption = isLongCaption && !expanded
    ? `${captionTrimmed.slice(0, 120)}...`
    : captionTrimmed;

  return (
    <section className={styles.sectionCard}>
      <h2 className={styles.title}>4. Schedule Timeline Preview</h2>

      <div className={styles.tableList}>
        {entries.map((entry) => (
          <div key={entry.clipId || entry.sequence} className={styles.row}>
            <div className={styles.leftGroup}>
              <span className={styles.seqBadge}>{entry.sequence}</span>

              <div className={styles.thumbBox}>
                {sharedThumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sharedThumbnailUrl}
                    alt={entry.clipName}
                    className={styles.thumbImg}
                  />
                ) : entry.thumbnail ? (
                  <ThumbnailImage
                    blob={entry.thumbnail}
                    alt={entry.clipName}
                    className={styles.thumbImg}
                  />
                ) : (
                  <div className={styles.thumbPlaceholder}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <polygon points="23 7 16 12 23 17 23 7" />
                      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                    </svg>
                  </div>
                )}
              </div>

              <div className={styles.clipInfo}>
                <span className={styles.clipName} title={entry.clipName}>
                  {entry.clipName}
                </span>
                <div className={styles.clipMeta}>
                  <span>Duration: {formatDuration(entry.duration)}</span>
                  <span>•</span>
                  <span>Order: #{entry.sequence}</span>
                </div>
              </div>
            </div>

            <div className={styles.rightGroup}>
              <span className={styles.dateBadge}>{entry.displayDate}</span>
              <span className={styles.timeBadge}>{entry.displayTime}</span>
            </div>
          </div>
        ))}
      </div>

      {captionTrimmed && (
        <div className={styles.captionPreview}>
          <strong>Caption Preview: </strong>
          <span>{displayedCaption}</span>
          {isLongCaption && (
            <button
              type="button"
              className={styles.expandBtn}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
