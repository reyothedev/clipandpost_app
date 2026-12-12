'use client';

import React from 'react';
import Link from 'next/link';
import styles from './CreateOptionCard.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function CreateOptionCard({
  iconName,
  tone = 'blue',
  tag,
  title,
  description,
  highlights = [],
  quickLinks = [],
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}) {
  return (
    <article className={`${styles.card} ${styles[`tone_${tone}`] || ''}`.trim()}>
      <div className={styles.cardTop}>
        <div className={styles.iconWell}>
          <AppIcon name={iconName} />
        </div>
        {tag && <span className={styles.tagBadge}>{tag}</span>}
      </div>

      <div className={styles.copyBlock}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>

      {highlights.length > 0 && (
        <ul className={styles.highlights}>
          {highlights.map((item) => (
            <li key={item}>
              <AppIcon name="checkCircle" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {quickLinks.length > 0 && (
        <div className={styles.quickLinks}>
          {quickLinks.map((ql) => (
            <Link key={ql.label} href={ql.href} className={styles.quickChip}>
              <span>{ql.label}</span>
              <AppIcon name="chevronRight" />
            </Link>
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <Link href={primaryHref} className={styles.primaryAction}>
          <span>{primaryLabel}</span>
          <AppIcon name="arrowRight" />
        </Link>
        {secondaryLabel && secondaryHref && (
          <Link href={secondaryHref} className={styles.secondaryAction}>
            {secondaryLabel}
          </Link>
        )}
      </div>
    </article>
  );
}
