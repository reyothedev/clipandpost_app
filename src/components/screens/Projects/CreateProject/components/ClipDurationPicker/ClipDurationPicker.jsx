'use client';

import React from 'react';
import styles from './ClipDurationPicker.module.scss';
import { CLIP_DURATION_OPTIONS } from '@/services/video/segmentation';

export default function ClipDurationPicker({
  selectedSeconds,
  onChange,
  disabled = false
}) {
  return (
    <div className={styles.durationOptionsGrid}>
      {CLIP_DURATION_OPTIONS.map((opt) => {
        const isSelected = selectedSeconds === opt.seconds;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.seconds)}
            className={`${styles.durationCard} ${isSelected ? styles.durationCardActive : ''}`}
            aria-pressed={isSelected}
          >
            <span className={styles.durationLabel}>{opt.label}</span>
            <span className={styles.durationSublabel}>{opt.sublabel}</span>
          </button>
        );
      })}
    </div>
  );
}
