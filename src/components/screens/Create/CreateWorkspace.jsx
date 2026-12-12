'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './CreateWorkspace.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';
import CreateOptionCard from './components/CreateOptionCard/CreateOptionCard';
import { getConnectedAccount } from '@/services/instagram/instagramService';

export default function CreateWorkspace() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  useEffect(() => {
    let active = true;
    getConnectedAccount().then((res) => {
      if (!active) return;
      const list = res?.accounts || [];
      setAccounts(list);
      if (list[0]) {
        setSelectedAccountId(list[0].instagram_user_id || list[0].id || '');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedAccount = accounts.find(
    (a) => (a.instagram_user_id || a.id) === selectedAccountId
  );
  const accountParam = selectedAccountId ? `?account=${encodeURIComponent(selectedAccountId)}` : '';

  return (
    <div className={styles.pageContainer}>
      <section className={styles.heroHeader}>
        <div className={styles.heroCopy}>
          <h2 className={styles.heading}>What would you like to create?</h2>
          <p className={styles.description}>
            Create content, plan your publishing, and automate audience engagement from one place.
          </p>
        </div>

        {accounts.length > 0 && (
          <div className={styles.accountBox}>
            {accounts.length > 1 ? (
              <InstagramAccountSelector
                id="create-workspace-account"
                label="Active Account"
                accounts={accounts}
                value={selectedAccountId}
                onChange={setSelectedAccountId}
                compact
              />
            ) : (
              <div className={styles.singleAccountChip}>
                <AppIcon name="instagram" />
                <span>@{selectedAccount?.username || accounts[0].username}</span>
              </div>
            )}
          </div>
        )}
      </section>

      <section className={styles.optionsGrid} aria-label="Creation workflows">
        <CreateOptionCard
          iconName="film"
          tone="blue"
          tag="Content & Reels"
          title="Instagram Post"
          description="Create an Instagram Reel or post from a new or existing video."
          highlights={[
            'Select your target Instagram account',
            'Upload a video or continue an existing project',
            'Clip into Reels, add caption, and publish now or schedule',
          ]}
          quickLinks={[
            { label: 'New Video Project', href: `/projects/new${accountParam}` },
            { label: 'Use Existing Video', href: '/projects' },
          ]}
          primaryLabel="Create Instagram Post"
          primaryHref={`/projects/new${accountParam}`}
          secondaryLabel="Browse existing projects"
          secondaryHref="/projects"
        />

        <CreateOptionCard
          iconName="zap"
          tone="navy"
          tag="Engagement"
          title="DM Automation"
          description="Set up automatic Instagram DM replies when followers engage."
          highlights={[
            'Trigger on Post Comments, DM Keywords, or Story Replies',
            'Configure automated messages, link buttons & Follow to Continue',
            'Save as draft or activate immediately',
          ]}
          quickLinks={[
            { label: 'Comment', href: '/automations/new?trigger=comment_post' },
            { label: 'Keyword', href: '/automations/new?trigger=keyword_dm' },
            { label: 'Story Reply', href: '/automations/new?trigger=story_reply' },
          ]}
          primaryLabel="Create DM Automation"
          primaryHref="/automations/new"
          secondaryLabel="Manage existing automations"
          secondaryHref="/automations"
        />

        <CreateOptionCard
          iconName="link"
          tone="green"
          tag="Creator Links"
          title="Link in Bio"
          description="Create or manage a Link in Bio page for your Instagram profile."
          highlights={[
            'Add links, labels, and customize page details',
            'Preview your mobile layout before publishing',
            'Publish and share across your bio and DM replies',
          ]}
          primaryLabel="Open Link in Bio"
          primaryHref={`/link-in-bio${accountParam}`}
          secondaryLabel="Manage connected accounts"
          secondaryHref="/settings"
        />
      </section>

      <div className={styles.quickFooter}>
        <Link href="/schedule" className={styles.footerLink}>
          <AppIcon name="calendar" />
          <span>View Publishing Schedule</span>
        </Link>
        <Link href="/conversations" className={styles.footerLink}>
          <AppIcon name="messageSquare" />
          <span>Open Conversations Inbox</span>
        </Link>
      </div>
    </div>
  );
}
