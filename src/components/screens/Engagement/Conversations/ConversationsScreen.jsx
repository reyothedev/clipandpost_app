'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './ConversationsScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ConversationThreadList from './components/ConversationThreadList/ConversationThreadList';
import ConversationThreadView from './components/ConversationThreadView/ConversationThreadView';
import {
  listConversations,
  getConversationMessages,
  sendConversationReply,
} from '@/services/engagement/engagementService';

export default function ConversationsScreen({ initialContactId = '' }) {
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [automationEvents, setAutomationEvents] = useState([]);
  const [contactDetail, setContactDetail] = useState(null);
  const [search, setSearch] = useState('');
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [metaWarning, setMetaWarning] = useState(null);

  const openThread = useCallback(async (thread) => {
    setSelectedThread(thread);
    if (!thread) return;
    setLoadingMessages(true);
    setError(null);
    try {
      const res = await getConversationMessages(thread.conversationId, thread.igScopedUserId);
      setMessages(res.messages);
      setAutomationEvents(res.automationEvents);
      setContactDetail(res.contact);
      if (res.metaWarning) setMetaWarning(res.metaWarning);
    } catch (err) {
      setError(err.message || 'Unable to load conversation messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoadingThreads(true);
    setError(null);
    try {
      const res = await listConversations();
      setThreads(res.threads);
      setMetaWarning(res.metaWarning);
      if (selectedThread) {
        const refreshed =
          res.threads.find((t) => t.conversationId === selectedThread.conversationId) ||
          res.threads[0] ||
          null;
        if (refreshed) await openThread(refreshed);
      } else if (res.threads[0]) {
        await openThread(res.threads[0]);
      }
    } catch (err) {
      setError(err.message || 'Unable to load conversations.');
    } finally {
      setLoadingThreads(false);
    }
  }, [openThread, selectedThread]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await listConversations();
        if (!active) return;
        setThreads(res.threads);
        setMetaWarning(res.metaWarning);

        const initial =
          (initialContactId &&
            res.threads.find((t) => t.igScopedUserId === String(initialContactId))) ||
          res.threads[0] ||
          null;

        if (initial) {
          setSelectedThread(initial);
          setLoadingMessages(true);
          const msgRes = await getConversationMessages(
            initial.conversationId,
            initial.igScopedUserId
          );
          if (!active) return;
          setMessages(msgRes.messages);
          setAutomationEvents(msgRes.automationEvents);
          setContactDetail(msgRes.contact);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load Instagram conversations.');
      } finally {
        if (active) {
          setLoadingThreads(false);
          setLoadingMessages(false);
        }
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [initialContactId]);

  const handleSendReply = async (messageText) => {
    if (!selectedThread) return false;
    setSending(true);
    setError(null);
    try {
      await sendConversationReply({
        igScopedUserId: selectedThread.igScopedUserId,
        igUsername: selectedThread.igUsername,
        messageText,
      });
      await openThread(selectedThread);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to send reply.');
      return false;
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageIntro}>
        <div className={styles.introCopy}>
          <h2 className={styles.pageTitle}>Conversations</h2>
          <p className={styles.pageDescription}>
            Inspect live Instagram DM threads, Follow-to-Continue steps, captured leads, and reply directly.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshBtn}
          onClick={refreshAll}
          disabled={loadingThreads}
        >
          <AppIcon name="refreshCw" spin={loadingThreads} />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <AppIcon name="alertCircle" />
          <span>{error}</span>
        </div>
      )}

      {metaWarning && !error && (
        <div className={styles.warningBanner} role="status">
          <AppIcon name="alertTriangle" />
          <span>{metaWarning}</span>
        </div>
      )}

      <div className={styles.inboxGrid}>
        <ConversationThreadList
          threads={threads}
          selectedId={selectedThread?.conversationId || ''}
          search={search}
          onSearchChange={setSearch}
          onSelectThread={openThread}
          loading={loadingThreads}
        />

        <ConversationThreadView
          thread={selectedThread}
          messages={messages}
          automationEvents={automationEvents}
          contact={contactDetail}
          loading={loadingMessages}
          sending={sending}
          onSendReply={handleSendReply}
        />
      </div>
    </div>
  );
}
