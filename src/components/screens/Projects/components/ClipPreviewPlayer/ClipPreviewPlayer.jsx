'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './ClipPreviewPlayer.module.scss';
import { formatDuration } from '@/services/video/metadata';
import { formatBytes } from '@/services/storage';

function ClipPlayerInner({ clip, onClose }) {
  const videoRef = useRef(null);

  const [blobUrl, setBlobUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(clip?.duration || 0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);

  useEffect(() => {
    if (!(clip?.blob instanceof Blob)) return undefined;

    let active = true;
    const url = URL.createObjectURL(clip.blob);

    Promise.resolve().then(() => {
      if (active) {
        setBlobUrl(url);
      }
    });

    const videoEl = videoRef.current;

    return () => {
      active = false;
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
      URL.revokeObjectURL(url);
    };
  }, [clip?.blob]);

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch((err) => {
        setPlaybackError(err?.message || 'Unable to play this clip.');
      });
    } else {
      el.pause();
    }
  };

  const handleSeek = (e) => {
    const next = parseFloat(e.target.value);
    setCurrentTime(next);
    if (videoRef.current) {
      videoRef.current.currentTime = next;
    }
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextVol === 0;
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      setVolume(0.75);
      el.volume = 0.75;
    }
  };

  const effectiveDuration = duration || clip.duration || 0;

  return (
    <div className={styles.playerPanel}>
      <div className={styles.playerHeader}>
        <div className={styles.clipIdentity}>
          <span className={styles.clipBadge}>Clip Preview</span>
          <h4 className={styles.clipTitle}>{clip.name}</h4>
          <span className={styles.clipRange}>
            {formatDuration(clip.startTime)} – {formatDuration(clip.endTime)} •{' '}
            {formatBytes(clip.size)}
          </span>
        </div>

        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close clip preview"
        >
          Close Preview
        </button>
      </div>

      {playbackError ? (
        <div className={styles.errorBox}>{playbackError}</div>
      ) : null}

      <div className={styles.videoFrame}>
        {blobUrl ? (
          <video
            ref={videoRef}
            src={blobUrl}
            className={styles.videoEl}
            onLoadedMetadata={() => {
              if (
                videoRef.current?.duration &&
                Number.isFinite(videoRef.current.duration)
              ) {
                setDuration(videoRef.current.duration);
              }
            }}
            onTimeUpdate={() => {
              if (videoRef.current) {
                setCurrentTime(videoRef.current.currentTime);
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() =>
              setPlaybackError(
                'Browser could not decode this clip stream. The source video codec may not be supported for HTML5 playback.'
              )
            }
            playsInline
          />
        ) : (
          <div className={styles.loadingFrame}>Loading clip stream...</div>
        )}
      </div>

      <div className={styles.controlsBar}>
        <input
          type="range"
          min="0"
          max={effectiveDuration || 1}
          step="0.05"
          value={Math.min(currentTime, effectiveDuration || 1)}
          onChange={handleSeek}
          className={styles.seekSlider}
          aria-label="Seek clip timeline"
        />

        <div className={styles.controlsRow}>
          <div className={styles.leftGroup}>
            <button
              type="button"
              className={styles.playBtn}
              onClick={handleTogglePlay}
              disabled={!blobUrl}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </button>

            <span className={styles.timeReadout}>
              {formatDuration(currentTime)} / {formatDuration(effectiveDuration)}
            </span>
          </div>

          <div className={styles.volumeGroup}>
            <button
              type="button"
              className={styles.muteBtn}
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className={styles.volumeSlider}
              aria-label="Volume"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClipPreviewPlayer({ clip, onClose }) {
  if (!clip) return null;
  return <ClipPlayerInner key={clip.id} clip={clip} onClose={onClose} />;
}
