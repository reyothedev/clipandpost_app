'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './DashboardSidebar.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { DASHBOARD_NAV_SECTIONS } from '@/constants/constants';
import { getSupabaseBrowserClient, clearAuthCookies } from '@/lib/supabaseClient';

export default function DashboardSidebar({
  pathname,
  collapsed,
  mobileMenuOpen,
  userEmail = '',
  onToggleCollapse,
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
    setMenuOpen(false);
    router.replace('/login');
    router.refresh();
  };

  const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : 'CP';
  const isRouteActive = (item) => {
    if (!item.implemented || !item.href) return false;
    if (item.href === '/') return pathname === '/';
    return pathname?.startsWith(item.href);
  };

  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''} ${
        mobileMenuOpen ? styles.sidebarOpen : ''
      }`.trim()}
      aria-label="Sidebar Navigation"
    >
      <div className={styles.sidebarHeader}>
        <Link
          href="/"
          className={styles.brandLink}
          onClick={onCloseMobile}
          title="ClipAndPost Dashboard"
        >
          <Image
            src="/logo/logo.jpg"
            alt="ClipAndPost Logo"
            width={30}
            height={30}
            className={styles.logoImage}
            unoptimized
            priority
          />
          <span className={styles.brandName}>ClipAndPost</span>
        </Link>

        <button
          type="button"
          className={styles.collapseBtn}
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <AppIcon name={collapsed ? 'panelLeftOpen' : 'panelLeftClose'} />
        </button>

        <button
          type="button"
          className={styles.mobileCloseBtn}
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
        >
          <AppIcon name="x" />
        </button>
      </div>

      <nav className={styles.sidebarNav}>
        {DASHBOARD_NAV_SECTIONS.map((section) => (
          <div key={section.id} className={styles.navSection}>
            <div className={styles.navSectionLabel}>{section.label}</div>
            <ul className={styles.navList}>
              {section.items.map((item) => {
                const active = isRouteActive(item);

                if (!item.implemented) {
                  return (
                    <li key={item.id}>
                      <span
                        className={styles.navItemDisabled}
                        aria-disabled="true"
                        title={`${item.label} — Coming soon`}
                      >
                        <span className={styles.navIcon}>
                          <AppIcon name={item.iconName} />
                        </span>
                        <span className={styles.navLabel}>{item.label}</span>
                        <span className={styles.soonBadge}>Soon</span>
                      </span>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={`${styles.navItem} ${active ? styles.navItemActive : ''}`.trim()}
                      onClick={onCloseMobile}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className={styles.navIcon}>
                        <AppIcon name={item.iconName} strokeWidth={active ? 2 : 1.75} />
                      </span>
                      <span className={styles.navLabel}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.profileMenuWrap} ref={menuRef}>
          {menuOpen && (
            <div className={styles.profileMenu} role="menu">
              {userEmail && <div className={styles.profileEmail} title={userEmail}>{userEmail}</div>}
              <Link
                href="/settings"
                role="menuitem"
                className={styles.settingsMenuItem}
                onClick={() => { setMenuOpen(false); onCloseMobile?.(); }}
              >
                <AppIcon name="settings" />
                <span>Settings</span>
              </Link>
              <button type="button" role="menuitem" className={styles.signOutMenuItem} onClick={handleSignOut} disabled={signingOut}>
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
      </div>
    </aside>
  );
}
