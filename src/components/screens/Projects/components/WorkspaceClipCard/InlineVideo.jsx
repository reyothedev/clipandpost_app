'use client';

import React, { useRef, useState, useEffect } from 'react';
import styles from './InlineVideo.module.scss';

export default function InlineVideo({ blob, onError }) {
  const videoRef = useRef(null);
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!(blob instanceof Blob)) return undefined;
    let active = true;
    const url = URL.createObjectURL(blob);
    Promise.resolve().then(() => {
      if (active) setBlobUrl(url);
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
  }, [blob]);

  if (!blobUrl) return <div className={styles.fallback}>Loading...</div>;

  return (
    <div className={styles.inlineVideoBox}>
      <video
        ref={videoRef}
        src={blobUrl}
        className={styles.inlineVideo}
        controls
        autoPlay
        playsInline
        onError={() => onError?.('Browser could not decode clip stream.')}
      />
    </div>
  );
}
