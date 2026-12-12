'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import styles from './DashboardLayout.module.scss';
import FONTS from '@/styles/fonts';
import DashboardSidebar from '@/components/layout/DashboardSidebar/DashboardSidebar';
import DashboardHeader from '@/components/layout/DashboardHeader/DashboardHeader';
import { getDashboardHeaderMeta } from '@/constants/constants';

export default function DashboardLayout({ children, userEmail = '' }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const headerMeta = getDashboardHeaderMeta(pathname);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className={`${styles.layoutRoot} ${FONTS.inter}`}>
      {mobileMenuOpen && (
        <div
          className={styles.mobileBackdrop}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <DashboardSidebar
        pathname={pathname}
        collapsed={sidebarCollapsed}
        mobileMenuOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className={styles.mainWrapper}>
        <DashboardHeader
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          userEmail={userEmail}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className={styles.contentArea}>{children}</main>
      </div>
    </div>
  );
}
