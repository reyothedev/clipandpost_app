'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './SchedulePlaceholder.module.scss';
import { getProject } from '@/services/storage';

export default function SchedulePlaceholder({ projectId }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(Boolean(projectId));

  useEffect(() => {
    if (!projectId) return;
    let isMounted = true;

    async function loadProject() {
      try {
        const data = await getProject(projectId);
        if (isMounted && data) {
          setProject(data);
        }
      } catch (err) {
        console.warn('[SchedulePlaceholder] Failed to load project:', err.message);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      isMounted = false;
    };
  }, [projectId]);

  const projectName = project?.name || 'Project';

  return (
    <div className={styles.container}>
      {/* Breadcrumb Navigation */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/app/dashboard" className={styles.crumbLink}>
          Dashboard
        </Link>
        <span className={styles.crumbSeparator}>/</span>
        <Link href="/app/projects" className={styles.crumbLink}>
          Projects
        </Link>
        <span className={styles.crumbSeparator}>/</span>
        <Link href={`/app/projects/${projectId}`} className={styles.crumbLink}>
          {projectName}
        </Link>
        <span className={styles.crumbSeparator}>/</span>
        <span className={styles.crumbActive}>Schedule Planner</span>
      </nav>

      {/* Placeholder Main Card */}
      <div className={styles.card}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>

        <span className={styles.badge}>Next Stage</span>

        <h1 className={styles.title}>Schedule Planner</h1>

        <p className={styles.subtitle}>
          Configure publishing times, captions, and automated posting schedules for
          your generated video clips. This workflow will be available in the upcoming
          Schedule Planner block.
        </p>

        {!loading && (
          <div className={styles.projectInfo}>
            <span>Project: <strong>{projectName}</strong></span>
          </div>
        )}

        <div className={styles.actions}>
          <Link href={`/app/projects/${projectId}`} className={styles.backBtn}>
            ← Back to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
