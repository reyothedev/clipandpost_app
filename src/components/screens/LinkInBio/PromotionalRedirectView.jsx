'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './PromotionalRedirectView.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import {
  fetchPublicRedirectMeta,
  trackPromotionalRedirectVisit,
  continuePromotionalRedirect,
} from '@/services/linkInBio/linkInBioService';

function createVisitSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vs_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getUnavailableCopy(reason) {
  switch (reason) {
    case 'DISABLED':
      return {
        title: 'This Link Is Currently Disabled',
        message: 'The creator has paused or hidden this link. Check back on their page for active links.',
      };
    case 'UNPUBLISHED':
      return {
        title: 'Creator Page Unavailable',
        message: 'This Link in Bio page is currently unpublished and its links are not active.',
      };
    case 'INVALID_URL':
      return {
        title: 'Destination Unavailable',
        message: 'This link destination is invalid or cannot be opened safely.',
      };
    default:
      return {
        title: 'Link Not Found',
        message: 'This link may have been removed or changed by the creator.',
      };
  }
}

export default function PromotionalRedirectView({ token, initialResult = null }) {
  const needsClientRetry = !initialResult || initialResult.reason === 'NETWORK_ERROR';
  const [loading, setLoading] = useState(Boolean(needsClientRetry));
  const [linkData, setLinkData] = useState(initialResult?.found ? initialResult.link : null);
  const [unavailableReason, setUnavailableReason] = useState(
    initialResult && !initialResult.found && !needsClientRetry
      ? initialResult.reason || 'NOT_FOUND'
      : null
  );
  const [redirecting, setRedirecting] = useState(false);
  const [actionError, setActionError] = useState('');

  const visitTrackedRef = useRef(false);
  const visitSessionRef = useRef('');

  useEffect(() => {
    if (!visitSessionRef.current) {
      visitSessionRef.current = createVisitSessionId();
    }

    let active = true;

    if (needsClientRetry) {
      fetchPublicRedirectMeta(token).then((res) => {
        if (!active) return;
        if (res.found && res.link) {
          setLinkData(res.link);
          setUnavailableReason(null);
          if (!visitTrackedRef.current) {
            visitTrackedRef.current = true;
            trackPromotionalRedirectVisit(token, visitSessionRef.current);
          }
        } else {
          setLinkData(null);
          setUnavailableReason(res.reason || 'NOT_FOUND');
        }
        setLoading(false);
      });
    } else if (initialResult?.found && !visitTrackedRef.current) {
      visitTrackedRef.current = true;
      trackPromotionalRedirectVisit(token, visitSessionRef.current);
    }

    return () => {
      active = false;
    };
  }, [token, needsClientRetry, initialResult?.found]);

  const handleContinue = async () => {
    if (redirecting || !linkData) return;
    setRedirecting(true);
    setActionError('');

    try {
      const destinationUrl = await continuePromotionalRedirect(token, visitSessionRef.current);
      const parsed = new URL(destinationUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Destination URL uses an unsupported protocol.');
      }
      window.location.assign(parsed.toString());
    } catch (err) {
      if (err?.reason === 'DISABLED' || err?.reason === 'UNPUBLISHED' || err?.reason === 'NOT_FOUND') {
        setLinkData(null);
        setUnavailableReason(err.reason);
      } else {
        setActionError(err?.message || 'Unable to open this destination right now. Please try again.');
      }
      setRedirecting(false);
    }
  };

  const isAutomation = linkData?.kind === 'automation';
  const creator = linkData?.creator;
  const creatorHandle = String(creator?.username || '').replace(/^@+/, '').trim();
  const creatorInitials = (creator?.displayName || creatorHandle || 'CP')
    .replace(/^@/, '')
    .slice(0, 2)
    .toUpperCase();

  const headlineText = isAutomation
    ? 'Your requested resource is ready!'
    : 'Discover something amazing!';
  const supportingText = isAutomation
    ? 'This link was shared with you through an Instagram automation.'
    : "You're visiting a link shared by this creator.";
  const ctaLabel = isAutomation ? 'Access Your Link →' : 'Continue to destination →';
  const footerLabel = isAutomation
    ? 'Powered by ClipAndPost'
    : 'Create your own page with ClipAndPost';

  const creatorInner = (
    <>
      {creator?.profileImageUrl ? (
        <Image
          src={creator.profileImageUrl}
          alt={creator.displayName || creatorHandle || 'Creator'}
          width={26}
          height={26}
          unoptimized
          className={styles.creatorAvatar}
        />
      ) : (
        <span className={styles.creatorFallback}>{creatorInitials}</span>
      )}
      <span className={styles.creatorName}>
        {creator?.displayName || `@${creatorHandle || creator?.slug}`}
      </span>
      {creator?.verifiedBadge && (
        <span className={styles.verifiedBadge} title="Verified creator" aria-label="Verified">
          <AppIcon name="check" strokeWidth={2.5} />
        </span>
      )}
    </>
  );

  return (
    <div className={styles.pageShell}>
      <div className={styles.centerColumn}>
        <div className={styles.brandHeader}>
          <a
            href="https://clipandpost.online"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.brandLink}
            aria-label="ClipAndPost"
          >
            <Image
              src="/logo/logo.jpg"
              alt="ClipAndPost Logo"
              width={36}
              height={36}
              className={styles.brandLogo}
              priority
            />
            <span className={styles.brandName}>ClipAndPost</span>
          </a>
        </div>

        {loading ? (
          <section className={styles.card} aria-label="Loading link">
            <div className={styles.skeletonPill} />
            <div className={styles.skeletonTitle} />
            <div className={styles.skeletonSubtitle} />
            <div className={styles.skeletonBox} />
            <div className={styles.skeletonBtn} />
          </section>
        ) : !linkData ? (
          <section className={styles.card} aria-label="Link unavailable">
            <div className={styles.unavailableIcon}>
              <AppIcon name="unlink" />
            </div>
            <h1 className={styles.headline}>{getUnavailableCopy(unavailableReason).title}</h1>
            <p className={styles.supportingText}>{getUnavailableCopy(unavailableReason).message}</p>
            <a
              href="https://clipandpost.online"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryAction}
            >
              <span>Visit ClipAndPost</span>
              <AppIcon name="externalLink" />
            </a>
          </section>
        ) : (
          <section className={styles.card} aria-label="External link preview">
            {isAutomation && (
              <span className={styles.promoBadge}>ClipAndPost promotional page</span>
            )}

            {creator && (
              <div className={styles.creatorRow}>
                {creator.slug ? (
                  <a
                    href={`/bio/${encodeURIComponent(creator.slug)}`}
                    className={styles.creatorChip}
                  >
                    {creatorInner}
                  </a>
                ) : (
                  <div className={styles.creatorChipStatic}>{creatorInner}</div>
                )}
              </div>
            )}

            <div className={styles.copyBlock}>
              <h1 className={styles.headline}>{headlineText}</h1>
              <p className={styles.supportingText}>{supportingText}</p>
            </div>

            <div className={styles.destinationCard}>
              {linkData.thumbnailUrl ? (
                <Image
                  src={linkData.thumbnailUrl}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className={styles.linkThumb}
                />
              ) : (
                <span className={styles.linkIconWell} aria-hidden="true">
                  <AppIcon name={linkData.iconName || 'link'} />
                </span>
              )}

              <div className={styles.linkMeta}>
                <h2 className={styles.linkTitle}>{linkData.title}</h2>
                {linkData.description ? (
                  <p className={styles.linkDescription}>{linkData.description}</p>
                ) : null}
              </div>
            </div>

            {actionError && (
              <div className={styles.errorAlert} role="alert">
                <AppIcon name="alertCircle" />
                <span>{actionError}</span>
              </div>
            )}

            <button
              type="button"
              className={styles.continueBtn}
              onClick={handleContinue}
              disabled={redirecting}
            >
              <span>{redirecting ? 'Opening destination...' : ctaLabel}</span>
            </button>

            {creator?.slug && (
              <a
                href={`/bio/${encodeURIComponent(creator.slug)}`}
                className={styles.backToCreatorLink}
              >
                <AppIcon name="arrowLeft" />
                <span>Back to creator page</span>
              </a>
            )}
          </section>
        )}

        <footer className={styles.promoFooter}>
          <a
            href="https://clipandpost.online"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.promoFooterLink}
          >
            {footerLabel}
          </a>
        </footer>
      </div>
    </div>
  );
}
