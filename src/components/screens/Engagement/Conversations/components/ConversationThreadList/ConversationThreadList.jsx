'use client';

import React from 'react';
import styles from './ConversationThreadList.module.scss';

const FUNNEL_BADGE = {
  converted_follower: { label: 'Converted', tone: 'success' },
  pending_follow: { label: 'Pending', tone: 'warning' },
  awaiting_email: { label: 'Email Step', tone: 'blue' },
  expired: { label: 'Expired', tone: 'muted' },
  interacted: { label: 'Engaged', tone: 'muted' },
};

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ConversationThreadList({
  threads = [],
  selectedId = '',
  search = '',
  onSearchChange,
  onSelectThread,
  loading = false,
}) {
  const filtered = threads.filter((t) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(t.igUsername || '').toLowerCase().includes(q) ||
      String(t.contact?.email || '').toLowerCase().includes(q) ||
      (t.contact?.tags || []).some((tag) => tag.toLowerCase().includes(q))
    );
  });

  return (
    <aside className={styles.sidebarCard} aria-label="DM threads">
      <div className={styles.searchWrap}>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search @handle or tag..."
          className={styles.searchInput}
        />
      </div>

      <div className={styles.listScroll}>
        {loading ? (
          <p className={styles.stateMsg}>Loading conversations...</p>
        ) : filtered.length === 0 ? (
          <p className={styles.stateMsg}>No conversations found yet.</p>
        ) : (
          filtered.map((thread) => {
            const isSelected = thread.conversationId === selectedId;
            const funnel = thread.contact?.followGateStatus;
            const badge = funnel ? FUNNEL_BADGE[funnel] : null;
            return (
              <button
                key={thread.conversationId}
                type="button"
                className={`${styles.threadItem} ${isSelected ? styles.threadSelected : ''}`.trim()}
                onClick={() => onSelectThread(thread)}
              >
                <span className={styles.avatar}>
                  {(thread.igUsername || 'IG').slice(0, 2).toUpperCase()}
                </span>
                <div className={styles.threadBody}>
                  <div className={styles.topRow}>
                    <span className={styles.handle}>@{thread.igUsername || thread.igScopedUserId}</span>
                    <span className={styles.dateText}>{formatTime(thread.updatedAt)}</span>
                  </div>
                  <div className={styles.metaRow}>
                    {badge && (
                      <span className={`${styles.badge} ${styles[`tone_${badge.tone}`]}`}>
                        {badge.label}
                      </span>
                    )}
                    {thread.contact?.email && <span className={styles.emailFlag}>Email Lead</span>}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
