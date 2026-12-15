'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import styles from './DashboardLayout.module.scss';
import FONTS from '@/styles/fonts';
import DashboardSidebar from '@/components/layout/DashboardSidebar/DashboardSidebar';
import DashboardHeader from '@/components/layout/DashboardHeader/DashboardHeader';
import { AppProvider } from '@/context/AppContext';
import { getDashboardHeaderMeta } from '@/constants/constants';

export default function DashboardLayout({
  children,
  userEmail = '',
  initialInstagramStatus = null,
}) {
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
    <AppProvider userEmail={userEmail} initialInstagramStatus={initialInstagramStatus}>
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
          userEmail={userEmail}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className={styles.mainWrapper}>
          <DashboardHeader
            title={headerMeta.title}
            subtitle={headerMeta.subtitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className={styles.contentArea}>{children}</main>
        </div>
      </div>
    </AppProvider>
  );
}
