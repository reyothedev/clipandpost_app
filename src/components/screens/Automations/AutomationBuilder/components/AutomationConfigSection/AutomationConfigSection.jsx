'use client';

import React from 'react';
import styles from './AutomationConfigSection.module.scss';
import TriggerSettingsFields from '../TriggerSettingsFields/TriggerSettingsFields';

export default function AutomationConfigSection({
  name,
  onNameChange,
  accounts = [],
  selectedAccountId,
  onAccountChange,
  triggerType,
  triggerConfig,
  onTriggerConfigChange,
  mediaList = [],
}) {
  return (
    <section className={styles.sectionCard} aria-label="Automation Configuration">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>2. Automation Configuration</h2>
        <p className={styles.sectionSubtitle}>
          Name your automation, pick the Instagram account, and configure trigger rules.
        </p>
      </div>

      <div className={styles.twoCol}>
        <div className={styles.fieldGroup}>
          <label htmlFor="automation-name-input" className={styles.label}>
            Automation Name
          </label>
          <input
            id="automation-name-input"
            type="text"
            className={styles.input}
            placeholder="e.g. Pricing Keyword Reply"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            required
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="ig-account-select" className={styles.label}>
            Connected Instagram Account
          </label>
          <select
            id="ig-account-select"
            className={styles.select}
            value={selectedAccountId}
            onChange={(e) => onAccountChange(e.target.value)}
            disabled={accounts.length === 0}
          >
            {accounts.length === 0 ? (
              <option value="">No connected account found</option>
            ) : (
              accounts.map((acc) => {
                const val = acc.instagram_user_id || acc.id;
                return (
                  <option key={val} value={val}>
                    @{acc.username}
                    {acc.account_name && acc.account_name !== acc.username
                      ? ` (${acc.account_name})`
                      : ''}
                  </option>
                );
              })
            )}
          </select>
        </div>
      </div>

      <TriggerSettingsFields
        triggerType={triggerType}
        triggerConfig={triggerConfig}
        onTriggerConfigChange={onTriggerConfigChange}
        mediaList={mediaList}
      />
    </section>
  );
}
