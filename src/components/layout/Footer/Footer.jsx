'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import styles from './Footer.module.scss';

export default function Footer() {
  const pathname = usePathname();

  if (
    pathname?.startsWith('/app') ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/projects') ||
    pathname === '/login'
  ) {
    return null;
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.text}>
          &copy; {new Date().getFullYear()} ClipAndPost. Instagram API Testing Console.
        </p>
        <p className={styles.subtext}>
          Sandboxed interface for OAuth authorization & video publishing verification.
        </p>
      </div>
    </footer>
  );
}
