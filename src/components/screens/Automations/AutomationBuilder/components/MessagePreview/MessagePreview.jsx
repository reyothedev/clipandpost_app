'use client';

import React from 'react';
import styles from './MessagePreview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

function getIncomingPreviewText(triggerType, triggerConfig) {
  const firstKeyword = String(triggerConfig?.keywordsText || '')
    .split(',')
    .map((s) => s.trim())
    .find(Boolean);

  if (triggerType === 'comment_post') {
    return firstKeyword
      ? `Commented on your post: "${firstKeyword}"`
      : 'Commented on your Instagram post';
  }
  if (triggerType === 'story_reply') {
    return firstKeyword
      ? `Replied to your Story: "${firstKeyword}"`
      : 'Replied to your Instagram Story';
  }
  return firstKeyword || 'Hey, can you send the link?';
}

export default function MessagePreview({
  accountUsername = '',
  triggerType = 'keyword_dm',
  triggerConfig = {},
  followGate = {},
  replyMessage = '',
  buttonLabel = '',
  buttonUrl = '',
}) {
  const isCommentTrigger = triggerType === 'comment_post';
  const firstCommentReply = Array.isArray(triggerConfig?.commentReplies)
    ? triggerConfig.commentReplies.map((r) => String(r || '').trim()).find(Boolean)
    : '';
  const handle = accountUsername ? `@${accountUsername}` : '@instagram_account';
  const incomingText = getIncomingPreviewText(triggerType, triggerConfig);
  const gateEnabled = Boolean(followGate?.enabled);

  const initialIntro =
    replyMessage.trim() ||
    String(followGate?.initialMessage || '').trim() ||
    'Thanks for showing interest! Your link is just one tap away. 👇';
  const initialBtnLabel =
    buttonLabel.trim() || String(followGate?.initialButtonLabel || '').trim() || 'Get Link';
  const visitProfileLabel =
    String(followGate?.visitProfileLabel || '').trim() || 'Visit Profile';
  const imFollowingLabel =
    String(followGate?.imFollowingLabel || '').trim() || "I'm Following";

  const followPrompt =
    String(followGate?.followRequestMessage || '').trim() ||
    `Please follow ${handle} first, then tap "${imFollowingLabel}" so I can unlock this for you.`;

  const postFollowReply =
    String(followGate?.postFollowMessage || '').trim() ||
    'Thanks for following! Here is your gated content:';

  const gatedContent = String(followGate?.gatedContent || '').trim();
  const gatedBtnLabel = buttonLabel.trim() || String(followGate?.gatedButtonLabel || '').trim() || 'Get Link';
  const gatedBtnUrl = buttonUrl.trim() || String(followGate?.gatedButtonUrl || '').trim();
  const showGatedBtn = Boolean(gatedBtnUrl);
  const captureEmail = Boolean(followGate?.captureEmail);
  const emailPrompt =
    String(followGate?.emailPromptMessage || '').trim() ||
    'Almost there! Reply with your best email address so I can send your exclusive access & link.';
  const sampleCoupon = String(followGate?.couponCodesText || '')
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .find(Boolean);

  const normalReply =
    replyMessage.trim() || 'Thanks for showing interest! Your link is just one tap away. 👇';
  const showNormalCta = Boolean(buttonUrl.trim());

  return (
    <aside className={styles.previewCard} aria-label="Live Message Preview">
      <div className={styles.previewHeader}>
        <div className={styles.titleRow}>
          <AppIcon name="eye" />
          <h2 className={styles.previewTitle}>Live Message Preview</h2>
        </div>
        <span className={styles.previewTag}>Instagram DM</span>
      </div>

      <div className={styles.phoneFrame}>
        <div className={styles.dmTopBar}>
          <span className={styles.avatarBadge}>{handle.slice(1, 3).toUpperCase()}</span>
          <div className={styles.accountText}>
            <span className={styles.accountHandle}>{handle}</span>
            <span className={styles.accountSub}>
              {gateEnabled ? 'Follow-Gated Flow' : 'Automated Reply'}
            </span>
          </div>
        </div>

        <div className={styles.threadArea}>
          <div className={styles.incomingWrap}>
            <span className={styles.bubbleLabel}>Follower trigger</span>
            <div className={styles.incomingBubble}>{incomingText}</div>
          </div>

          {isCommentTrigger && firstCommentReply && (
            <div className={styles.outgoingWrap}>
              <span className={styles.bubbleLabel}>Public comment reply (rotated)</span>
              <div className={styles.incomingBubble}>{firstCommentReply}</div>
            </div>
          )}

          {gateEnabled ? (
            <>
              <div className={styles.outgoingWrap}>
                <span className={styles.bubbleLabel}>First DM · After comment</span>
                <div className={styles.outgoingCard}>
                  <p className={styles.outgoingText}>{initialIntro}</p>
                  <div className={styles.ctaPreviewBtn}>
                    <AppIcon name="link" />
                    <span>{initialBtnLabel}</span>
                  </div>
                </div>
              </div>

              <div className={styles.outgoingWrap}>
                <span className={styles.bubbleLabel}>If not following · Follow request</span>
                <div className={styles.followRequestCard}>
                  <p className={styles.outgoingText}>{followPrompt}</p>
                  <div className={styles.followActionRow}>
                    <div className={styles.ctaPreviewBtn}>
                      <AppIcon name="link" />
                      <span>{visitProfileLabel}</span>
                    </div>
                    <div className={styles.ctaPreviewBtn}>
                      <AppIcon name="userCheck" />
                      <span>{imFollowingLabel}</span>
                    </div>
                  </div>
                </div>
              </div>

              {captureEmail && (
                <div className={styles.outgoingWrap}>
                  <span className={styles.bubbleLabel}>After follow verified · Email capture</span>
                  <div className={styles.outgoingCard}>
                    <p className={styles.outgoingText}>{emailPrompt}</p>
                  </div>
                </div>
              )}

              <div className={styles.outgoingWrap}>
                <span className={styles.bubbleLabel}>
                  {captureEmail ? 'After email reply · Delivery' : 'After following verified · Success'}
                </span>
                <div className={styles.outgoingCard}>
                  <p className={styles.outgoingText}>{postFollowReply}</p>
                  {gatedContent && <p className={styles.gatedNote}>{gatedContent}</p>}
                  {sampleCoupon && (
                    <p className={styles.gatedNote}>Your personal code: {sampleCoupon}</p>
                  )}
                  {showGatedBtn && (
                    <div className={styles.ctaPreviewBtn}>
                      <AppIcon name="link" />
                      <span>{gatedBtnLabel}</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.outgoingWrap}>
              <span className={styles.bubbleLabel}>Your reply</span>
              <div className={styles.outgoingCard}>
                <p className={styles.outgoingText}>{normalReply}</p>
                {showNormalCta && (
                  <div className={styles.ctaPreviewBtn}>
                    <AppIcon name="link" />
                    <span>{buttonLabel.trim() || 'Get Link'}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
