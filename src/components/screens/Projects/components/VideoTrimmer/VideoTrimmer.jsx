'use client';

import React, { useRef, useState, useCallback } from 'react';
import styles from './VideoTrimmer.module.scss';
import { formatDuration, parseDuration } from '@/services/video/metadata';

export default function VideoTrimmer({
  duration = 0, trimStart = 0, trimEnd = 0, currentTime = 0,
  onChange, onSeek, disabled = false
}) {
  const trackRef = useRef(null);
  const activeHandleRef = useRef(null);
  const [editingStart, setEditingStart] = useState(null);
  const [editingEnd, setEditingEnd] = useState(null);

  const startDisplay = editingStart !== null ? editingStart : formatDuration(trimStart);
  const endDisplay = editingEnd !== null ? editingEnd : formatDuration(trimEnd);

  const getTimeFromPointer = useCallback((clientX) => {
    if (!trackRef.current || duration <= 0) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  }, [duration]);

  const updateStart = useCallback((newStart) => {
    const clamped = Math.max(0, Math.min(trimEnd - 1, newStart));
    onChange?.({ trimStart: clamped, trimEnd });
    onSeek?.(clamped);
  }, [onChange, onSeek, trimEnd]);

  const updateEnd = useCallback((newEnd) => {
    const clamped = Math.min(duration, Math.max(trimStart + 1, newEnd));
    onChange?.({ trimStart, trimEnd: clamped });
    onSeek?.(clamped);
  }, [duration, onChange, onSeek, trimStart]);

  const handlePointerDown = (handleType, e) => {
    if (disabled || duration <= 0) return;
    e.preventDefault();
    activeHandleRef.current = handleType;
    e.target.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!activeHandleRef.current || disabled) return;
    const time = getTimeFromPointer(e.clientX);
    if (activeHandleRef.current === 'start') updateStart(time);
    else if (activeHandleRef.current === 'end') updateEnd(time);
  };

  const handlePointerUp = (e) => {
    if (activeHandleRef.current) {
      try { e.target.releasePointerCapture(e.pointerId); } catch {}
      activeHandleRef.current = null;
    }
  };

  const handleTrackClick = (e) => {
    if (disabled || duration <= 0 || activeHandleRef.current) return;
    const time = getTimeFromPointer(e.clientX);
    if (time < trimStart) updateStart(time);
    else if (time > trimEnd) updateEnd(time);
    else onSeek?.(time);
  };

  const handleStartSubmit = () => {
    const parsed = parseDuration(startDisplay);
    if (parsed !== null) updateStart(parsed);
    setEditingStart(null);
  };

  const handleEndSubmit = () => {
    const parsed = parseDuration(endDisplay);
    if (parsed !== null) updateEnd(parsed);
    setEditingEnd(null);
  };

  const handleKeyDown = (handleType, e) => {
    if (disabled) return;
    const step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleType === 'start' ? updateStart(trimStart - step) : updateEnd(trimEnd - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleType === 'start' ? updateStart(trimStart + step) : updateEnd(trimEnd + step);
    }
  };

  const startPercent = duration > 0 ? (trimStart / duration) * 100 : 0;
  const endPercent = duration > 0 ? (trimEnd / duration) * 100 : 100;
  const selectedDuration = Math.max(0, trimEnd - trimStart);
  const isTrimmed = trimStart > 0 || (duration > 0 && trimEnd < duration - 0.1);

  return (
    <div className={styles.trimContainer}>
      <div className={styles.trimHeader}>
        <div className={styles.titleArea}>
          <h4 className={styles.trimTitle}>Trim Video</h4>
          <span className={styles.optionalBadge}>Optional</span>
        </div>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => { onChange?.({ trimStart: 0, trimEnd: duration }); onSeek?.(0); }}
          disabled={disabled || !isTrimmed}
          title="Reset to full video duration"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
          </svg>
          Reset Trim
        </button>
      </div>

      <div className={styles.timelineTrackWrapper}>
        <div
          ref={trackRef}
          className={styles.timelineTrack}
          onClick={handleTrackClick}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="region"
          aria-label="Video trim timeline"
        >
          <div className={styles.dimmedRegion} style={{ left: 0, width: `${startPercent}%` }} />
          <div className={styles.selectedRange} style={{ left: `${startPercent}%`, width: `${Math.max(0, endPercent - startPercent)}%` }} />
          <div className={styles.dimmedRegion} style={{ left: `${endPercent}%`, right: 0 }} />
          {duration > 0 && currentTime >= trimStart && currentTime <= trimEnd ? (
            <div className={styles.playheadLine} style={{ left: `${(currentTime / duration) * 100}%` }} />
          ) : null}
          <div
            className={styles.trimHandle}
            style={{ left: `calc(${startPercent}% - 7px)` }}
            onPointerDown={(e) => handlePointerDown('start', e)}
            onKeyDown={(e) => handleKeyDown('start', e)}
            tabIndex={disabled ? -1 : 0}
            role="slider"
            aria-label="Trim start point"
            aria-valuemin={0}
            aria-valuemax={Math.max(0, trimEnd - 1)}
            aria-valuenow={trimStart}
          ><div className={styles.handleGrip} /></div>
          <div
            className={styles.trimHandle}
            style={{ left: `calc(${endPercent}% - 7px)` }}
            onPointerDown={(e) => handlePointerDown('end', e)}
            onKeyDown={(e) => handleKeyDown('end', e)}
            tabIndex={disabled ? -1 : 0}
            role="slider"
            aria-label="Trim end point"
            aria-valuemin={trimStart + 1}
            aria-valuemax={duration}
            aria-valuenow={trimEnd}
          ><div className={styles.handleGrip} /></div>
        </div>
      </div>

      <div className={styles.timestampsGrid}>
        <div className={styles.timestampBox}>
          <label className={styles.timestampLabel}>Trim Start</label>
          <input
            type="text"
            className={styles.timestampInput}
            value={startDisplay}
            disabled={disabled}
            onChange={(e) => setEditingStart(e.target.value)}
            onBlur={handleStartSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleStartSubmit()}
          />
        </div>
        <div className={styles.durationBox}>
          <span className={styles.durationLabel}>Selected Duration</span>
          <span className={styles.durationValue}>{formatDuration(selectedDuration)}</span>
          <span className={styles.durationSub}>of {formatDuration(duration)} total</span>
        </div>
        <div className={styles.timestampBox} style={{ alignItems: 'flex-end' }}>
          <label className={styles.timestampLabel}>Trim End</label>
          <input
            type="text"
            className={styles.timestampInput}
            value={endDisplay}
            disabled={disabled}
            onChange={(e) => setEditingEnd(e.target.value)}
            onBlur={handleEndSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleEndSubmit()}
          />
        </div>
      </div>
    </div>
  );
}
