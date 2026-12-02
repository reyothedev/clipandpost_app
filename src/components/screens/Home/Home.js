import React from 'react';
import styles from './Home.module.scss';
import Hero from './sections/Hero/Hero';
import Features from './sections/Features/Features';

export default function Home() {
  return (
    <div className={styles.homeWrapper}>
      <Hero />
      <Features />
    </div>
  );
}
