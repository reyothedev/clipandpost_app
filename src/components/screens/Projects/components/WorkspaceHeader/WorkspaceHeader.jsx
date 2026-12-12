'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import styles from './WorkspaceHeader.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function WorkspaceHeader({
  project,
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSave = async () => {
    const saved = await onSaveDetails(editTitle, editDesc);
    if (saved) setIsEditingTitle(false);
  };

  const primaryLabel =
    uploadPhase === 'completed'
      ? showScheduleControls
        ? 'Edit Schedule'
        : 'Configure Schedule'
      : isUploading
      ? 'Preparing Clips...'
      : 'Configure Schedule';

  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/dashboard" className={styles.crumbLink}>Dashboard</Link>
        <span className={styles.crumbSeparator}>/</span>
        <Link href="/projects" className={styles.crumbLink}>Projects</Link>
        <span className={styles.crumbSeparator}>/</span>
        <span className={styles.crumbActive}>{project?.name}</span>
      </nav>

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
                  <AppIcon name="pencil" />
                </button>
                <span className={styles.clipsBadge}>
                  {clipsCount} {clipsCount === 1 ? 'clip' : 'clips'}
                </span>
              </div>

              {project?.description ? (
                <p className={styles.projectDesc}>{project.description}</p>
              ) : null}
            </div>
          )}
        </div>

        <div className={styles.headerActions}>
          {!isGenerating ? (
            <button
              type="button"
              className={styles.continueBtn}
              disabled={clipsCount === 0 || isUploading}
              onClick={onContinueClick}
            >
              <AppIcon name="calendar" />
              <span>{primaryLabel}</span>
            </button>
          ) : null}

          <div className={styles.moreWrap} ref={menuRef}>
            <button
              type="button"
              className={styles.moreBtn}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Project options"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <AppIcon name="moreHorizontal" />
            </button>

            {menuOpen && (
              <div className={styles.moreMenu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={`${styles.deleteMenuItem} ${confirmDeleteProject ? styles.deleteConfirm : ''}`}
                  onClick={onDeleteProject}
                >
                  <AppIcon name="trash" />
                  <span>{confirmDeleteProject ? 'Confirm Delete?' : 'Delete Project'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
