'use client';

import React from 'react';
import styles from './ReelCoverSafeZoneOverlay.module.scss';

/**
 * Overlay displaying Instagram Reel cover safe-zone guidelines (1080x1920 / 9:16).
 * - Top & bottom 12.5% (240px each): Reels Tab only (yellow)
 * - Middle 75% (1440px, 3:4): Feed crop area
 *   - Outer margin: Avoid text (red)
 *   - Top-right corner: Reel icon area (dark)
 *   - Inner area: Safe zone for hook/text (dashed white)
 */
export default function ReelCoverSafeZoneOverlay() {
  return (
    <div className={styles.overlay} aria-hidden="true">
      <div className={styles.reelsTabZone}>
        <span className={styles.zoneLabel}>Reels Tab</span>
      </div>

      <div className={styles.feedZone}>
        <div className={styles.redMargin}>
          <div className={styles.safeZone}>
            <div className={styles.reelIconZone} title="Reel icon area — avoid text">
              <span>Icon</span>
            </div>
            <span className={styles.safeLabel}>Safe Zone</span>
          </div>
        </div>
      </div>

      <div className={styles.reelsTabZone}>
        <span className={styles.zoneLabel}>Reels Tab</span>
      </div>
    </div>
  );
}
