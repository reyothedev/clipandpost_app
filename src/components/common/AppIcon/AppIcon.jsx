import React from 'react';
import styles from './AppIcon.module.scss';
import { LUCIDE_ICON_MAP } from '@/constants/icons';

export default function AppIcon({
  name,
  className = '',
  strokeWidth = 1.75,
  spin = false,
  ariaHidden = true,
}) {
  const primitives = LUCIDE_ICON_MAP[name];
  if (!primitives) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={ariaHidden}
      className={`${styles.icon} ${spin ? styles.spin : ''} ${className}`.trim()}
    >
      {primitives.map((item, idx) => {
        const Tag = item.tag;
        return <Tag key={`${name}-${idx}`} {...item.props} />;
      })}
    </svg>
  );
}
