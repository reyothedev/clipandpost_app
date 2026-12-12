'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './DashboardHeader.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function DashboardHeader({
  title,
  subtitle,
  onOpenMobileMenu,
}) {
  const pathname = usePathname();
  const isAutomationsList = pathname === '/app/automations';
  const isProjectsList = pathname === '/app/projects' || pathname === '/projects';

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

      {(isAutomationsList || isProjectsList) && (
        <div className={styles.headerActions}>
          {isAutomationsList ? (
            <Link href="/app/automations/new" className={styles.newProjectBtn}>
              <AppIcon name="plus" strokeWidth={2.25} />
              <span>Create Automation</span>
            </Link>
          ) : (
            <Link href="/app/projects/new" className={styles.newProjectBtn}>
              <AppIcon name="plus" strokeWidth={2.25} />
              <span>New Project</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
