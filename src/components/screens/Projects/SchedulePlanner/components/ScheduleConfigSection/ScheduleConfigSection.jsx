'use client';

import React from 'react';
import styles from './ScheduleConfigSection.module.scss';
import { INTERVAL_PRESETS } from '@/services/schedule/scheduleCalculator';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';

export default function ScheduleConfigSection({
  accounts = [],
  selectedAccountId = '',
  onSelectAccount,
  startDate,
  onStartDateChange,
  startTime,
  onStartTimeChange,
  intervalValue,
  onIntervalValueChange,
  intervalUnit,
  onIntervalUnitChange,
  selectedPreset,
  onSelectPreset,
  minStartDate,
  timezone,
  disabled = false
}) {
  return (
    <section className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>1. Posting Schedule</h2>
        <span className={styles.timezoneBadge}>Timezone: {timezone}</span>
      </div>

      <div className={styles.accountRow}>
        <InstagramAccountSelector
          id="schedule-ig-account"
          label="Publish to Instagram Account"
          accounts={accounts}
          value={selectedAccountId}
          valueField="id"
          onChange={onSelectAccount}
          disabled={disabled}
        />
      </div>

      <div className={styles.grid}>
        <div className={styles.field}>
          <label htmlFor="schedule-start-date" className={styles.label}>
            First Post Date
          </label>
          <input
            id="schedule-start-date"
            type="date"
            className={styles.input}
            min={minStartDate}
            value={startDate}
            disabled={disabled}
            onChange={(e) => onStartDateChange(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="schedule-start-time" className={styles.label}>
            First Post Time ({timezone})
          </label>
          <input
            id="schedule-start-time"
            type="time"
            className={styles.input}
            value={startTime}
            disabled={disabled}
            onChange={(e) => onStartTimeChange(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.intervalBlock}>
        <span className={styles.label}>Posting Interval</span>
        <div className={styles.presetGrid}>
          {INTERVAL_PRESETS.map((p) => {
            const isActive = selectedPreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ''}`}
                disabled={disabled}
                onClick={() => onSelectPreset(p.id)}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {selectedPreset === 'custom' && (
          <div className={styles.customIntervalRow}>
            <input
              type="number"
              min={intervalUnit === 'minutes' ? 5 : 1}
              max="9999"
              className={styles.customInput}
              value={intervalValue || ''}
              disabled={disabled}
              placeholder={intervalUnit === 'minutes' ? 'e.g. 15' : 'e.g. 6'}
              onChange={(e) => {
                const minVal = intervalUnit === 'minutes' ? 5 : 1;
                onIntervalValueChange(Math.max(minVal, parseInt(e.target.value, 10) || minVal));
              }}
            />
            <select
              className={styles.unitSelect}
              value={intervalUnit}
              disabled={disabled}
              onChange={(e) => onIntervalUnitChange(e.target.value)}
            >
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
            </select>
            <span className={styles.customHint}>
              Interval applied sequentially between every clip.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
