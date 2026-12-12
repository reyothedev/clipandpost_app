import React from 'react';
import styles from './WorkspacePreview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function WorkspacePreview() {
  return (
    <div className={styles.previewShell} aria-hidden="true">
      <div className={styles.previewHeader}>
        <div className={styles.windowDots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <span className={styles.previewTitle}>ClipAndPost Workspace</span>
        <span className={styles.previewTag}>Publishing &amp; Automation</span>
      </div>

      <div className={styles.previewGrid}>
        <div className={styles.panelCard}>
          <div className={styles.panelHeading}>
            <span className={styles.panelIcon}>
              <AppIcon name="calendar" />
            </span>
            <span className={styles.panelLabel}>Reels Publishing</span>
          </div>

          <div className={styles.reelStage}>
            <div className={styles.reelFrame}>
              <span className={styles.reelBadge}>9:16</span>
              <span className={styles.playBadge}>
                <AppIcon name="play" />
              </span>
              <div className={styles.reelBars}>
                <span className={styles.barWide} />
                <span className={styles.barShort} />
              </div>
            </div>
            <div className={styles.reelMeta}>
              <span className={styles.metaLineStrong} />
              <span className={styles.metaLineMuted} />
              <div className={styles.schedulePill}>
                <AppIcon name="clock" />
                <span>Queue &amp; schedule</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.panelCard}>
          <div className={styles.panelHeading}>
            <span className={styles.panelIcon}>
              <AppIcon name="messageCircle" />
            </span>
            <span className={styles.panelLabel}>DM Automation</span>
          </div>

          <div className={styles.flowStack}>
            <div className={styles.triggerPill}>
              <AppIcon name="zap" />
              <span>Comment or DM trigger</span>
            </div>

            <div className={styles.dmBubble}>
              <span className={styles.dmText}>Instant automated reply</span>
              <span className={styles.dmCta}>
                <AppIcon name="link" />
                <span>Creator link button</span>
              </span>
            </div>

            <div className={styles.flowFooter}>
              <AppIcon name="send" />
              <span>Automatic delivery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
