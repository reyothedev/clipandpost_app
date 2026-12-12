'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './ConversationsScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';
import ConversationThreadList from './components/ConversationThreadList/ConversationThreadList';
import ConversationThreadView from './components/ConversationThreadView/ConversationThreadView';
import {
  listConversations,
  getConversationMessages,
  sendConversationReply,
} from '@/services/engagement/engagementService';

export default function ConversationsScreen({ initialContactId = '' }) {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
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

  const openThread = useCallback(async (thread, accountId = selectedAccountId) => {
    setSelectedThread(thread);
    if (!thread) {
      setMessages([]);
      setAutomationEvents([]);
      setContactDetail(null);
      return;
    }
    setLoadingMessages(true);
    setError(null);
    try {
      const res = await getConversationMessages(thread.conversationId, thread.igScopedUserId, accountId);
      setMessages(res.messages);
      setAutomationEvents(res.automationEvents);
      setContactDetail(res.contact);
      if (res.metaWarning) setMetaWarning(res.metaWarning);
    } catch (err) {
      setError(err.message || 'Unable to load conversation messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, [selectedAccountId]);

  const loadAccountInbox = useCallback(async (targetAccountId = selectedAccountId) => {
    setLoadingThreads(true);
    setError(null);
    try {
      const res = await listConversations(targetAccountId);
      if (res.accounts?.length) setAccounts(res.accounts);
      const activeAccId = targetAccountId || res.account?.instagramUserId || res.accounts?.[0]?.instagram_user_id || '';
      if (activeAccId && !targetAccountId) setSelectedAccountId(activeAccId);
      setThreads(res.threads);
      setMetaWarning(res.metaWarning);
      const nextThread = res.threads.find((t) => t.conversationId === selectedThread?.conversationId) || res.threads[0] || null;
      await openThread(nextThread, activeAccId);
    } catch (err) {
      setError(err.message || 'Unable to load conversations.');
    } finally {
      setLoadingThreads(false);
    }
  }, [openThread, selectedAccountId, selectedThread]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await listConversations('');
        if (!active) return;
        const activeAccId = res.account?.instagramUserId || res.accounts?.[0]?.instagram_user_id || '';
        setAccounts(res.accounts || []);
        setSelectedAccountId(activeAccId);
        setThreads(res.threads);
        setMetaWarning(res.metaWarning);
        const initial = (initialContactId && res.threads.find((t) => t.igScopedUserId === String(initialContactId))) || res.threads[0] || null;
        if (initial) {
          setSelectedThread(initial);
          setLoadingMessages(true);
          const msgRes = await getConversationMessages(initial.conversationId, initial.igScopedUserId, activeAccId);
          if (!active) return;
          setMessages(msgRes.messages);
          setAutomationEvents(msgRes.automationEvents);
          setContactDetail(msgRes.contact);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load Instagram conversations.');
      } finally {
        if (active) { setLoadingThreads(false); setLoadingMessages(false); }
      }
    }
    init();
    return () => { active = false; };
  }, [initialContactId]);

  const handleAccountChange = async (nextAccountId) => {
    setSelectedAccountId(nextAccountId);
    setSelectedThread(null);
    await loadAccountInbox(nextAccountId);
  };

  const handleSendReply = async (messageText) => {
    if (!selectedThread) return false;
    setSending(true);
    setError(null);
    try {
      await sendConversationReply({
        instagramAccountId: selectedAccountId,
        igScopedUserId: selectedThread.igScopedUserId,
        igUsername: selectedThread.igUsername,
        messageText,
      });
      await openThread(selectedThread, selectedAccountId);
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

        <div className={styles.headerControls}>
          {accounts.length > 0 && (
            <InstagramAccountSelector
              id="conversations-account-select"
              label=""
              accounts={accounts}
              value={selectedAccountId}
              onChange={handleAccountChange}
              compact
            />
          )}
          <button
            type="button"
            className={styles.refreshBtn}
            onClick={() => loadAccountInbox(selectedAccountId)}
            disabled={loadingThreads}
          >
            <AppIcon name="refreshCw" spin={loadingThreads} />
            <span>Refresh Inbox</span>
          </button>
        </div>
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
