'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './DashboardLayout.module.scss';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    implemented: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    )
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    implemented: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    )
  },
  {
    id: 'schedule',
    label: 'Schedule',
    href: null,
    implemented: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    )
  },
  {
    id: 'published',
    label: 'Published',
    href: null,
    implemented: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    )
  },
  {
    id: 'settings',
    label: 'Settings',
    href: null,
    implemented: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    )
  }
];

function getHeaderMeta(pathname) {
  if (pathname === '/projects/new') {
    return {
      title: 'Create Project',
      subtitle: 'Add project details, select a local video, and pick clip duration.'
    };
  }
  if (pathname === '/projects') {
    return {
      title: 'Projects',
      subtitle: 'Manage local video projects stored privately in your browser.'
    };
  }
  if (pathname?.startsWith('/projects/')) {
    return {
      title: 'Processing & Results',
      subtitle: 'Monitor local clip generation and manage your generated clips.'
    };
  }
  return {
    title: 'Dashboard',
    subtitle: 'Manage your videos and publishing workflow.'
  };
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerMeta = getHeaderMeta(pathname);

  const isRouteActive = (item) => {
    if (!item.implemented || !item.href) return false;
    if (item.href === '/dashboard') return pathname === '/dashboard';
    return pathname?.startsWith(item.href);
  };

  return (
    <div className={styles.layoutRoot}>
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            className={styles.mobileBackdrop}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`${styles.sidebar} ${
            mobileMenuOpen ? styles.sidebarOpen : ''
          }`}
          aria-label="Sidebar Navigation"
        >
          <div className={styles.sidebarHeader}>
            <Link
              href="/dashboard"
              className={styles.brandLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Image
                src="/logo/logo.jpg"
                alt="ClipAndPost Logo"
                width={28}
                height={28}
                className={styles.logoImage}
                priority
              />
              <span className={styles.brandName}>ClipAndPost</span>
            </Link>

            <button
              type="button"
              className={styles.mobileCloseBtn}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              ✕
            </button>
          </div>

          <nav className={styles.sidebarNav}>
            <div className={styles.navSectionLabel}>Workspace</div>
            <ul className={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(item);

                if (!item.implemented) {
                  return (
                    <li key={item.id}>
                      <span
                        className={styles.navItemDisabled}
                        aria-disabled="true"
                        title={`${item.label} — Coming soon`}
                      >
                        <span className={styles.navIcon}>{item.icon}</span>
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
                      className={`${styles.navItem} ${
                        active ? styles.navItemActive : ''
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <span className={styles.navIcon}>{item.icon}</span>
                      <span className={styles.navLabel}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.sidebarFooter}>
            <Link
              href="/"
              className={styles.sandboxLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>Instagram Sandbox</span>
            </Link>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className={styles.mainWrapper}>
          <header className={styles.topHeader}>
            <div className={styles.headerLeft}>
              <button
                type="button"
                className={styles.menuToggleBtn}
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>

              <div className={styles.titleBlock}>
                <h1 className={styles.pageTitle}>{headerMeta.title}</h1>
                <p className={styles.pageSubtitle}>{headerMeta.subtitle}</p>
              </div>
            </div>

            <div className={styles.headerActions}>
              <Link href="/projects/new" className={styles.newProjectBtn}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>New Project</span>
              </Link>

              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Notifications (coming soon)"
                title="Notifications (coming soon)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </button>

              <div
                className={styles.avatarPlaceholder}
                title="Local Workspace Profile"
                aria-label="User profile placeholder"
              >
                CP
              </div>
            </div>
          </header>

          <main className={styles.contentArea}>{children}</main>
        </div>
      </div>
  );
}
