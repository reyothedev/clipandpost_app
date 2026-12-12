'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './DashboardHeader.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { getSupabaseBrowserClient, clearAuthCookies } from '@/lib/supabaseClient';

export default function DashboardHeader({
  title,
  subtitle,
  userEmail = '',
  onOpenMobileMenu,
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
    setMenuOpen(false);
    router.replace('/login');
    router.refresh();
  };

  const initials = userEmail
    ? userEmail.slice(0, 2).toUpperCase()
    : 'CP';

  return (
    <header className={styles.topHeader}>
      <div className={styles.headerLeft}>
        <button
          type="button"
          className={styles.menuToggleBtn}
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <AppIcon name="menu" strokeWidth={2} />
        </button>

        <div className={styles.titleBlock}>
          <h1 className={styles.pageTitle}>{title}</h1>
          <p className={styles.pageSubtitle}>{subtitle}</p>
        </div>
      </div>

      <div className={styles.headerActions}>
        <Link href="/app/projects/new" className={styles.newProjectBtn}>
          <AppIcon name="plus" strokeWidth={2.25} />
          <span>New Project</span>
        </Link>

        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Notifications (coming soon)"
          title="Notifications (coming soon)"
        >
          <AppIcon name="bell" />
        </button>

        <div className={styles.profileMenuWrap} ref={menuRef}>
          <button
            type="button"
            className={styles.avatarBtn}
            title={userEmail || 'Workspace Profile'}
            aria-label="User profile menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {initials}
          </button>

          {menuOpen && (
            <div className={styles.profileMenu} role="menu">
              {userEmail && (
                <div className={styles.profileEmail} title={userEmail}>
                  {userEmail}
                </div>
              )}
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
        </div>
      </div>
    </header>
  );
}
