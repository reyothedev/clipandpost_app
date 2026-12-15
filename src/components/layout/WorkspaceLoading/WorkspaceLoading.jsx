import styles from './WorkspaceLoading.module.scss';

export default function WorkspaceLoading({ fullscreen = false }) {
  return (
    <div
      className={fullscreen ? styles.fullscreenContainer : styles.pageContainer}
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <div className={styles.headerBlock}>
        <div className={styles.titleSkeleton} />
        <div className={styles.subtitleSkeleton} />
      </div>

      <div className={styles.cardsGrid}>
        <div className={styles.cardSkeleton} />
        <div className={styles.cardSkeleton} />
        <div className={styles.cardSkeleton} />
      </div>

      <div className={styles.panelSkeleton}>
        <div className={styles.rowSkeleton} />
        <div className={styles.rowSkeleton} />
        <div className={styles.rowSkeleton} />
      </div>
    </div>
  );
}
