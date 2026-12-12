'use client';

import React from 'react';
import styles from './TriggerSettingsFields.module.scss';

export default function TriggerSettingsFields({
  triggerType,
  triggerConfig,
  onTriggerConfigChange,
  mediaList = [],
}) {
  const updateConfig = (patch) => {
    onTriggerConfigChange({ ...triggerConfig, ...patch });
  };

  if (triggerType === 'keyword_dm') {
    return (
      <div className={styles.subPanel}>
        <div className={styles.fieldGroup}>
          <label htmlFor="dm-keywords-input" className={styles.label}>
            Trigger Keywords (comma-separated)
          </label>
          <input
            id="dm-keywords-input"
            type="text"
            className={styles.input}
            placeholder="e.g. price, pricing, link, guide"
            value={triggerConfig.keywordsText || ''}
            onChange={(e) => updateConfig({ keywordsText: e.target.value })}
          />
          <span className={styles.helperText}>
            Triggers when an incoming DM matches any of these keywords.
          </span>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="dm-match-mode" className={styles.label}>
            Match Rule
          </label>
          <select
            id="dm-match-mode"
            className={styles.select}
            value={triggerConfig.matchMode || 'contains'}
            onChange={(e) => updateConfig({ matchMode: e.target.value })}
          >
            <option value="contains">Message contains keyword</option>
            <option value="exact">Message equals keyword exactly</option>
          </select>
        </div>
      </div>
    );
  }

  if (triggerType === 'comment_post') {
    return (
      <div className={styles.subPanel}>
        <div className={styles.twoCol}>
          <div className={styles.fieldGroup}>
            <label htmlFor="post-scope-select" className={styles.label}>
              Target Post Scope
            </label>
            <select
              id="post-scope-select"
              className={styles.select}
              value={triggerConfig.postScope || 'any'}
              onChange={(e) => updateConfig({ postScope: e.target.value })}
            >
              <option value="any">Any Instagram Post or Reel</option>
              <option value="specific">Specific Post or Reel</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="comment-filter-mode" className={styles.label}>
              Comment Condition
            </label>
            <select
              id="comment-filter-mode"
              className={styles.select}
              value={triggerConfig.commentMatchMode || 'any'}
              onChange={(e) => updateConfig({ commentMatchMode: e.target.value })}
            >
              <option value="any">Any comment on the post</option>
              <option value="keywords">Only comments with specific keywords</option>
            </select>
          </div>
        </div>

        {triggerConfig.postScope === 'specific' && (
          <div className={styles.fieldGroup}>
            <label htmlFor="specific-post-input" className={styles.label}>
              Select Post or Enter Post URL / ID
            </label>
            {mediaList.length > 0 && (
              <select
                aria-label="Recent Instagram Posts"
                className={styles.select}
                value={triggerConfig.postReference || ''}
                onChange={(e) => updateConfig({ postReference: e.target.value })}
              >
                <option value="">Choose a recent post...</option>
                {mediaList.map((m) => (
                  <option key={m.id} value={m.permalink || m.id}>
                    {m.caption ? `${m.caption.slice(0, 52)}...` : `${m.mediaType} (${m.id})`}
                  </option>
                ))}
              </select>
            )}
            <input
              id="specific-post-input"
              type="text"
              className={styles.input}
              placeholder="https://www.instagram.com/reel/... or Media ID"
              value={triggerConfig.postReference || ''}
              onChange={(e) => updateConfig({ postReference: e.target.value })}
            />
          </div>
        )}

        {triggerConfig.commentMatchMode === 'keywords' && (
          <div className={styles.fieldGroup}>
            <label htmlFor="comment-keywords-input" className={styles.label}>
              Comment Keywords (comma-separated)
            </label>
            <input
              id="comment-keywords-input"
              type="text"
              className={styles.input}
              placeholder="e.g. send, template, info"
              value={triggerConfig.keywordsText || ''}
              onChange={(e) => updateConfig({ keywordsText: e.target.value })}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.subPanel}>
      <div className={styles.fieldGroup}>
        <label htmlFor="story-match-mode" className={styles.label}>
          Story Reply Condition
        </label>
        <select
          id="story-match-mode"
          className={styles.select}
          value={triggerConfig.storyMatchMode || 'any'}
          onChange={(e) => updateConfig({ storyMatchMode: e.target.value })}
        >
          <option value="any">Any reply to an active Story</option>
          <option value="keywords">Only Story replies containing specific keywords</option>
        </select>
      </div>

      {triggerConfig.storyMatchMode === 'keywords' && (
        <div className={styles.fieldGroup}>
          <label htmlFor="story-keywords-input" className={styles.label}>
            Story Reply Keywords (comma-separated)
          </label>
          <input
            id="story-keywords-input"
            type="text"
            className={styles.input}
            placeholder="e.g. yes, interested, link"
            value={triggerConfig.keywordsText || ''}
            onChange={(e) => updateConfig({ keywordsText: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
