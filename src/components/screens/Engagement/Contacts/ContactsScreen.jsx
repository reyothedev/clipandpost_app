'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './ContactsScreen.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ContactsStats from './components/ContactsStats/ContactsStats';
import ContactsTable from './components/ContactsTable/ContactsTable';
import {
  listContacts,
  updateContactTags,
  downloadContactsCsv,
} from '@/services/engagement/engagementService';

const FUNNEL_FILTERS = [
  { id: 'all', label: 'All Contacts' },
  { id: 'converted_follower', label: 'Converted Followers' },
  { id: 'pending_follow', label: 'Pending Follow Verification' },
  { id: 'awaiting_email', label: 'Awaiting Email' },
  { id: 'with_email', label: 'Emails Captured' },
  { id: 'expired', label: 'Expired' },
];

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    convertedFollowers: 0,
    pendingFollow: 0,
    emailsCaptured: 0,
  });
  const [availableTags, setAvailableTags] = useState([]);
  const [funnel, setFunnel] = useState('all');
  const [selectedTag, setSelectedTag] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const loadData = useCallback(async (nextFunnel, nextTag, nextSearch) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listContacts({
        funnel: nextFunnel,
        tag: nextTag,
        search: nextSearch,
      });
      setContacts(res.contacts);
      setStats(res.stats);
      setAvailableTags(res.availableTags);
    } catch (err) {
      setError(err.message || 'Unable to load contacts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await listContacts({ funnel, tag: selectedTag, search });
        if (!active) return;
        setContacts(res.contacts);
        setStats(res.stats);
        setAvailableTags(res.availableTags);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load contacts.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [funnel, selectedTag, search]);

  const handleUpdateTags = async (contactId, nextTags) => {
    setBusyId(contactId);
    setError(null);
    try {
      const updated = await updateContactTags(contactId, nextTags);
      setContacts((prev) => prev.map((c) => (c.id === contactId ? updated : c)));
      setAvailableTags((prev) => {
        const set = new Set([...prev, ...(updated.tags || [])]);
        return Array.from(set).sort();
      });
    } catch (err) {
      setError(err.message || 'Failed to update contact tags.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      await downloadContactsCsv({ funnel, tag: selectedTag, search });
    } catch (err) {
      setError(err.message || 'Failed to export CSV.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageIntro}>
        <div className={styles.introCopy}>
          <h2 className={styles.pageTitle}>Contacts</h2>
          <p className={styles.pageDescription}>
            Track engaged Instagram users, Follow-to-Continue conversions, captured email leads, and auto-tags.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => loadData(funnel, selectedTag, search)}
            disabled={loading}
          >
            <AppIcon name="refreshCw" spin={loading} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={handleExport}
            disabled={exporting || contacts.length === 0}
          >
            <AppIcon name="externalLink" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <AppIcon name="alertCircle" />
          <span>{error}</span>
        </div>
      )}

      <ContactsStats stats={stats} />

      <div className={styles.toolbarCard}>
        <div className={styles.funnelTabs} role="tablist" aria-label="Follow-Gate Funnel Filter">
          {FUNNEL_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={funnel === item.id}
              className={`${styles.funnelTab} ${funnel === item.id ? styles.funnelTabActive : ''}`.trim()}
              onClick={() => setFunnel(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.filterRow}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search @username, email, tag, or coupon..."
            className={styles.searchInput}
          />
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label="Filter by tag"
            className={styles.tagSelect}
          >
            <option value="">All Tags</option>
            {availableTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ContactsTable
        contacts={contacts}
        loading={loading}
        busyId={busyId}
        onUpdateTags={handleUpdateTags}
      />
    </div>
  );
}
