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
  hasButton = false,
  buttonLabel = '',
  buttonUrl = '',
}) {
  const handle = accountUsername ? `@${accountUsername}` : '@instagram_account';
  const incomingText = getIncomingPreviewText(triggerType, triggerConfig);
  const gateEnabled = Boolean(followGate?.enabled);

  const initialIntro =
    String(followGate?.initialMessage || '').trim() || "Here's the link you requested!";
  const initialBtnLabel =
    String(followGate?.initialButtonLabel || '').trim() || 'Unlock Link';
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
  const gatedBtnLabel = String(followGate?.gatedButtonLabel || '').trim();
  const gatedBtnUrl = String(followGate?.gatedButtonUrl || '').trim();
  const showGatedBtn = Boolean(gatedBtnLabel || gatedBtnUrl);

  const normalReply =
    replyMessage.trim() || 'Your automated DM message preview will appear here...';
  const showNormalCta = hasButton && (buttonLabel.trim() || buttonUrl.trim());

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

              <div className={styles.outgoingWrap}>
                <span className={styles.bubbleLabel}>After following verified · Success</span>
                <div className={styles.outgoingCard}>
                  <p className={styles.outgoingText}>{postFollowReply}</p>
                  {gatedContent && <p className={styles.gatedNote}>{gatedContent}</p>}
                  {showGatedBtn && (
                    <div className={styles.ctaPreviewBtn}>
                      <AppIcon name="link" />
                      <span>{gatedBtnLabel || 'Open Link'}</span>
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
                    <span>{buttonLabel.trim() || 'Open Link'}</span>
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
