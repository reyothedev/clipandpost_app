'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Header.module.scss';

export default function Header() {
  const pathname = usePathname();

  // Workspace, dashboard, and login routes use their own dedicated layout without the sandbox header
  if (
    pathname === '/' ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/projects') ||
    pathname?.startsWith('/schedule') ||
    pathname?.startsWith('/published') ||
    pathname?.startsWith('/automations') ||
    pathname?.startsWith('/conversations') ||
    pathname?.startsWith('/contacts') ||
    pathname === '/login'
  ) {
    return null;
  }

  const isDashboard = pathname === '/' || pathname?.startsWith('/dashboard');
  const isProjects = pathname?.startsWith('/projects');
  const isSandbox = pathname === '/sample';

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logoLink}>
            <Image
              src="/logo/logo.jpg"
              alt="ClipAndPost Logo"
              width={32}
              height={32}
              className={styles.logoImage}
              priority
            />
            <span className={styles.brandName}>ClipAndPost</span>
          </Link>
          <span className={styles.badge}>Testing Console</span>
        </div>

        <nav className={styles.nav}>
          <Link
            href="/"
            className={`${styles.navLink} ${isDashboard ? styles.active : ''}`}
          >
            Dashboard
          </Link>
          <Link
            href="/projects"
            className={`${styles.navLink} ${isProjects ? styles.active : ''}`}
          >
            Projects
          </Link>
          <Link
            href="/sample"
            className={`${styles.navLink} ${isSandbox ? styles.active : ''}`}
          >
            Sample
          </Link>
        </nav>

        <div className={styles.metaStatus}>
          <span className={styles.indicatorDot} />
          <span className={styles.indicatorText}>Instagram Graph API Sandbox</span>
        </div>
      </div>
    </header>
  );
}
