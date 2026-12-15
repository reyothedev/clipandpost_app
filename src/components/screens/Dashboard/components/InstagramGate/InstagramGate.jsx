'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './InstagramGate.module.scss';
import FONTS from '@/styles/fonts';
import { initiateInstagramConnect } from '@/services/instagram/instagramService';
import { getSupabaseBrowserClient, clearAuthCookies } from '@/lib/supabaseClient';
import { invalidateConnectedAccountCache } from '@/services/instagram/instagramService';
import OnboardingIntro from '@/components/screens/Dashboard/components/InstagramGate/components/OnboardingIntro/OnboardingIntro';
import ConnectionCard from '@/components/screens/Dashboard/components/InstagramGate/components/ConnectionCard/ConnectionCard';

export default function InstagramGate({
  userEmail = '',
  isConfigured = true,
  initialError = null,
  previousAccounts = [],
}) {
  const router = useRouter();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState(initialError);
  const connectLockRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('instagram_connected') || params.has('instagram_error') || params.has('session_id')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const handlePageShow = (event) => {
      if (event.persisted) {
        connectLockRef.current = false;
        setIsConnecting(false);
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleConnect = async () => {
    if (connectLockRef.current || isConnecting || !isConfigured) return;

    connectLockRef.current = true;
    setIsConnecting(true);
    setError(null);

    try {
      const result = await initiateInstagramConnect();
      if (result.success && result.authUrl) {
        window.location.href = result.authUrl;
        return;
      }

      setError(result.error || 'Unable to start Instagram account connection. Please try again.');
    } catch {
      setError('Unable to start Instagram account connection. Please try again.');
    }

    connectLockRef.current = false;
    setIsConnecting(false);
  };

  const handleSignOut = async () => {
    if (isSigningOut || connectLockRef.current) return;

    setIsSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await clearAuthCookies();
    invalidateConnectedAccountCache();
    router.replace('/login');
  };

  return (
    <main className={`${styles.gateRoot} ${FONTS.inter}`}>
      <div className={styles.gateShell}>
        <div className={styles.introColumn}>
          <OnboardingIntro />
        </div>

        <div className={styles.cardColumn}>
          <ConnectionCard
            userEmail={userEmail}
            isConfigured={isConfigured}
            isConnecting={isConnecting}
            isSigningOut={isSigningOut}
            error={error}
            previousAccounts={previousAccounts}
            onConnect={handleConnect}
            onSignOut={handleSignOut}
          />
        </div>
      </div>
    </main>
  );
}
