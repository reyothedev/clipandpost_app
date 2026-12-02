'use client';

import React, { useState, useEffect } from 'react';
import styles from './PublishingStatus.module.scss';

export default function PublishingStatus({ currentStatus = 'idle', resultData = null }) {
  const [activeState, setActiveState] = useState(currentStatus);

  useEffect(() => {
    setActiveState(currentStatus);
  }, [currentStatus]);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <div className={styles.iconWrapper}>
            <svg
              className={styles.statusHeaderIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <h2 className={styles.title}>Publishing Status &amp; Feedback</h2>
            <p className={styles.subtitle}>
              Monitor progress, container creation, and Instagram Graph API publishing states.
            </p>
          </div>
        </div>

        <div className={styles.stateSelector}>
          <span className={styles.selectorLabel}>State:</span>
          <div className={styles.pillGroup}>
            {['idle', 'processing', 'success', 'failure'].map((st) => (
              <button
                key={st}
                type="button"
                className={`${styles.pill} ${
                  activeState === st ? styles.pillActive : ''
                }`}
                onClick={() => setActiveState(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.content}>
        {activeState === 'idle' && (
          <div className={styles.idleState}>
            <div className={styles.idleIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div>
              <p className={styles.idleHeading}>Ready to Publish</p>
              <p className={styles.idleText}>
                No publishing jobs currently active. Provide a valid video URL above and click &quot;Publish to Instagram&quot; to test the publishing lifecycle.
              </p>
            </div>
          </div>
        )}

        {activeState === 'processing' && (
          <div className={styles.processingState}>
            <div className={styles.stateBanner}>
              <div className={styles.spinner} />
              <div>
                <p className={styles.stateTitle}>Processing Instagram Video Container</p>
                <p className={styles.stateDesc}>
                  Instagram servers are downloading and transcribing video from the provided URL.
                </p>
              </div>
            </div>

            <div className={styles.stepsList}>
              <div className={`${styles.stepItem} ${styles.stepDone}`}>
                <span className={styles.stepMarker}>✓</span>
                <span className={styles.stepText}>Initialize media container (POST /{'{ig_user_id}'}/media)</span>
              </div>
              <div className={`${styles.stepItem} ${styles.stepActive}`}>
                <span className={styles.stepSpinner} />
                <span className={styles.stepText}>Awaiting Meta media transcoding (status: IN_PROGRESS)</span>
              </div>
              <div className={`${styles.stepItem} ${styles.stepPending}`}>
                <span className={styles.stepMarker}>○</span>
                <span className={styles.stepText}>Publish container to profile (POST /{'{ig_user_id}'}/media_publish)</span>
              </div>
            </div>
          </div>
        )}

        {activeState === 'success' && (
          <div className={styles.successState}>
            <div className={styles.stateBanner}>
              <div className={styles.successIcon}>✓</div>
              <div>
                <p className={styles.stateTitle}>Video Successfully Published to Instagram!</p>
                <p className={styles.stateDesc}>
                  The video has been published to your connected Instagram Professional account.
                </p>
              </div>
            </div>

            <div className={styles.metaGrid}>
              <div className={styles.metaCell}>
                <span className={styles.metaKey}>Instagram Media ID</span>
                <span className={styles.metaVal}>{resultData?.mediaId || 'Published'}</span>
              </div>
              <div className={styles.metaCell}>
                <span className={styles.metaKey}>Published At</span>
                <span className={styles.metaVal}>
                  {resultData?.publishedAt
                    ? new Date(resultData.publishedAt).toLocaleTimeString()
                    : new Date().toLocaleTimeString()}
                </span>
              </div>
              <div className={styles.metaCell}>
                <span className={styles.metaKey}>Container ID</span>
                <span className={styles.metaVal}>{resultData?.containerId || 'Ready'}</span>
              </div>
              <div className={styles.metaCell}>
                <span className={styles.metaKey}>Format</span>
                <span className={styles.metaVal}>Instagram Reels (REELS)</span>
              </div>
            </div>

            {resultData?.permalink && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <a
                  href={resultData.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#2563eb',
                    fontWeight: 600,
                    textDecoration: 'underline'
                  }}
                >
                  View Published Reel on Instagram ↗
                </a>
              </div>
            )}
          </div>
        )}

        {activeState === 'failure' && (
          <div className={styles.failureState}>
            <div className={styles.stateBanner}>
              <div className={styles.failureIcon}>✕</div>
              <div>
                <p className={styles.stateTitle}>Publishing Failed</p>
                <p className={styles.stateDesc}>
                  Instagram API returned an error during container upload or verification.
                </p>
              </div>
            </div>

            <div className={styles.errorDetails}>
              <div className={styles.errorCodeRow}>
                <span className={styles.errorCodeLabel}>Status:</span>
                <span className={styles.errorCodeValue}>{resultData?.errorCode || 'ERROR'}</span>
              </div>
              <p className={styles.errorMessage}>
                {resultData?.errorMessage ||
                  'Instagram could not download the video from the provided public URL. Verify that the URL is directly accessible, does not require authentication, and is an MP4/MOV under 90 seconds.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
