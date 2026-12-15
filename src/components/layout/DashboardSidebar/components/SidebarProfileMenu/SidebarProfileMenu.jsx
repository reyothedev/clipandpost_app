'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './SidebarProfileMenu.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { getSupabaseBrowserClient, clearAuthCookies } from '@/lib/supabaseClient';
import { invalidateConnectedAccountCache } from '@/services/instagram/instagramService';

export default function SidebarProfileMenu({
  collapsed = false,
  userEmail = '',
  onCloseMobile,
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await clearAuthCookies();
    invalidateConnectedAccountCache();
    setMenuOpen(false);
    router.replace('/login');
  };

  const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : 'CP';

  return (
    <div
      className={`${styles.profileMenuWrap} ${collapsed ? styles.collapsed : ''}`}
      ref={menuRef}
    >
      {menuOpen && (
        <div className={styles.profileMenu} role="menu">
          {userEmail && (
            <div className={styles.profileEmail} title={userEmail}>
              {userEmail}
            </div>
          )}
          <Link
            href="/settings"
            role="menuitem"
            className={styles.settingsMenuItem}
            onClick={() => {
              setMenuOpen(false);
              onCloseMobile?.();
            }}
          >
            <AppIcon name="settings" />
            <span>Settings</span>
          </Link>
          <button
            type="button"
            role="menuitem"
            className={styles.signOutMenuItem}
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      )}

      <button
        type="button"
        className={styles.profileTrigger}
        title={userEmail || 'Workspace Profile'}
        aria-label="User profile menu"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className={styles.avatarBadge}>{initials}</span>
        <span className={styles.profileInfo}>
          <span className={styles.profileTitle}>{userEmail || 'Workspace Profile'}</span>
          <span className={styles.profileHint}>Account</span>
        </span>
      </button>
    </div>
  );
}
