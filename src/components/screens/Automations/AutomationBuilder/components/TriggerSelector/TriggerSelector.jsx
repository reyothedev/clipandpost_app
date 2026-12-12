'use client';

import React from 'react';
import styles from './TriggerSelector.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { AUTOMATION_TRIGGERS } from '@/constants/constants';

export default function TriggerSelector({ selectedTrigger, onSelect }) {
  return (
    <section className={styles.sectionCard} aria-label="Trigger Selection">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>1. Select Trigger</h2>
        <p className={styles.sectionSubtitle}>
          Choose the Instagram interaction that starts this DM automation.
        </p>
      </div>

      <div className={styles.triggerGrid} role="radiogroup" aria-label="Trigger type">
        {AUTOMATION_TRIGGERS.map((trigger) => {
          const active = selectedTrigger === trigger.id;
          return (
            <button
              key={trigger.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`${styles.triggerCard} ${active ? styles.triggerCardActive : ''}`.trim()}
              onClick={() => onSelect(trigger.id)}
            >
              <span className={styles.iconBox}>
                <AppIcon name={trigger.iconName} />
              </span>
              <div className={styles.triggerCopy}>
                <span className={styles.triggerTitle}>{trigger.title}</span>
                <span className={styles.triggerDesc}>{trigger.description}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
