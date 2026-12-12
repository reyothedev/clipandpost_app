'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './ContactsTable.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

const STATUS_META = {
  converted_follower: { label: 'Converted Follower', tone: 'success' },
  pending_follow: { label: 'Pending Follow Gate', tone: 'warning' },
  awaiting_email: { label: 'Awaiting Email', tone: 'blue' },
  expired: { label: 'Expired', tone: 'muted' },
  interacted: { label: 'Interacted', tone: 'muted' },
};

function formatRelative(iso) {
  if (!iso) return 'Just now';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleDateString();
}

export default function ContactsTable({ contacts = [], loading = false, busyId = null, onUpdateTags }) {
  const [draftTags, setDraftTags] = useState({});

  const handleAddTag = (contact) => {
    const raw = String(draftTags[contact.id] || '').trim();
    if (!raw) return;
    const next = Array.from(new Set([...(contact.tags || []), raw]));
    onUpdateTags(contact.id, next);
    setDraftTags((prev) => ({ ...prev, [contact.id]: '' }));
  };

  const handleRemoveTag = (contact, tagToRemove) => {
    const next = (contact.tags || []).filter((t) => t !== tagToRemove);
    onUpdateTags(contact.id, next);
  };

  if (loading) {
    return <div className={styles.loadingCard}>Loading audience contacts...</div>;
  }

  if (contacts.length === 0) {
    return (
      <div className={styles.emptyCard}>
        <AppIcon name="users" />
        <h3 className={styles.emptyTitle}>No contacts match this filter</h3>
        <p className={styles.emptyDesc}>
          Contacts are automatically created when followers comment on posts, trigger DM keywords,
          or enter your Follow-to-Continue funnel.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.tableCard}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Instagram User</th>
              <th>Follow-Gate Funnel</th>
              <th>Email Lead</th>
              <th>Coupon Code</th>
              <th>Tags</th>
              <th>Last Activity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => {
              const badge = STATUS_META[contact.followGateStatus] || STATUS_META.interacted;
              const isBusy = busyId === contact.id;
              return (
                <tr key={contact.id}>
                  <td>
                    <div className={styles.userCell}>
                      <span className={styles.avatar}>
                        {(contact.igUsername || 'IG').slice(0, 2).toUpperCase()}
                      </span>
                      <div className={styles.userMeta}>
                        <span className={styles.username}>
                          {contact.igUsername ? `@${contact.igUsername}` : contact.igScopedUserId}
                        </span>
                        <span className={styles.subInfo}>
                          {contact.lastAutomationName
                            ? `${contact.lastAutomationName} · ${contact.interactionsCount}x`
                            : `${contact.interactionsCount} interaction(s)`}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[`tone_${badge.tone}`]}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className={styles.monoCell}>{contact.email || '—'}</td>
                  <td>
                    {contact.lastCouponCode ? (
                      <span className={styles.codePill}>{contact.lastCouponCode}</span>
                    ) : (
                      <span className={styles.mutedDash}>—</span>
                    )}
                  </td>
                  <td>
                    <div className={styles.tagsCell}>
                      <div className={styles.tagsList}>
                        {(contact.tags || []).map((tag) => (
                          <span key={tag} className={styles.tagChip}>
                            <span>#{tag}</span>
                            <button
                              type="button"
                              disabled={isBusy}
                              aria-label={`Remove tag ${tag}`}
                              onClick={() => handleRemoveTag(contact, tag)}
                            >
                              <AppIcon name="x" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className={styles.addTagRow}>
                        <input
                          type="text"
                          value={draftTags[contact.id] || ''}
                          onChange={(e) =>
                            setDraftTags((prev) => ({ ...prev, [contact.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag(contact);
                            }
                          }}
                          placeholder="Add tag..."
                          className={styles.tagInput}
                          disabled={isBusy}
                        />
                        <button
                          type="button"
                          className={styles.addTagBtn}
                          disabled={isBusy || !String(draftTags[contact.id] || '').trim()}
                          onClick={() => handleAddTag(contact)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className={styles.timeCell}>{formatRelative(contact.lastInteractionAt)}</td>
                  <td>
                    <Link
                      href={`/app/conversations?contact=${encodeURIComponent(contact.igScopedUserId)}`}
                      className={styles.chatLink}
                    >
                      <AppIcon name="messageSquare" />
                      <span>Chat</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
