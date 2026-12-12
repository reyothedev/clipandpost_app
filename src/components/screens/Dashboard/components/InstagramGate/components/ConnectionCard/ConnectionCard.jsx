import React from 'react';
import Image from 'next/image';
import styles from './ConnectionCard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import PreviousAccountsList from '@/components/screens/Dashboard/components/InstagramGate/components/PreviousAccountsList/PreviousAccountsList';

export default function ConnectionCard({
  userEmail = '',
  isConfigured = true,
  isConnecting = false,
  isSigningOut = false,
  error = null,
  previousAccounts = [],
  onConnect,
  onSignOut,
}) {
  const hasPreviousAccounts = Array.isArray(previousAccounts) && previousAccounts.length > 0;

  return (
    <section className={styles.card} aria-labelledby="connect-card-heading">
      <div className={styles.brandRow}>
        <Image
          src="/logo/logo.jpg"
          alt="ClipAndPost Logo"
          width={32}
          height={32}
          className={styles.logoImage}
          unoptimized
          priority
        />
        <span className={styles.brandName}>ClipAndPost</span>
      </div>

      <div className={styles.cardHeader}>
        <div className={styles.instagramBadge} aria-hidden="true">
          <AppIcon name="instagram" />
        </div>

        <h2 id="connect-card-heading" className={styles.heading}>
          Connect your Instagram
        </h2>
        <p className={styles.supportingText}>
          Connect your professional Instagram account to unlock your ClipAndPost workspace.
        </p>
      </div>

      {hasPreviousAccounts ? (
        <PreviousAccountsList
          accounts={previousAccounts}
          isConfigured={isConfigured}
          isConnecting={isConnecting}
          onConnect={onConnect}
        />
      ) : (
        <ol className={styles.stepList} aria-label="Onboarding steps">
          {ONBOARDING_STEPS.map((item) => {
            const isCurrent = item.status === 'current';
            return (
              <li
                key={item.step}
                className={`${styles.stepItem} ${isCurrent ? styles.stepCurrent : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className={styles.stepNumber}>{item.step}</span>
                <span className={styles.stepLabel}>{item.label}</span>
                {isCurrent && <span className={styles.stepTag}>Current step</span>}
              </li>
            );
          })}
        </ol>
      )}

      {error && (
        <div className={styles.errorBox} role="alert">
          <AppIcon name="alertCircle" />
          <span>{error}</span>
        </div>
      )}

      {!isConfigured && (
        <div className={styles.noticeBox} role="status">
          <AppIcon name="alertTriangle" />
          <span>Instagram connection is temporarily unavailable. Please try again later.</span>
        </div>
      )}

      <div className={styles.actionGroup}>
        {!hasPreviousAccounts ? (
          <button
            type="button"
            className={styles.connectBtn}
            onClick={onConnect}
            disabled={isConnecting || !isConfigured}
          >
            <AppIcon name={isConnecting ? 'loader' : 'instagram'} spin={isConnecting} />
            <span>{isConnecting ? 'Redirecting to Instagram...' : 'Connect Instagram'}</span>
          </button>
        ) : (
          <button
            type="button"
            className={styles.secondaryConnectBtn}
            onClick={onConnect}
            disabled={isConnecting || !isConfigured}
          >
            <AppIcon name={isConnecting ? 'loader' : 'instagram'} spin={isConnecting} />
            <span>
              {isConnecting ? 'Redirecting to Instagram...' : 'Connect another Instagram account'}
            </span>
          </button>
        )}

        <div className={styles.securityNote}>
          <AppIcon name="shieldCheck" />
          <span>
            Secure connection through Instagram. Your password is never shared with ClipAndPost.
          </span>
        </div>
      </div>

      <div className={styles.accountFooter}>
        <div className={styles.accountIdentity}>
          {userEmail ? (
            <span className={styles.userEmail}>Signed in as {userEmail}</span>
          ) : (
            <span className={styles.userEmail}>Signed in</span>
          )}
        </div>

        <button
          type="button"
          className={styles.signOutBtn}
          onClick={onSignOut}
          disabled={isSigningOut || isConnecting}
        >
          {isSigningOut ? 'Signing out...' : 'Sign out'}
        </button>
      </div>
    </section>
  );
}
