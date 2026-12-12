'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './ProjectWorkspace.module.scss';
import ProjectDetailsSection from '../components/ProjectDetailsSection/ProjectDetailsSection';
import GeneratedClipsLibrary from '../components/GeneratedClipsLibrary/GeneratedClipsLibrary';
import WorkspaceSkeleton from '../components/WorkspaceSkeleton/WorkspaceSkeleton';
import UploadConfirmModal from '../components/UploadConfirmModal/UploadConfirmModal';
import { useWorkspaceData, useBeforeUnloadWarning } from './useWorkspaceData';
import { useProjectUpload } from './useProjectUpload';
import { useClipGeneration } from './useClipGeneration';
import { useSchedulePlanner } from '../SchedulePlanner/useSchedulePlanner';

export default function ProjectWorkspace({ projectId, initialStage = 'clips' }) {
  const router = useRouter();
  const [showScheduleControls, setShowScheduleControls] = useState(initialStage === 'schedule');
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [showContinueWarning, setShowContinueWarning] = useState(false);
  const syncClipsListRef = useRef(null);

  const data = useWorkspaceData({ projectId, router });

  const refreshClips = useCallback(
    () => data.refreshClips((next) => syncClipsListRef.current?.(next)),
    [data.refreshClips] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const generation = useClipGeneration({
    onClipSaved: data.handleClipSaved,
    refreshClips
  });

  const upload = useProjectUpload({
    projectId,
    clips: data.clips,
    isGenerating: generation.isGenerating
  });

  const planner = useSchedulePlanner({ projectId, clips: data.clips });

  useEffect(() => {
    syncClipsListRef.current = upload.syncClipsList;
  }, [upload.syncClipsList]);

  useBeforeUnloadWarning(generation.isGenerating || upload.isUploading);

  useEffect(() => {
    let active = true;
    data.loadWorkspace({
      isActive: () => active,
      onClipsLoaded: (existing) => upload.syncInitialUploadStatus(existing, () => active),
      onAutostart: (proj, video) => generation.startClipGeneration(proj, video)
    });
    return () => { active = false; };
  }, [projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const isScheduleVisible = showScheduleControls || Boolean(planner.savedSchedule);

  const openScheduleEditor = () => {
    setShowScheduleControls(true);
    setIsEditingSchedule(true);
    window.requestAnimationFrame(() => {
      document.getElementById('project-schedule-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  if (data.loading) {
    return <WorkspaceSkeleton />;
  }

  if (data.error && !data.project) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorCard}>
          <span className={styles.errorIcon}>✕</span>
          <h2 className={styles.errorTitle}>Project Not Found</h2>
          <p className={styles.errorDesc}>{data.error}</p>
          <Link href="/projects" className={styles.backButton}>← Back to Projects</Link>
        </div>
      </div>
    );
  }

  const progressMode =
    generation.isGenerating && generation.progressState
      ? 'generating'
      : upload.uploadPhase !== 'idle'
      ? 'upload'
      : null;

  return (
    <div className={styles.workspaceWrapper}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/dashboard" className={styles.crumbLink}>Dashboard</Link>
          <span className={styles.crumbSeparator}>/</span>
          <Link href="/projects" className={styles.crumbLink}>Projects</Link>
          <span className={styles.crumbSeparator}>/</span>
          <span className={styles.crumbActive}>{data.project?.name}</span>
        </nav>

        {data.error && (
          <div className={styles.pageAlert} role="alert">
            <span>{data.error}</span>
            <button type="button" onClick={() => data.setError(null)}>✕</button>
          </div>
        )}
        {generation.processError && (
          <div className={styles.pageAlert} role="alert">
            <span><strong>Unable to process video:</strong> {generation.processError}</span>
            <button type="button" onClick={() => generation.setProcessError(null)}>✕</button>
          </div>
        )}
        {generation.processNotice && (
          <div className={styles.noticeBanner} role="status">
            <span>{generation.processNotice}</span>
            <button type="button" onClick={() => generation.setProcessNotice(null)}>✕</button>
          </div>
        )}

        <ProjectDetailsSection
          project={data.project}
          projectId={projectId}
          clips={data.clips}
          generation={generation}
          upload={upload}
          planner={planner}
          progressMode={progressMode}
          showScheduleControls={isScheduleVisible}
          isEditingSchedule={isEditingSchedule}
          onEditingScheduleChange={setIsEditingSchedule}
          confirmDeleteProject={data.confirmDeleteProject}
          onDeleteProject={() => data.handleDeleteProject(generation.abortGeneration)}
          onSaveDetails={data.handleSaveDetails}
          onContinueClick={() => {
            if (upload.uploadPhase === 'completed') {
              setShowScheduleControls(true);
            } else {
              setShowContinueWarning(true);
            }
          }}
          onProceedToSchedule={() => setShowScheduleControls(true)}
        />

        {!generation.isGenerating && data.sourceVideo && data.clips.length === 0 && (
          <div className={styles.retryCard}>
            <div>
              <h3 className={styles.retryTitle}>No Clips Generated Yet</h3>
              <p className={styles.retryText}>
                Generate clips from <strong>{data.sourceVideo.name}</strong> ({Math.round((data.project?.clipDurationSeconds || 60) / 60)} min each).
              </p>
            </div>
            <button type="button" className={styles.retryBtn} onClick={() => generation.startClipGeneration(data.project, data.sourceVideo)}>
              Generate Clips
            </button>
          </div>
        )}

        <GeneratedClipsLibrary
          clips={data.clips}
          isGenerating={generation.isGenerating}
          onClipsChanged={refreshClips}
          uploadPhase={upload.uploadPhase}
          clipUploadStates={upload.clipUploadStates}
          isUploading={upload.isUploading}
          scheduleEntries={isScheduleVisible ? (planner.savedEntries?.length > 0 ? planner.savedEntries : planner.calculatedEntries) : []}
          onPublishNow={planner.handlePublishNow}
          onRetryEntry={planner.handleRetryEntry}
          onCancelEntry={planner.handleCancelEntry}
          onUnpublishEntry={planner.handleUnpublishEntry}
          onEditSchedule={isScheduleVisible ? openScheduleEditor : undefined}
        />

        <UploadConfirmModal
          isOpen={showContinueWarning}
          isConfirming={upload.isConfirmingUpload}
          isUploading={upload.isUploading}
          onClose={() => setShowContinueWarning(false)}
          onConfirm={() => upload.confirmAndStartUpload(() => setShowContinueWarning(false))}
        />
      </div>
    </div>
  );
}
