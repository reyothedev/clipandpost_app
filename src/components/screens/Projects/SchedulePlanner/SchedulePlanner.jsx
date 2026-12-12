'use client';

import React from 'react';
import Link from 'next/link';
import styles from './SchedulePlanner.module.scss';
import ScheduleHeader from './components/ScheduleHeader/ScheduleHeader';
import ScheduleConfigSection from './components/ScheduleConfigSection/ScheduleConfigSection';
import SharedCaptionSection from './components/SharedCaptionSection/SharedCaptionSection';
import SharedThumbnailSection from './components/SharedThumbnailSection/SharedThumbnailSection';
import ScheduleSummaryCard from './components/ScheduleSummaryCard/ScheduleSummaryCard';
import SchedulePreviewTable from './components/SchedulePreviewTable/SchedulePreviewTable';
import SavedScheduleView from './components/SavedScheduleView/SavedScheduleView';
import { useSchedulePlanner } from './useSchedulePlanner';

export default function SchedulePlanner({ projectId }) {
  const sp = useSchedulePlanner({ projectId });

  if (sp.loading) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingState}>
          <span>Loading project and clips...</span>
        </div>
      </div>
    );
  }

  const projectName = sp.project?.name || 'Project';

  return (
    <div className={styles.pageContainer}>
      <ScheduleHeader
        projectId={projectId}
        projectName={projectName}
        clipCount={sp.uploadedClips.length}
      />

      {sp.error && (
        <div className={styles.errorBanner} role="alert">
          <span>{sp.error}</span>
          <button type="button" onClick={() => sp.setError(null)}>✕</button>
        </div>
      )}

      {sp.uploadedClips.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <h2 className={styles.emptyTitle}>No Uploaded Clips Available</h2>
          <p className={styles.emptyDesc}>
            To plan a publishing schedule, clips must first be generated and uploaded to Media Storage from your workspace.
          </p>
          <Link href={`/projects/${projectId}`} className={styles.returnWorkspaceBtn}>
            Return to Project Workspace
          </Link>
        </div>
      ) : sp.viewMode === 'saved' && sp.savedSchedule ? (
        <SavedScheduleView
          schedule={sp.savedSchedule}
          entries={sp.savedEntries.length > 0 ? sp.savedEntries : sp.calculatedEntries}
          accounts={sp.accounts}
          onEdit={() => sp.setViewMode('planning')}
          onDelete={sp.handleDeleteSchedule}
          projectId={projectId}
          projectName={projectName}
          sharedThumbnailUrl={sp.thumbnailPreviewUrl}
        />
      ) : (
        <div className={styles.planningLayout}>
          <ScheduleConfigSection
            accounts={sp.accounts}
            selectedAccountId={sp.selectedAccountId}
            onSelectAccount={sp.setSelectedAccountId}
            startDate={sp.startDate}
            onStartDateChange={sp.setStartDate}
            startTime={sp.startTime}
            onStartTimeChange={sp.setStartTime}
            intervalValue={sp.intervalValue}
            onIntervalValueChange={sp.setIntervalValue}
            intervalUnit={sp.intervalUnit}
            onIntervalUnitChange={sp.setIntervalUnit}
            selectedPreset={sp.selectedPreset}
            onSelectPreset={sp.handleSelectPreset}
            minStartDate={sp.minStartDate}
            timezone={sp.timezone}
            disabled={sp.isSaving}
          />

          <SharedCaptionSection
            caption={sp.caption}
            onChange={sp.setCaption}
            disabled={sp.isSaving}
          />

          <SharedThumbnailSection
            thumbnailFile={sp.thumbnailFile}
            thumbnailPreviewUrl={sp.thumbnailPreviewUrl}
            thumbnailStorageKey={sp.thumbnailStorageKey}
            thumbnailMetadata={sp.thumbnailMetadata}
            onSelectFile={sp.handleSelectThumbnail}
            onRemove={sp.handleRemoveThumbnail}
            disabled={sp.isSaving}
          />

          <ScheduleSummaryCard summary={sp.summary} />

          <SchedulePreviewTable
            entries={sp.calculatedEntries}
            sharedThumbnailUrl={sp.thumbnailPreviewUrl}
            caption={sp.caption}
            projectName={sp.project?.name || ''}
          />

          <div className={styles.actionBar}>
            <div>
              {sp.isSaving && <span className={styles.statusText}>{sp.saveStatus}</span>}
            </div>

            <div className={styles.buttonsGroup}>
              {sp.savedSchedule && (
                <button
                  type="button"
                  className={styles.cancelBtn}
                  disabled={sp.isSaving}
                  onClick={() => sp.setViewMode('saved')}
                >
                  Cancel Edit
                </button>
              )}

              <button
                type="button"
                className={styles.saveBtn}
                disabled={sp.isSaving}
                onClick={sp.handleSaveSchedule}
              >
                {sp.isSaving
                  ? 'Saving Schedule...'
                  : sp.savedSchedule
                  ? 'Update Schedule'
                  : 'Save Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
