'use client';

import React from 'react';
import Link from 'next/link';
import styles from './AutomationTemplates.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { AUTOMATION_TEMPLATES } from '@/constants/constants';

export default function AutomationTemplates() {
  return (
    <section className={styles.section} aria-label="Automation Templates">
      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Templates</h2>
          <p className={styles.sectionSubtitle}>Start quickly with a pre-configured Instagram DM trigger</p>
        </div>
      </div>

      <div className={styles.templatesGrid}>
        {AUTOMATION_TEMPLATES.map((tpl) => (
          <article key={tpl.id} className={styles.templateCard}>
            <div className={styles.cardTop}>
              <span className={styles.iconBox}>
                <AppIcon name={tpl.iconName} />
              </span>
              <span className={styles.triggerTag}>{tpl.triggerLabel}</span>
            </div>

            <div className={styles.cardBody}>
              <h3 className={styles.templateTitle}>{tpl.name}</h3>
              <p className={styles.templateDesc}>{tpl.description}</p>
            </div>

            <Link
              href={`/app/automations/new?trigger=${tpl.id}`}
              className={styles.useTemplateBtn}
            >
              <span>Use Template</span>
              <AppIcon name="chevronRight" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
