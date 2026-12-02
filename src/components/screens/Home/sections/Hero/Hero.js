import React from 'react';
import styles from './Hero.module.scss';
import Link from 'next/link';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.backgroundGlow}></div>
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            Welcome to <span className={styles.highlight}>Nirvag Pro</span>
          </h1>
          <p className={styles.subtitle}>
            Experience a new level of performance, built with modern web architecture. 
            Designed to scale, engineered for speed, and styled to perfection.
          </p>
          <div className={styles.actions}>
            <Link href="/get-started" className={styles.primaryBtn}>
              Get Started
            </Link>
            <Link href="/learn-more" className={styles.secondaryBtn}>
              Learn More
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
