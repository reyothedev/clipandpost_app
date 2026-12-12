'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './ConversationThreadView.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

function formatTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ConversationThreadView({
  thread = null,
  messages = [],
  automationEvents = [],
  contact = null,
  loading = false,
  sending = false,
  onSendReply,
}) {
  const [replyText, setReplyText] = useState('');

  if (!thread) {
    return (
      <div className={styles.emptyPanel}>
        <AppIcon name="messageCircle" />
        <h3 className={styles.emptyTitle}>Select a conversation</h3>
        <p className={styles.emptyDesc}>
          Choose an Instagram thread on the left to inspect messages, Follow-to-Continue status,
          captured emails, and send a reply.
        </p>
      </div>
    );
  }

  const activeContact = contact || thread.contact;
  const displayTimeline =
    messages.length > 0
      ? messages.map((m) => ({
          id: m.id,
          isSelf: m.isSelf,
          text: m.text,
          buttons: m.buttons || [],
          createdAt: m.createdAt,
        }))
      : automationEvents.map((e) => ({
          id: e.id,
          isSelf: e.direction === 'outbound',
          text: e.text,
          buttons: [],
          createdAt: e.createdAt,
          tag: e.eventType,
        }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || sending) return;
    const ok = await onSendReply(trimmed);
    if (ok) setReplyText('');
  };

  return (
    <section className={styles.viewCard} aria-label="Conversation details">
      <header className={styles.threadHeader}>
        <div className={styles.userBlock}>
          <span className={styles.avatar}>
            {(thread.igUsername || 'IG').slice(0, 2).toUpperCase()}
          </span>
          <div className={styles.userInfo}>
            <div className={styles.nameRow}>
              <h3 className={styles.handle}>@{thread.igUsername || thread.igScopedUserId}</h3>
              {activeContact?.followGateStatus && (
                <span className={styles.statusPill}>{activeContact.followGateStatus.replace(/_/g, ' ')}</span>
              )}
            </div>
            <div className={styles.crmMeta}>
              {activeContact?.email && (
                <span className={styles.metaChip}>Email: {activeContact.email}</span>
              )}
              {activeContact?.lastCouponCode && (
                <span className={styles.metaChip}>Code: {activeContact.lastCouponCode}</span>
              )}
              {(activeContact?.tags || []).map((t) => (
                <span key={t} className={styles.tagPill}>
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <Link href="/contacts" className={styles.contactsLink}>
          <AppIcon name="users" />
          <span>Contacts</span>
        </Link>
      </header>

      <div className={styles.messagesBody}>
        {loading ? (
          <p className={styles.stateMsg}>Loading messages...</p>
        ) : displayTimeline.length === 0 ? (
          <p className={styles.stateMsg}>No messages recorded in this thread yet.</p>
        ) : (
          displayTimeline.map((item) => (
            <div
              key={item.id}
              className={`${styles.msgRow} ${item.isSelf ? styles.msgSelf : styles.msgIncoming}`.trim()}
            >
              <div className={styles.bubble}>
                {item.tag && <span className={styles.eventLabel}>{item.tag.replace(/_/g, ' ')}</span>}
                <p className={styles.msgText}>{item.text}</p>
                {item.buttons.length > 0 && (
                  <div className={styles.btnList}>
                    {item.buttons.map((b, idx) => (
                      <span key={`${item.id}-b-${idx}`} className={styles.btnChip}>
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className={styles.timeText}>{formatTimestamp(item.createdAt)}</span>
            </div>
          ))
        )}
      </div>

      <form className={styles.composerForm} onSubmit={handleSubmit}>
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={`Reply to @${thread.igUsername || 'user'} (within Instagram's 24h reply window)...`}
          className={styles.composerInput}
          disabled={sending}
        />
        <button
          type="submit"
          className={styles.sendBtn}
          disabled={sending || !replyText.trim()}
        >
          <AppIcon name="send" />
          <span>{sending ? 'Sending...' : 'Send'}</span>
        </button>
      </form>
    </section>
  );
}
