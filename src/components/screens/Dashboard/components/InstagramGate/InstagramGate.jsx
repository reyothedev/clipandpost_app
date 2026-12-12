'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import styles from './InstagramGate.module.scss';
import FONTS from '@/styles/fonts';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { initiateInstagramConnect } from '@/services/instagram/instagramService';
import { getSupabaseBrowserClient, clearAuthCookies } from '@/lib/supabaseClient';

export default function InstagramGate({
  userEmail = '',
  isConfigured = true,
  initialError = null,
}) {
  const router = useRouter();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('instagram_connected') || params.has('instagram_error') || params.has('session_id')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    const result = await initiateInstagramConnect();
    if (result.success && result.authUrl) {
      window.location.href = result.authUrl;
    } else {
      setError(result.error || 'Failed to start Instagram OAuth connection.');
      setIsConnecting(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await clearAuthCookies();
    router.replace('/login');
    router.refresh();
  };

  return (
    <div className={`${styles.gateRoot} ${FONTS.inter}`}>
      <div className={styles.gateCard}>
        <div className={styles.topRow}>
          <div className={styles.brandGroup}>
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

          <button
            type="button"
            className={styles.signOutBtn}
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>

        <div className={styles.heroIcon}>
          <AppIcon name="instagram" />
        </div>

        <div className={styles.copyBlock}>
          <h1 className={styles.heading}>Connect Instagram to continue</h1>
          <p className={styles.description}>
            Connecting an Instagram Professional (Creator or Business) account is required to use
            ClipAndPost for creating, scheduling, and publishing video clips.
          </p>
        </div>

        {error && (
          <div className={styles.errorBox} role="alert">
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
        )}

        {!isConfigured && (
          <div className={styles.noticeBox} role="status">
            <AppIcon name="alertTriangle" />
            <span>
              Meta OAuth credentials are not configured in the backend environment.
            </span>
          </div>
        )}

        <button
          type="button"
          className={styles.connectBtn}
          onClick={handleConnect}
          disabled={isConnecting || !isConfigured}
        >
          <AppIcon name={isConnecting ? 'loader' : 'instagram'} spin={isConnecting} />
          <span>{isConnecting ? 'Redirecting to Instagram...' : 'Connect Instagram'}</span>
        </button>

        <div className={styles.footerMeta}>
          <span className={styles.securityNote}>
            <AppIcon name="shieldCheck" />
            <span>Official Meta OAuth • Access tokens stay encrypted on the server</span>
          </span>
          {userEmail ? <span className={styles.userEmail}>Signed in as {userEmail}</span> : null}
        </div>
      </div>
    </div>
  );
}
