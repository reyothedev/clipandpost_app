'use client';

import React from 'react';
import styles from './InstagramAccountSelector.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function InstagramAccountSelector({
  id = 'instagram-account-select',
  label = 'Instagram Account',
  accounts = [],
  value = '',
  onChange,
  includeAll = false,
  allLabel = 'All Instagram accounts',
  valueField = 'instagram_user_id',
  disabled = false,
  compact = false,
  helperText = '',
}) {
  const resolveValue = (acc) => {
    if (valueField === 'id') return acc.id || acc.instagram_user_id || '';
    return acc.instagram_user_id || acc.id || '';
  };

  return (
    <div className={`${styles.wrapper} ${compact ? styles.compact : ''}`.trim()}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          <AppIcon name="instagram" />
          <span>{label}</span>
        </label>
      )}

      <div className={styles.selectWrap}>
        <select
          id={id}
          className={styles.select}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled || (!includeAll && accounts.length === 0)}
        >
          {includeAll && <option value="all">{allLabel}</option>}
          {accounts.length === 0 ? (
            !includeAll && <option value="">No connected account</option>
          ) : (
            accounts.map((acc) => {
              const optionValue = resolveValue(acc);
              const statusNote = acc.status && acc.status !== 'connected' ? ` · ${acc.status}` : '';
              return (
                <option key={optionValue} value={optionValue}>
                  @{acc.username}
                  {acc.account_name && acc.account_name !== acc.username
                    ? ` (${acc.account_name})`
                    : ''}
                  {statusNote}
                </option>
              );
            })
          )}
        </select>
      </div>

      {helperText && <p className={styles.helperText}>{helperText}</p>}
    </div>
  );
}
