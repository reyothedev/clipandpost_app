'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './PublicBioView.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import PublicBioRenderer from './components/PublicBioRenderer/PublicBioRenderer';
import {
  fetchPublicLinkBioPage,
  trackPublicPageView,
  trackPublicLinkClick,
} from '@/services/linkInBio/linkInBioService';

export default function PublicBioView({ slug }) {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(null);
  const [reason, setReason] = useState(null);
  const viewRecordedRef = useRef(false);

  useEffect(() => {
    let active = true;
    viewRecordedRef.current = false;

    fetchPublicLinkBioPage(slug).then((res) => {
      if (!active) return;
      if (res.found && res.page) {
        setPage(res.page);
        setReason(null);
        if (!viewRecordedRef.current) {
          viewRecordedRef.current = true;
          trackPublicPageView(slug);
        }
      } else {
        setPage(null);
        setReason(res.reason || 'NOT_FOUND');
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className={styles.statusWrap}>
        <div className={styles.skeletonCard}>
          <div className={styles.skeletonAvatar} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonBtn} />
          <div className={styles.skeletonBtn} />
        </div>
      </div>
    );
  }

  if (!page) {
    const isUnpublished = reason === 'UNPUBLISHED';
    return (
      <div className={styles.statusWrap}>
        <div className={styles.statusCard}>
          <span className={styles.statusIcon}>
            <AppIcon name="link" />
          </span>
          <h1 className={styles.statusTitle}>
            {isUnpublished ? 'Page Not Published Yet' : 'Link in Bio Page Not Found'}
          </h1>
          <p className={styles.statusDesc}>
            {isUnpublished
              ? 'This creator is still updating their page. Check back soon.'
              : 'The Link in Bio URL you visited does not exist or may have changed.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.publicShell}>
      <PublicBioRenderer
        displayName={page.displayName}
        username={page.username}
        bio={page.bio}
        verifiedBadge={page.verifiedBadge}
        profileImageUrl={page.profileImageUrl}
        theme={page.theme}
        links={page.links}
        socialLinks={page.socialLinks}
        onLinkClick={(link) => trackPublicLinkClick(page.slug, link.id)}
      />
    </div>
  );
}
