'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './ProjectDetailsSection.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ProjectTitleBlock from './ProjectTitleBlock';
import ReadonlyScheduleDetails from '../ScheduleControls/ReadonlyScheduleDetails';
import ScheduleControls from '../ScheduleControls/ScheduleControls';
import WorkspaceProgressCard from '../WorkspaceProgressCard/WorkspaceProgressCard';

export default function ProjectDetailsSection({
  project,
  projectId,
  clips,
  generation,
  upload,
  planner,
  progressMode,
  showScheduleControls,
  isEditingSchedule,
  onEditingScheduleChange,
  confirmDeleteProject,
  onDeleteProject,
  onSaveDetails,
  onContinueClick,
  onProceedToSchedule,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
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

  const savedSchedule = planner?.savedSchedule;
  const scheduleEntries =
    planner?.savedEntries?.length > 0 ? planner.savedEntries : planner?.calculatedEntries || [];
  const hasScheduleReadonly = showScheduleControls && savedSchedule && !isEditingSchedule;
  const hasScheduleEditor = showScheduleControls && (!savedSchedule || isEditingSchedule);
  const hasProgress = !showScheduleControls && Boolean(progressMode);

  const primaryBtnLabel = upload.isUploading ? 'Preparing Clips...' : 'Configure Schedule';

  return (
    <section id="project-schedule-section" className={styles.detailsCard} aria-label="Project Details">
      <div className={styles.topRow}>
        <div className={styles.titleArea}>
          <ProjectTitleBlock
            project={project}
            clipsCount={clips.length}
            onSaveDetails={onSaveDetails}
          />
        </div>

        <div className={styles.headerActions}>
          {!generation.isGenerating && !hasScheduleReadonly && !hasScheduleEditor && (
            <button
              type="button"
              className={styles.primaryBtn}
              disabled={clips.length === 0 || upload.isUploading}
              onClick={onContinueClick}
            >
              <AppIcon name="calendar" />
              <span>{primaryBtnLabel}</span>
            </button>
          )}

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
      </div>

      {hasProgress && (
        <div className={styles.subContent}>
          <WorkspaceProgressCard
            embedded
            mode={progressMode}
            progressState={generation.progressState}
            elapsedSeconds={generation.elapsedSeconds}
            onCancelGeneration={generation.handleCancelGeneration}
            projectId={projectId}
            uploadPhase={upload.uploadPhase}
            clips={clips}
            clipUploadStates={upload.clipUploadStates}
            uploadError={upload.uploadError}
            isUploading={upload.isUploading}
            onRetryFailed={() => upload.startUploadProcess({ retryOnly: true })}
            onPauseUpload={upload.pauseUpload}
            onResumeUpload={upload.resumeUpload}
            cleanupFailed={upload.cleanupFailed}
            onRetryCleanup={upload.retryCleanup}
            onProceedToSchedule={onProceedToSchedule}
          />
        </div>
      )}

      {hasScheduleReadonly && (
        <div className={styles.subContent}>
          <ReadonlyScheduleDetails
            schedule={savedSchedule}
            entries={scheduleEntries}
            thumbnailPreviewUrl={planner.thumbnailPreviewUrl}
            onEdit={() => onEditingScheduleChange(true)}
            onDelete={planner.handleDeleteSchedule}
            onTogglePause={planner.handleTogglePauseSchedule}
            isManaging={planner.isSaving}
            totalClips={clips.length}
          />
        </div>
      )}

      {hasScheduleEditor && (
        <div className={styles.subContent}>
          <ScheduleControls
            embedded
            planner={planner}
            totalClips={clips.length}
            isEditing={isEditingSchedule}
            onEditingChange={onEditingScheduleChange}
          />
        </div>
      )}
    </section>
  );
}
