'use client';

import React from 'react';
import styles from './CommentReplySection.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import FieldError from '../FieldError/FieldError';

const MIN_REPLIES = 3;
const MAX_REPLIES = 5;

export default function CommentReplySection({
  replies = [],
  onChange,
  stepNumber = 3,
  fieldError = null,
}) {
  const safeReplies = Array.isArray(replies) ? replies : [];
  const hasReplyError = fieldError?.field === 'commentReplies';
  const canRemove = safeReplies.length > MIN_REPLIES;
  const canAdd = safeReplies.length < MAX_REPLIES;

  const handleEdit = (idx, value) => {
    const next = [...safeReplies];
    next[idx] = value;
    onChange(next);
  };

  const handleAdd = () => {
    if (!canAdd) return;
    onChange([...safeReplies, '']);
  };

  const handleRemove = (idx) => {
    if (!canRemove) return;
    onChange(safeReplies.filter((_, i) => i !== idx));
  };

  return (
    <section className={styles.sectionCard} aria-label="Comment Reply">
      <div className={styles.headerRow}>
        <div className={styles.titleBlock}>
          <div className={styles.titleLine}>
            <span className={styles.iconBox}>
              <AppIcon name="messageCircle" />
            </span>
            <h2 className={styles.sectionTitle}>{stepNumber}. Comment Reply</h2>
            <span className={styles.countBadge}>
              {safeReplies.length} / {MAX_REPLIES} replies
            </span>
          </div>
          <p className={styles.sectionSubtitle}>
            Automatically rotate public replies under comments (minimum 3 mandatory, up to 5) so Instagram replies look natural.
          </p>
        </div>
      </div>

      <div className={styles.replyList}>
        {safeReplies.map((text, idx) => {
          const isRowInvalid = hasReplyError && !String(text || '').trim();
          return (
            <div key={`comment-reply-${idx}`} className={styles.replyRow}>
              <label htmlFor={`comment-reply-input-${idx}`} className={styles.indexTag}>
                #{idx + 1}
              </label>
              <input
                id={`comment-reply-input-${idx}`}
                type="text"
                maxLength={300}
                className={`${styles.input} ${isRowInvalid ? styles.inputError : ''}`.trim()}
                placeholder={`Enter comment reply variation #${idx + 1}`}
                value={text}
                onChange={(e) => handleEdit(idx, e.target.value)}
                aria-invalid={isRowInvalid}
              />
              <button
                type="button"
                className={styles.removeBtn}
                disabled={!canRemove}
                title={canRemove ? 'Remove reply' : 'Minimum 3 comment replies required'}
                aria-label={`Remove reply ${idx + 1}`}
                onClick={() => handleRemove(idx)}
              >
                <AppIcon name="trash" />
              </button>
            </div>
          );
        })}
      </div>

      {hasReplyError && <FieldError message={fieldError.message} />}

      <div className={styles.footerRow}>
        <button
          type="button"
          className={styles.addBtn}
          disabled={!canAdd}
          onClick={handleAdd}
        >
          <AppIcon name="plus" />
          <span>{canAdd ? 'Add Reply' : 'Maximum 5 replies reached'}</span>
        </button>
        <span className={styles.ruleHint}>Minimum 3 required · Up to 5 allowed</span>
      </div>
    </section>
  );
}
