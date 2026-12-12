'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './ProjectWorkspace.module.scss';
import WorkspaceHeader from '../components/WorkspaceHeader/WorkspaceHeader';
import WorkspaceProgressCard from '../components/WorkspaceProgressCard/WorkspaceProgressCard';
import ScheduleControls from '../components/ScheduleControls/ScheduleControls';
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
          <Link href="/app/projects" className={styles.backButton}>← Back to Projects</Link>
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
        <WorkspaceHeader
          project={data.project}
          sourceVideo={data.sourceVideo}
          clipsCount={data.clips.length}
          isGenerating={generation.isGenerating}
          isUploading={upload.isUploading}
          uploadPhase={upload.uploadPhase}
          showScheduleControls={isScheduleVisible}
          confirmDeleteProject={data.confirmDeleteProject}
          onDeleteProject={() => data.handleDeleteProject(generation.abortGeneration)}
          onSaveDetails={data.handleSaveDetails}
          onContinueClick={() => {
            if (upload.uploadPhase === 'completed') setShowScheduleControls(true);
            else setShowContinueWarning(true);
          }}
        />

        {data.error ? (
          <div className={styles.pageAlert} role="alert">
            <span>{data.error}</span>
            <button type="button" onClick={() => data.setError(null)}>✕</button>
          </div>
        ) : null}

        {generation.processError ? (
          <div className={styles.pageAlert} role="alert">
            <span><strong>Processing Error:</strong> {generation.processError}</span>
            <button type="button" onClick={() => generation.setProcessError(null)}>✕</button>
          </div>
        ) : null}

        {generation.processNotice ? (
          <div className={styles.noticeBanner} role="status">
            <span>{generation.processNotice}</span>
            <button type="button" onClick={() => generation.setProcessNotice(null)}>✕</button>
          </div>
        ) : null}

        {!isScheduleVisible ? (
          <WorkspaceProgressCard
            mode={progressMode}
            progressState={generation.progressState}
            elapsedSeconds={generation.elapsedSeconds}
            onCancelGeneration={generation.handleCancelGeneration}
            projectId={projectId}
            uploadPhase={upload.uploadPhase}
            clips={data.clips}
            clipUploadStates={upload.clipUploadStates}
            uploadError={upload.uploadError}
            isUploading={upload.isUploading}
            onRetryFailed={() => upload.startUploadProcess({ retryOnly: true })}
            onPauseUpload={upload.pauseUpload}
            onResumeUpload={upload.resumeUpload}
            cleanupFailed={upload.cleanupFailed}
            onRetryCleanup={upload.retryCleanup}
            onProceedToSchedule={() => setShowScheduleControls(true)}
          />
        ) : (
          <ScheduleControls
            planner={planner}
            totalClips={data.clips.length}
          />
        )}

        {!generation.isGenerating && data.sourceVideo && data.clips.length === 0 ? (
          <div className={styles.retryCard}>
            <div>
              <h3 className={styles.retryTitle}>No Clips Generated Yet</h3>
              <p className={styles.retryText}>
                Source video <strong>{data.sourceVideo.name}</strong> is saved locally. Start clip
                generation using {Math.round((data.project?.clipDurationSeconds || 60) / 60)} minute segments.
              </p>
            </div>
            <button
              type="button"
              className={styles.retryBtn}
              onClick={() => generation.startClipGeneration(data.project, data.sourceVideo)}
            >
              Generate Clips
            </button>
          </div>
        ) : null}

        <GeneratedClipsLibrary
          clips={data.clips}
          isGenerating={generation.isGenerating}
          onClipsChanged={refreshClips}
          uploadPhase={upload.uploadPhase}
          clipUploadStates={upload.clipUploadStates}
          isUploading={upload.isUploading}
          scheduleEntries={
            isScheduleVisible
              ? planner.savedEntries?.length > 0
                ? planner.savedEntries
                : planner.calculatedEntries
              : []
          }
          sharedCaption={planner.caption}
          onPublishNow={planner.handlePublishNow}
          onRetryEntry={planner.handleRetryEntry}
          onCancelEntry={planner.handleCancelEntry}
          onUnpublishEntry={planner.handleUnpublishEntry}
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
