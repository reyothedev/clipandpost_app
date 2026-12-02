'use client';

import React, { useEffect, useState } from 'react';

/**
 * Safely renders a Blob image with automatic Object URL creation and revocation
 * to avoid browser memory leaks across dashboard and project views.
 */
export default function ThumbnailImage({ blob, alt, className }) {
  const [objectUrl, setObjectUrl] = useState(null);

  useEffect(() => {
    if (!(blob instanceof Blob)) return undefined;

    let active = true;
    const url = URL.createObjectURL(blob);

    Promise.resolve().then(() => {
      if (active) {
        setObjectUrl(url);
      }
    });

    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (!(blob instanceof Blob) || !objectUrl) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={objectUrl} alt={alt || 'Video thumbnail'} className={className} />
  );
}
