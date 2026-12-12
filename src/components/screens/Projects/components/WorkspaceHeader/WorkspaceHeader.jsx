'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './WorkspaceHeader.module.scss';
import { formatBytes } from '@/services/storage';
import { formatDuration } from '@/services/video/metadata';

export default function WorkspaceHeader({
  project,
  sourceVideo,
  clipsCount,
  isGenerating,
  isUploading,
  uploadPhase,
  showScheduleControls = false,
  confirmDeleteProject,
  onDeleteProject,
  onSaveDetails,
  onContinueClick
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(project?.name || '');
  const [editDesc, setEditDesc] = useState(project?.description || '');

  const handleSave = async () => {
    const saved = await onSaveDetails(editTitle, editDesc);
    if (saved) setIsEditingTitle(false);
  };

  return (
    <>
      <div className={styles.breadcrumbRow}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/app/dashboard" className={styles.crumbLink}>Dashboard</Link>
          <span className={styles.crumbSeparator}>/</span>
          <Link href="/app/projects" className={styles.crumbLink}>Projects</Link>
          <span className={styles.crumbSeparator}>/</span>
          <span className={styles.crumbActive}>{project?.name}</span>
        </nav>

        <button
          type="button"
          className={`${styles.deleteBtn} ${confirmDeleteProject ? styles.deleteConfirm : ''}`}
          onClick={onDeleteProject}
          title={confirmDeleteProject ? 'Click again to confirm project deletion' : 'Delete this project'}
        >
          {confirmDeleteProject ? 'Confirm Delete?' : 'Delete Project'}
        </button>
      </div>

      <header className={styles.header}>
        <div className={styles.headerMain}>
          {isEditingTitle ? (
            <div className={styles.editForm}>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className={styles.titleInput}
                placeholder="Project name"
                autoFocus
              />
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className={styles.descInput}
                placeholder="Optional project description..."
                rows={2}
              />
              <div className={styles.editActions}>
                <button type="button" className={styles.saveButton} onClick={handleSave}>
                  Save Changes
                </button>
                <button
                  type="button"
                  className={styles.cancelEditButton}
                  onClick={() => {
                    setEditTitle(project?.name || '');
                    setEditDesc(project?.description || '');
                    setIsEditingTitle(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.titleGroup}>
              <div className={styles.titleRow}>
                <h2 className={styles.projectTitle}>{project?.name}</h2>
                <button
                  type="button"
                  className={styles.editIconBtn}
                  onClick={() => {
                    setEditTitle(project?.name || '');
                    setEditDesc(project?.description || '');
                    setIsEditingTitle(true);
                  }}
                  title="Rename Project"
                  aria-label="Rename Project"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>

                {sourceVideo ? (
                  <span className={styles.sourceMetaBadge}>
                    {sourceVideo.name} • {formatDuration(sourceVideo.duration)} •{' '}
                    {formatBytes(sourceVideo.size)}
                  </span>
                ) : null}

                {project?.clipDurationSeconds ? (
                  <span className={styles.durationBadge}>
                    {Math.round(project.clipDurationSeconds / 60)} min clips
                  </span>
                ) : null}
              </div>

              {project?.description ? (
                <p className={styles.projectDesc}>{project.description}</p>
              ) : null}
            </div>
          )}
        </div>

        {!isGenerating ? (
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={clipsCount === 0 || isUploading}
              onClick={onContinueClick}
            >
              {uploadPhase === 'completed'
                ? showScheduleControls
                  ? 'Configure Schedule'
                  : 'Proceed to Scheduling'
                : isUploading
                ? 'Uploading Clips...'
                : 'Continue'}
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className={styles.continueIcon}
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        ) : null}
      </header>
    </>
  );
}
