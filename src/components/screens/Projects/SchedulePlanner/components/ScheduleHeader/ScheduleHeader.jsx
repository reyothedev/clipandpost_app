'use client';

import React from 'react';
import Link from 'next/link';
import styles from './ScheduleHeader.module.scss';

export default function ScheduleHeader({
  projectId,
  projectName = 'Project',
  clipCount = 0
}) {
  return (
    <div className={styles.headerContainer}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/app/dashboard" className={styles.crumbLink}>Dashboard</Link>
        <span className={styles.crumbSep}>/</span>
        <Link href="/app/projects" className={styles.crumbLink}>Projects</Link>
        <span className={styles.crumbSep}>/</span>
        <Link href={`/app/projects/${projectId}`} className={styles.crumbLink}>
          {projectName}
        </Link>
        <span className={styles.crumbSep}>/</span>
        <span className={styles.crumbActive}>Schedule Planner</span>
      </nav>

      <div className={styles.headerTop}>
        <div className={styles.titleArea}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Schedule Planner</h1>
            <span className={styles.projectBadge}>{projectName}</span>
            <span className={styles.clipsBadge}>{clipCount} {clipCount === 1 ? 'Clip' : 'Clips'} Uploaded</span>
          </div>
          <p className={styles.subtitle}>
            Plan posting times, shared captions, and cover thumbnail for your uploaded clips.
          </p>
        </div>

        <Link href={`/app/projects/${projectId}`} className={styles.backBtn}>
          ← Back to Workspace
        </Link>
      </div>
    </div>
  );
}
