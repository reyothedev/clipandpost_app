'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './DashboardSidebar.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import SidebarProfileMenu from './components/SidebarProfileMenu/SidebarProfileMenu';
import { DASHBOARD_NAV_SECTIONS, DASHBOARD_BOTTOM_NAV_ITEMS } from '@/constants/constants';

export default function DashboardSidebar({
  pathname,
  collapsed,
  mobileMenuOpen,
  userEmail = '',
  onToggleCollapse,
  onCloseMobile,
}) {
  const isRouteActive = (item) => {
    if (!item.implemented || !item.href) return false;
    if (item.href === '/') {
      return pathname === '/' || pathname?.startsWith('/create') || pathname?.startsWith('/app/create');
    }
    if (item.href === '/dashboard') {
      return pathname === '/dashboard' || pathname?.startsWith('/dashboard/');
    }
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
                      className={`${styles.navItem} ${item.isPrimary ? styles.navItemPrimary : ''} ${
                        active ? styles.navItemActive : ''
                      }`.trim()}
                      onClick={onCloseMobile}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className={styles.navIcon}>
                        <AppIcon name={item.iconName} strokeWidth={active || item.isPrimary ? 2.1 : 1.75} />
                      </span>
                      <span className={styles.navLabel}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className={styles.bottomNavSection}>
          <ul className={styles.navList}>
            {DASHBOARD_BOTTOM_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item);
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
      </nav>

      <div className={styles.sidebarFooter}>
        <SidebarProfileMenu
          collapsed={collapsed}
          userEmail={userEmail}
          onCloseMobile={onCloseMobile}
        />
      </div>
    </aside>
  );
}
