'use client';

import React from 'react';
import styles from './SharedCaptionSection.module.scss';
import { MAX_CAPTION_LENGTH } from '@/services/schedule/scheduleCalculator';

export default function SharedCaptionSection({
  caption = '',
  onChange,
  disabled = false,
  maxLength = MAX_CAPTION_LENGTH
}) {
  const currentLength = (caption || '').length;

  return (
    <section className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>2. Shared Caption</h2>
        <span className={styles.charCount}>
          {currentLength} / {maxLength}
        </span>
      </div>

      <p className={styles.captionSubtitle}>
        This caption will be applied to every scheduled clip in this project. You can include hashtags, mentions, and emojis.
      </p>

      <textarea
        className={styles.textarea}
        rows={4}
        maxLength={maxLength}
        placeholder="Write a caption for all your clips (e.g., Best moments from this week's discussion! 🎙️ #podcast #creator)..."
        value={caption}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </section>
  );
}
