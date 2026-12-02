'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './VideoPreview.module.scss';
import { formatDuration } from '@/services/video/metadata';

export default function VideoPreview({
  sourceVideo, trimStart = 0, trimEnd = null, seekTime = null, onCurrentTimeChange
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(trimStart || 0);
  const [duration, setDuration] = useState(sourceVideo?.duration || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!sourceVideo?.file) return undefined;
    const url = URL.createObjectURL(sourceVideo.file);
    Promise.resolve().then(() => setBlobUrl(url));
    return () => { URL.revokeObjectURL(url); };
  }, [sourceVideo?.file]);

  const effectiveDuration = duration || sourceVideo?.duration || 0;
  const activeTrimStart = typeof trimStart === 'number' && Number.isFinite(trimStart) ? Math.max(0, trimStart) : 0;
  const activeTrimEnd = typeof trimEnd === 'number' && Number.isFinite(trimEnd) && trimEnd > activeTrimStart
    ? Math.min(effectiveDuration, trimEnd) : effectiveDuration;

  useEffect(() => {
    if (typeof seekTime === 'number' && Number.isFinite(seekTime) && videoRef.current) {
      videoRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
      onCurrentTimeChange?.(seekTime);
    }
  }, [seekTime, onCurrentTimeChange]);

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      if (el.currentTime < activeTrimStart || el.currentTime >= activeTrimEnd - 0.1) {
        el.currentTime = activeTrimStart;
        setCurrentTime(activeTrimStart);
        onCurrentTimeChange?.(activeTrimStart);
      }
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    const time = el.currentTime;
    if (time >= activeTrimEnd) {
      el.pause();
      el.currentTime = activeTrimStart;
      setIsPlaying(false);
      setCurrentTime(activeTrimStart);
      onCurrentTimeChange?.(activeTrimStart);
      return;
    }
    setCurrentTime(time);
    onCurrentTimeChange?.(time);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current?.duration && !Number.isNaN(videoRef.current.duration)) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const clamped = Math.max(activeTrimStart, Math.min(activeTrimEnd, parseFloat(e.target.value)));
    setCurrentTime(clamped);
    if (videoRef.current) videoRef.current.currentTime = clamped;
    onCurrentTimeChange?.(clamped);
  };

  if (!sourceVideo || !blobUrl) return null;

  return (
    <div className={styles.previewContainer}>
      <div className={styles.playerCard}>
        <div className={styles.videoWrapper}>
          <video
            ref={videoRef}
            src={blobUrl}
            className={styles.videoElement}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            playsInline
          />
        </div>

        <div className={styles.controlsBar}>
          <div className={styles.scrubberRow}>
            <input
              type="range"
              min={activeTrimStart}
              max={activeTrimEnd || 100}
              step="0.1"
              value={Math.max(activeTrimStart, Math.min(activeTrimEnd, currentTime))}
              onChange={handleSeek}
              className={styles.progressBar}
              aria-label="Video scrubber"
            />
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.leftControls}>
              <button
                type="button"
                className={styles.playButton}
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                )}
              </button>

              <button
                type="button"
                className={styles.iconButton}
                onClick={() => {
                  if (!videoRef.current) return;
                  videoRef.current.muted = !videoRef.current.muted;
                  setIsMuted(videoRef.current.muted);
                }}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="1" y1="1" x2="23" y2="23" /><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
                    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0a7 7 0 0 1-.5 2.6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                )}
              </button>

              <span className={styles.timeDisplay}>
                {formatDuration(currentTime)} / {formatDuration(effectiveDuration)}
              </span>
            </div>

            <div className={styles.rightControls}>
              <div className={styles.speedSelector}>
                {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    className={`${styles.speedButton} ${playbackRate === rate ? styles.speedActive : ''}`}
                    onClick={() => {
                      setPlaybackRate(rate);
                      if (videoRef.current) videoRef.current.playbackRate = rate;
                    }}
                  >{rate}x</button>
                ))}
              </div>

              <button
                type="button"
                className={styles.iconButton}
                onClick={() => {
                  if (!videoRef.current) return;
                  document.fullscreenElement ? document.exitFullscreen() : videoRef.current.requestFullscreen?.();
                }}
                aria-label="Fullscreen"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
