'use client';

import React, { useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import styles from './Login.module.scss';
import FONTS from '@/styles/fonts';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { getSupabaseBrowserClient, syncAuthCookies } from '@/lib/supabaseClient';

export default function Login({ nextPath = '/', initialError = null }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Sign-in is temporarily unavailable. Please try again shortly.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;

        const synced = await syncAuthCookies(data.session);
        if (!synced) throw new Error('Unable to save your session. Please try again.');
        startTransition(() => {
          router.replace(nextPath);
        });
        return;
      } else {
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
            : undefined;

        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
        });
        if (signUpErr) throw signUpErr;

        if (data.session) {
          const synced = await syncAuthCookies(data.session);
          if (!synced) throw new Error('Unable to save your session. Please try again.');
          startTransition(() => {
            router.replace(nextPath);
          });
          return;
        } else {
          setNotice('Account created. Check your email to confirm your address before signing in.');
          setMode('signin');
          setSubmitting(false);
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className={`${styles.pageRoot} ${FONTS.inter}`}>
      <div className={styles.authCard}>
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

        <div className={styles.headingBlock}>
          <h1 className={styles.title}>
            {mode === 'signin' ? 'Sign in to ClipAndPost' : 'Create your account'}
          </h1>
          <p className={styles.subtitle}>
            {mode === 'signin'
              ? 'Access your video clipping projects and Instagram publishing schedule.'
              : 'Get started turning long-form videos into scheduled Instagram Reels.'}
          </p>
        </div>

        {error && (
          <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
            <AppIcon name="alertCircle" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
            <AppIcon name="checkCircle" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fieldGroup}>
            <label htmlFor="auth-email" className={styles.label}>
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="auth-password" className={styles.label}>
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={styles.input}
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting || isPending}>
            {isPending
              ? 'Opening workspace...'
              : submitting
              ? mode === 'signin'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
          </button>
        </form>

        <div className={styles.modeFooter}>
          <span>{mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}</span>
          <button
            type="button"
            className={styles.modeToggleBtn}
            onClick={() => {
              setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
              setError(null);
              setNotice(null);
            }}
          >
            {mode === 'signin' ? 'Create account' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
