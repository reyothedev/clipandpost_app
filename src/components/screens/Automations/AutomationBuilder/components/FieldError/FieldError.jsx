'use client';

import React from 'react';
import styles from './FieldError.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function FieldError({ message }) {
  if (!message) return null;

  return (
    <p className={styles.fieldError} role="alert">
      <AppIcon name="alertCircle" />
      <span>{message}</span>
    </p>
  );
}
