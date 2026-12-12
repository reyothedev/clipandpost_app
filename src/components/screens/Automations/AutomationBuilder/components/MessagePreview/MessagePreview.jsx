'use client';

import React from 'react';
import styles from './MessagePreview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

function getContactTriggerText(triggerType, triggerConfig, handle) {
  const firstKeyword = String(triggerConfig?.keywordsText || '')
    .split(',')
    .map((s) => s.trim())
    .find(Boolean);

  if (triggerType === 'comment_post') {
    return firstKeyword
      ? `Commented "${firstKeyword}" on ${handle}'s post`
      : `Commented on ${handle}'s post`;
  }
  if (triggerType === 'story_reply') {
    return firstKeyword
      ? `Replied to ${handle}'s story: "${firstKeyword}"`
      : `Replied to ${handle}'s story`;
  }
  return firstKeyword || 'Hey, can you send the link?';
}

function ContactBubble({ label, text, action = false }) {
  return (
    <div className={styles.contactWrap}>
      <span className={styles.bubbleLabel}>{label}</span>
      <div className={action ? styles.contactActionBubble : styles.contactBubble}>{text}</div>
    </div>
  );
}

function CreatorCard({ label, text, followRequest = false, children }) {
  return (
    <div className={styles.receivedWrap}>
      <span className={styles.bubbleLabel}>{label}</span>
      <div className={followRequest ? styles.followRequestCard : styles.receivedCard}>
        <p className={styles.receivedText}>{text}</p>
        {children}
      </div>
    </div>
  );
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
  const handle = accountUsername ? `@${accountUsername}` : '@instagram_account';
  const contactText = getContactTriggerText(triggerType, triggerConfig, handle);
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
        <span className={styles.previewTag}>Contact&apos;s View</span>
      </div>

      <div className={styles.phoneFrame}>
        <div className={styles.dmTopBar}>
          <span className={styles.avatarBadge}>{handle.slice(1, 3).toUpperCase()}</span>
          <div className={styles.accountText}>
            <span className={styles.accountHandle}>{handle}</span>
            <span className={styles.accountSub}>
              {gateEnabled ? 'Instagram · Follow-Gated Flow' : 'Instagram · Automated DM'}
            </span>
          </div>
        </div>

        <div className={styles.threadArea}>
          <ContactBubble label="You (Contact)" text={contactText} />

          {gateEnabled ? (
            <>
              <CreatorCard label={`${handle} · First DM`} text={initialIntro}>
                <div className={styles.ctaPreviewBtn}>
                  <AppIcon name="link" />
                  <span>{initialBtnLabel}</span>
                </div>
              </CreatorCard>

              <ContactBubble label="You tapped" text={initialBtnLabel} action />

              <CreatorCard label={`${handle} · If not following`} text={followPrompt} followRequest>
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
              </CreatorCard>

              <ContactBubble label="You tapped" text={imFollowingLabel} action />

              {captureEmail && (
                <>
                  <CreatorCard label={`${handle} · Email capture`} text={emailPrompt} />
                  <ContactBubble label="You replied" text="alex@example.com" />
                </>
              )}

              <CreatorCard
                label={`${handle} · ${captureEmail ? 'After email reply' : 'After follow verified'}`}
                text={postFollowReply}
              >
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
              </CreatorCard>
            </>
          ) : (
            <CreatorCard label={handle} text={normalReply}>
              {showNormalCta && (
                <div className={styles.ctaPreviewBtn}>
                  <AppIcon name="link" />
                  <span>{buttonLabel.trim() || 'Get Link'}</span>
                </div>
              )}
            </CreatorCard>
          )}
        </div>
      </div>
    </aside>
  );
}
