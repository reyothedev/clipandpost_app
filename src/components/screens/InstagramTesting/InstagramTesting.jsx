'use client';

import React, { useState } from 'react';
import styles from './InstagramTesting.module.scss';
import AccountConnection from './components/AccountConnection/AccountConnection';
import VideoPublishing from './components/VideoPublishing/VideoPublishing';
import PublishingStatus from './components/PublishingStatus/PublishingStatus';
import { API_BASE_URL } from '@/constants/api';

export default function InstagramTesting() {
  const [publishingState, setPublishingState] = useState('idle');
  const [publishResult, setPublishResult] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublishTrigger = async ({ videoUrl, caption }) => {
    try {
      setIsPublishing(true);
      setPublishingState('processing');
      setPublishResult(null);

      const storedSession =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('ig_session')
          : null;

      const res = await fetch(`${API_BASE_URL}/api/instagram/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          videoUrl,
          caption,
          session_id: storedSession
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to publish video to Instagram.');
      }

      setPublishingState('success');
      setPublishResult({
        mediaId: data.mediaId,
        containerId: data.containerId,
        permalink: data.permalink,
        publishedAt: data.publishedAt || new Date().toISOString()
      });
    } catch (err) {
      setPublishingState('failure');
      setPublishResult({
        errorMessage: err.message || 'An error occurred during video publishing.',
        errorCode: 'PUBLISH_FAILED'
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div className={styles.headlineGroup}>
            <span className={styles.overline}>ClipAndPost • Testing Console</span>
            <h1 className={styles.mainTitle}>Instagram Connection &amp; Video Publishing</h1>
            <p className={styles.leadText}>
              Testing suite to validate Instagram account connectivity, video URL parameters, and publishing feedback states.
            </p>
          </div>

          <div className={styles.tagGroup}>
            <span className={styles.tag}>Meta Graph API v21.0</span>
            <span className={styles.tag}>Instagram Reels</span>
            <span className={styles.tag}>Live Publishing Active</span>
          </div>
        </header>

        <div className={styles.contentGrid}>
          {/* Section 1: Account Connection */}
          <AccountConnection />

          {/* Section 2: Video Publishing Input */}
          <VideoPublishing
            onPublishTrigger={handlePublishTrigger}
            isPublishing={isPublishing}
          />

          {/* Section 3: Publishing Status Area */}
          <PublishingStatus
            currentStatus={publishingState}
            resultData={publishResult}
          />
        </div>
      </div>
    </div>
  );
}
