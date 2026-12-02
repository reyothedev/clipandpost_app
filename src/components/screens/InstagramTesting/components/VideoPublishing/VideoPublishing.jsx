'use client';

import React, { useState } from 'react';
import styles from './VideoPublishing.module.scss';

export default function VideoPublishing({ onPublishTrigger, isPublishing = false }) {
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');

  const MAX_CAPTION_LENGTH = 2200;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onPublishTrigger && !isPublishing) {
      onPublishTrigger({ videoUrl, caption });
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <div className={styles.iconWrapper}>
            <svg
              className={styles.videoIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </div>
          <div>
            <h2 className={styles.title}>Video Publishing Configuration</h2>
            <p className={styles.subtitle}>
              Configure video source URL and caption parameters for Instagram Reels publication.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.fieldGroup}>
          <label htmlFor="videoUrl" className={styles.label}>
            Public Video URL <span className={styles.required}>*</span>
          </label>
          <div className={styles.inputWrapper}>
            <input
              id="videoUrl"
              type="url"
              className={styles.input}
              placeholder="https://storage.example.com/videos/sample-reel.mp4"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              disabled={isPublishing}
              required
            />
          </div>
          <p className={styles.fieldHelper}>
            Direct HTTP/HTTPS link to a publicly accessible MP4 or MOV video. Instagram servers will fetch the file from this URL.
          </p>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            <label htmlFor="caption" className={styles.label}>
              Instagram Caption
            </label>
            <span className={styles.charCounter}>
              {caption.length} / {MAX_CAPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="caption"
            className={styles.textarea}
            rows={4}
            placeholder="Write a caption, hashtags, and mentions (e.g., #ClipAndPost #Reels)..."
            value={caption}
            maxLength={MAX_CAPTION_LENGTH}
            onChange={(e) => setCaption(e.target.value)}
            disabled={isPublishing}
          />
          <p className={styles.fieldHelper}>
            Supports standard Instagram caption text, emojis, user mentions (@username), and hashtags (#hashtag).
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.publishButton}
            disabled={isPublishing || !videoUrl.trim()}
          >
            {isPublishing ? (
              <>
                <span className={styles.spinnerIcon} />
                Publishing to Instagram...
              </>
            ) : (
              <>
                <svg
                  className={styles.publishIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Publish to Instagram
              </>
            )}
          </button>
          <span className={styles.actionsNote}>
            {isPublishing
              ? 'Creating container & awaiting Meta video transcoding...'
              : 'Triggers media container creation & async publishing pipeline'}
          </span>
        </div>
      </form>
    </section>
  );
}
