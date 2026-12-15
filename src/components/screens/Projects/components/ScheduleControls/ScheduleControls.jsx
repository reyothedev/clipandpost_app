'use client';

import React, { useState } from 'react';
import styles from './ScheduleControls.module.scss';
import ReadonlyScheduleDetails from './ReadonlyScheduleDetails';
import ScheduleSkeleton from './ScheduleSkeleton';
import ScheduleConfigSection from '@/components/screens/Projects/SchedulePlanner/components/ScheduleConfigSection/ScheduleConfigSection';
import SharedCaptionSection from '@/components/screens/Projects/SchedulePlanner/components/SharedCaptionSection/SharedCaptionSection';
import SharedThumbnailSection from '@/components/screens/Projects/SchedulePlanner/components/SharedThumbnailSection/SharedThumbnailSection';
import ScheduleSummaryCard from '@/components/screens/Projects/SchedulePlanner/components/ScheduleSummaryCard/ScheduleSummaryCard';

export default function ScheduleControls({
  planner,
  totalClips = 0,
  isEditing: controlledEditing,
  onEditingChange,
  embedded = false,
}) {
  const [localEditing, setLocalEditing] = useState(false);
  const isEditing = controlledEditing !== undefined ? controlledEditing : localEditing;
  const setIsEditing = onEditingChange || setLocalEditing;

  if (!planner) return null;

  if (planner.loading) {
    return <ScheduleSkeleton />;
  }

  const isSaved = Boolean(planner.savedSchedule);

  if (isSaved && !isEditing) {
    return (
      <section
        id={embedded ? undefined : 'project-schedule-section'}
        className={embedded ? styles.containerEmbedded : styles.container}
        aria-label="Configured Publishing Schedule"
      >
        <ReadonlyScheduleDetails
          schedule={planner.savedSchedule}
          entries={planner.savedEntries.length > 0 ? planner.savedEntries : planner.calculatedEntries}
          thumbnailPreviewUrl={planner.thumbnailPreviewUrl}
          onEdit={() => setIsEditing(true)}
          onDelete={planner.handleDeleteSchedule}
          onTogglePause={planner.handleTogglePauseSchedule}
          isManaging={planner.isSaving}
          totalClips={totalClips}
        />
      </section>
    );
  }

  const handleSave = async () => {
    const success = await planner.handleSaveSchedule();
    if (success) setIsEditing(false);
  };

  return (
    <section
      id={embedded ? undefined : 'project-schedule-section'}
      className={embedded ? styles.containerEmbedded : styles.container}
      aria-label="Publishing Schedule Controls"
    >
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>
              {isSaved ? 'Edit Publishing Schedule' : 'Configure Publishing Schedule'}
            </h3>
            <span className={styles.badge}>
              {isSaved ? 'Editing Plan' : 'Schedule Configuration'}
            </span>
          </div>
          <p className={styles.subtitle}>
            Adjust your publishing timeline, shared caption, and cover thumbnail. The schedule will
            automatically update all {totalClips} clips below.
          </p>
        </div>
      </div>

      {planner.error ? (
        <div className={styles.errorBanner} role="alert">
          <span>{planner.error}</span>
          <button type="button" onClick={() => planner.setError(null)}>✕</button>
        </div>
      ) : null}

      <ScheduleConfigSection
        accounts={planner.accounts}
        selectedAccountId={planner.selectedAccountId}
        onSelectAccount={planner.setSelectedAccountId}
        startDate={planner.startDate}
        onStartDateChange={planner.setStartDate}
        startTime={planner.startTime}
        onStartTimeChange={planner.setStartTime}
        intervalValue={planner.intervalValue}
        onIntervalValueChange={planner.setIntervalValue}
        intervalUnit={planner.intervalUnit}
        onIntervalUnitChange={planner.setIntervalUnit}
        selectedPreset={planner.selectedPreset}
        onSelectPreset={planner.handleSelectPreset}
        minStartDate={planner.minStartDate}
        timezone={planner.timezone}
        disabled={planner.isSaving}
      />

      <SharedCaptionSection
        caption={planner.caption}
        onChange={planner.setCaption}
        disabled={planner.isSaving}
      />

      <SharedThumbnailSection
        thumbnailFile={planner.thumbnailFile}
        thumbnailPreviewUrl={planner.thumbnailPreviewUrl}
        thumbnailStorageKey={planner.thumbnailStorageKey}
        thumbnailMetadata={planner.thumbnailMetadata}
        onSelectFile={planner.handleSelectThumbnail}
        onRemove={planner.handleRemoveThumbnail}
        disabled={planner.isSaving}
      />

      <ScheduleSummaryCard summary={planner.summary} />

      <div className={styles.actionBar}>
        <div>
          {planner.isSaving ? (
            <span className={styles.statusText}>{planner.saveStatus}</span>
          ) : null}
        </div>

        <div className={styles.buttonsGroup}>
          {isSaved ? (
            <button
              type="button"
              className={styles.deleteBtn}
              disabled={planner.isSaving}
              onClick={() => setIsEditing(false)}
            >
              Cancel Edit
            </button>
          ) : null}

          <button
            type="button"
            className={styles.saveBtn}
            disabled={planner.isSaving}
            onClick={handleSave}
          >
            {planner.isSaving
              ? 'Saving Schedule...'
              : isSaved
              ? 'Update Schedule'
              : 'Save Schedule'}
          </button>
        </div>
      </div>
    </section>
  );
}
