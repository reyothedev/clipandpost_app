'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import styles from './ClipGenerator.module.scss';
import {
  CLIP_PRESETS,
  MIN_CLIP_DURATION_SECONDS,
  calculateSegments
} from '@/services/video/segmentation';
import { generateClipsFromSource, terminateFFmpeg } from '@/services/video/clipProcessor';
import { formatDuration } from '@/services/video/metadata';
import { deleteClipsByProject } from '@/services/storage';

export default function ClipGenerator({
  projectId,
  sourceVideo,
  existingClips = [],
  onClipSaved,
  onGenerationFinished
}) {
  const [selectedMode, setSelectedMode] = useState('60s'); // '30s' | '60s' | '90s' | 'custom'
  const [customValue, setCustomValue] = useState('45');
  const [customUnit, setCustomUnit] = useState('seconds'); // 'seconds' | 'minutes'

  // Safeguard mode when clips already exist: 'append' | 'replace'
  const [existingMode, setExistingMode] = useState('append');
  const [confirmReplace, setConfirmReplace] = useState(false);

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressState, setProgressState] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);
  const [resultNotice, setResultNotice] = useState(null);

  const abortControllerRef = useRef(null);

  // Warn user before closing/refreshing tab while processing
  useEffect(() => {
    if (!isGenerating) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isGenerating]);

  // Elapsed timer while generating
  useEffect(() => {
    if (!isGenerating) return undefined;

    const startedAt = Date.now();
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);

    return () => clearInterval(interval);
  }, [isGenerating]);

  // Abort & clean up worker if component unmounts mid-run
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        terminateFFmpeg();
      }
    };
  }, []);

  const targetSeconds = useMemo(() => {
    if (selectedMode === 'custom') {
      const parsed = parseFloat(customValue);
      if (!Number.isFinite(parsed) || parsed <= 0) return 0;
      return customUnit === 'minutes' ? parsed * 60 : parsed;
    }
    const preset = CLIP_PRESETS.find((p) => p.id === selectedMode);
    return preset ? preset.seconds : 60;
  }, [selectedMode, customValue, customUnit]);

  const isDurationValid =
    Number.isFinite(targetSeconds) && targetSeconds >= MIN_CLIP_DURATION_SECONDS;

  const hasExistingClips = existingClips.length > 0;
  const startingClipNumber =
    hasExistingClips && existingMode === 'append' ? existingClips.length + 1 : 1;

  const segmentationPlan = useMemo(() => {
    if (!sourceVideo?.duration || !isDurationValid) {
      return { segments: [], totalDuration: 0, hasRemainder: false };
    }
    return calculateSegments({
      duration: sourceVideo.duration,
      segmentDurationSeconds: targetSeconds,
      sourceFileName: sourceVideo.name,
      mimeType: sourceVideo.mimeType,
      startingClipNumber
    });
  }, [sourceVideo, isDurationValid, targetSeconds, startingClipNumber]);

  const handleStartGeneration = async () => {
    if (isGenerating || !sourceVideo || segmentationPlan.segments.length === 0) return;

    if (hasExistingClips && existingMode === 'replace' && !confirmReplace) {
      setConfirmReplace(true);
      return;
    }

    setErrorMessage(null);
    setResultNotice(null);
    setElapsedSeconds(0);
    setConfirmReplace(false);
    setIsGenerating(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      if (hasExistingClips && existingMode === 'replace') {
        setProgressState({
          phase: 'preparing',
          statusMessage: 'Clearing previous clips before regeneration...',
          currentClipIndex: 0,
          currentClipNumber: 1,
          totalClips: segmentationPlan.segments.length,
          overallPercent: 1,
          clipPercent: 0,
          completedClips: 0
        });
        await deleteClipsByProject(projectId);
        await onGenerationFinished?.();
      }

      const result = await generateClipsFromSource({
        projectId,
        sourceVideo,
        segments: segmentationPlan.segments,
        signal: controller.signal,
        onProgress: (state) => {
          setProgressState(state);
        },
        onClipComplete: (savedClip) => {
          onClipSaved?.(savedClip);
        }
      });

      await onGenerationFinished?.();

      if (result.cancelled) {
        const savedCount = result.completedClips?.length || 0;
        setResultNotice(
          savedCount > 0
            ? `Generation cancelled. Saved ${savedCount} completed clip${savedCount === 1 ? '' : 's'} to local storage.`
            : 'Clip generation cancelled. Existing project data was preserved.'
        );
      } else if (result.error) {
        const savedCount = result.completedClips?.length || 0;
        setErrorMessage(
          savedCount > 0
            ? `${result.error} (${savedCount} earlier clip${savedCount === 1 ? '' : 's'} were preserved safely.)`
            : result.error
        );
      } else {
        setResultNotice(
          `Successfully generated and saved ${result.completedClips.length} clip${
            result.completedClips.length === 1 ? '' : 's'
          } to local IndexedDB.`
        );
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Unexpected error during clip generation.');
    } finally {
      abortControllerRef.current = null;
      setIsGenerating(false);
      setProgressState(null);
    }
  };

  const handleCancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  if (!sourceVideo) return null;

  const segments = segmentationPlan.segments;
  const sourceDuration = sourceVideo.duration || 0;

  return (
    <section className={styles.generatorCard} aria-label="Clip Generation">
      <div className={styles.cardHeader}>
        <div>
          <span className={styles.sectionBadge}>Local FFmpeg WASM</span>
          <h2 className={styles.sectionTitle}>Clip Generation</h2>
          <p className={styles.sectionSubtitle}>
            Split your source video into sequential clips locally in your browser using stream copying. No files are uploaded.
          </p>
        </div>
      </div>

      {/* Configuration Controls */}
      <div className={styles.configPanel}>
        <div className={styles.configBlock}>
          <label className={styles.configLabel}>Clip Duration Preset</label>
          <div className={styles.presetRow}>
            {CLIP_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isGenerating}
                className={`${styles.presetBtn} ${
                  selectedMode === preset.id ? styles.presetBtnActive : ''
                }`}
                onClick={() => {
                  setSelectedMode(preset.id);
                  setConfirmReplace(false);
                }}
              >
                {preset.description}
              </button>
            ))}

            <button
              type="button"
              disabled={isGenerating}
              className={`${styles.presetBtn} ${
                selectedMode === 'custom' ? styles.presetBtnActive : ''
              }`}
              onClick={() => {
                setSelectedMode('custom');
                setConfirmReplace(false);
              }}
            >
              Custom
            </button>
          </div>
        </div>

        {selectedMode === 'custom' ? (
          <div className={styles.customRow}>
            <div className={styles.customField}>
              <label htmlFor="custom-clip-duration" className={styles.configLabel}>
                Custom Duration
              </label>
              <div className={styles.customInputGroup}>
                <input
                  id="custom-clip-duration"
                  type="number"
                  min={customUnit === 'minutes' ? '0.1' : String(MIN_CLIP_DURATION_SECONDS)}
                  step="any"
                  value={customValue}
                  disabled={isGenerating}
                  onChange={(e) => {
                    setCustomValue(e.target.value);
                    setConfirmReplace(false);
                  }}
                  className={styles.customInput}
                />
                <select
                  value={customUnit}
                  disabled={isGenerating}
                  onChange={(e) => {
                    setCustomUnit(e.target.value);
                    setConfirmReplace(false);
                  }}
                  className={styles.unitSelect}
                  aria-label="Duration unit"
                >
                  <option value="seconds">Seconds</option>
                  <option value="minutes">Minutes</option>
                </select>
              </div>
              {!isDurationValid ? (
                <span className={styles.validationText}>
                  Please enter a duration of at least {MIN_CLIP_DURATION_SECONDS} seconds.
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Existing Clips Safeguard */}
        {hasExistingClips && !isGenerating ? (
          <div className={styles.existingWarning}>
            <div className={styles.existingHeader}>
              <strong>{existingClips.length} existing clip{existingClips.length === 1 ? '' : 's'}</strong>{' '}
              already saved for this project. Choose how to handle new clips:
            </div>
            <div className={styles.existingOptions}>
              <label className={styles.radioOption}>
                <input
                  type="radio"
                  name="existingClipMode"
                  value="append"
                  checked={existingMode === 'append'}
                  onChange={() => {
                    setExistingMode('append');
                    setConfirmReplace(false);
                  }}
                />
                <span>Keep existing &amp; append (starts at Clip {String(existingClips.length + 1).padStart(2, '0')})</span>
              </label>
              <label className={styles.radioOption}>
                <input
                  type="radio"
                  name="existingClipMode"
                  value="replace"
                  checked={existingMode === 'replace'}
                  onChange={() => {
                    setExistingMode('replace');
                    setConfirmReplace(false);
                  }}
                />
                <span>Replace existing clips</span>
              </label>
            </div>
          </div>
        ) : null}
      </div>

      {/* Feedback Alerts */}
      {errorMessage ? (
        <div className={styles.errorBox} role="alert">
          <div>
            <strong>Processing Error:</strong> {errorMessage}
          </div>
          <button type="button" onClick={() => setErrorMessage(null)}>
            ✕
          </button>
        </div>
      ) : null}

      {resultNotice ? (
        <div className={styles.successBox} role="status">
          <span>{resultNotice}</span>
          <button type="button" onClick={() => setResultNotice(null)}>
            ✕
          </button>
        </div>
      ) : null}

      {/* Active Generation Progress View */}
      {isGenerating && progressState ? (
        <div className={styles.progressPanel} role="status" aria-live="polite">
          <div className={styles.progressHeader}>
            <div>
              <h3 className={styles.progressTitle}>Generating Clips</h3>
              <p className={styles.progressMeta}>
                Clip {progressState.currentClipIndex + 1} of {progressState.totalClips} • Elapsed{' '}
                {formatDuration(elapsedSeconds)}
              </p>
            </div>
            <span className={styles.progressPercent}>
              {progressState.overallPercent}%
            </span>
          </div>

          <div className={styles.progressBarTrack}>
            <div
              className={styles.progressBarFill}
              style={{ width: `${progressState.overallPercent}%` }}
            />
          </div>

          <div className={styles.progressFooter}>
            <span className={styles.progressStatus}>
              {progressState.statusMessage}
            </span>
            <button
              type="button"
              className={styles.cancelGenBtn}
              onClick={handleCancelGeneration}
            >
              Cancel Generation
            </button>
          </div>
        </div>
      ) : null}

      {/* Segment Preview Plan */}
      <div className={styles.previewSection}>
        <div className={styles.previewHeader}>
          <div>
            <h3 className={styles.previewTitle}>
              Segmentation Preview ({segments.length}{' '}
              {segments.length === 1 ? 'clip' : 'clips'})
            </h3>
            <p className={styles.previewSubtitle}>
              Source duration: {formatDuration(sourceDuration)}
              {segmentationPlan.hasRemainder
                ? ' • Includes a shorter final clip for remaining footage.'
                : ''}
            </p>
          </div>

          {!isGenerating ? (
            <div className={styles.actionGroup}>
              {confirmReplace ? (
                <div className={styles.confirmRow}>
                  <span className={styles.confirmPrompt}>
                    Overwrite {existingClips.length} existing clip{existingClips.length === 1 ? '' : 's'}?
                  </span>
                  <button
                    type="button"
                    className={styles.confirmDeleteBtn}
                    onClick={handleStartGeneration}
                  >
                    Yes, Replace &amp; Generate
                  </button>
                  <button
                    type="button"
                    className={styles.cancelConfirmBtn}
                    onClick={() => setConfirmReplace(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.generateBtn}
                  onClick={handleStartGeneration}
                  disabled={!isDurationValid || segments.length === 0}
                >
                  Generate {segments.length} {segments.length === 1 ? 'Clip' : 'Clips'}
                </button>
              )}
            </div>
          ) : null}
        </div>

        {segments.length > 0 ? (
          <div className={styles.tableWrapper}>
            <table className={styles.segmentTable}>
              <thead>
                <tr>
                  <th>Clip</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Duration</th>
                  <th>Estimated Output File</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((seg) => (
                  <tr key={seg.index}>
                    <td className={styles.clipCol}>
                      <strong>{seg.clipLabel}</strong>
                    </td>
                    <td className={styles.monoCol}>{seg.startFormatted}</td>
                    <td className={styles.monoCol}>{seg.endFormatted}</td>
                    <td>
                      <span>{seg.durationLabel}</span>
                      {seg.isRemainder ? (
                        <span className={styles.remainderTag}>Remainder</span>
                      ) : null}
                    </td>
                    <td className={styles.fileCol}>{seg.estimatedFileName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.noSegments}>
            Enter a valid clip duration (minimum {MIN_CLIP_DURATION_SECONDS} seconds) to preview segments.
          </div>
        )}

        <p className={styles.engineNote}>
          Note: Stream copying splits at container keyframes (~1–2s precision) for fast, low-memory processing of large files up to 3 hours.
        </p>
      </div>
    </section>
  );
}
