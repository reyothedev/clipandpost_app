'use client';

import React, { useRef, useState, useEffect } from 'react';
import styles from './InlineVideo.module.scss';

export default function InlineVideo({ blob, onError, storageKey }) {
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
  
  
  

  const r2Base = (
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    'https://pub-8b315ef3f1df45c59435035c3f2cd82a.r2.dev'
  ).replace(/\/+$/, '');
  const videoSrc = storageKey
    ? `${r2Base}/${String(storageKey).replace(/^\/+/, '')}`
    : blobUrl;

  if (!videoSrc) return <div className={styles.fallback}>Loading...</div>;

  return (
    <div className={styles.inlineVideoBox}>
      <video
        ref={videoRef}
        src={videoSrc}
        className={styles.inlineVideo}
        controls
        autoPlay
        playsInline
        onError={() => onError?.('Browser could not decode clip stream.')}
      />
    </div>
  );
}
