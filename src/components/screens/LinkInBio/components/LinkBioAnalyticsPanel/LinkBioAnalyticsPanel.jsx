'use client';

import React from 'react';
import styles from './LinkBioAnalyticsPanel.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioAnalyticsPanel({
  analytics = null,
  links = [],
  pageStatus = 'draft',
}) {
  const promotionalVisits = Number(analytics?.promotionalVisits || 0);
  const continueClicks = Number(analytics?.continueClicks || 0);
  const hasEvents = Boolean(analytics?.hasEvents && (promotionalVisits > 0 || continueClicks > 0));
  const socialStats = Array.isArray(analytics?.socialLinks) ? analytics.socialLinks : [];

  if (!hasEvents) {
    return (
      <div className={styles.panel}>
        <div className={styles.header}>
          <h3 className={styles.title}>Redirect Analytics</h3>
          <p className={styles.subtitle}>
            Promotional interstitial visits and destination continue clicks are tracked from live visitor events.
          </p>
        </div>

        <div className={styles.emptyCard}>
          <span className={styles.emptyIcon}>
            <AppIcon name="barChart" />
          </span>
          <h4 className={styles.emptyTitle}>No redirect activity recorded yet</h4>
          <p className={styles.emptyDesc}>
            {pageStatus === 'published'
              ? 'Analytics will appear here as soon as visitors tap external links on your published page.'
              : 'Publish your Link in Bio page and share it with your audience to start recording promotional visits and destination clicks.'}
          </p>
        </div>
      </div>
    );
  }

  const continueRate =
    promotionalVisits > 0 ? Math.round((continueClicks / promotionalVisits) * 100) : null;

  const trackedLinks = (links || []).filter(
    (l) => Number(l.redirectVisits || 0) > 0 || Number(l.continueClicks || 0) > 0
  );

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Redirect Analytics</h3>
        <p className={styles.subtitle}>
          Metrics are calculated directly from stored promotional redirect and continue-click events.
        </p>
      </div>

      <div className={styles.kpiGrid}>
        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Promotional Page Visits</span>
          <strong className={styles.kpiValue}>{promotionalVisits}</strong>
          <span className={styles.kpiHint}>Visitors shown the ClipAndPost interstitial</span>
        </article>

        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Continue Button Clicks</span>
          <strong className={styles.kpiValue}>{continueClicks}</strong>
          <span className={styles.kpiHint}>Visitors who continued to destination</span>
        </article>

        {continueRate !== null && (
          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Continue Rate</span>
            <strong className={styles.kpiValue}>{continueRate}%</strong>
            <span className={styles.kpiHint}>Share of redirect visits that continued</span>
          </article>
        )}
      </div>

      {trackedLinks.length > 0 && (
        <div className={styles.tableSection}>
          <h4 className={styles.sectionTitle}>Link Performance</h4>
          <div className={styles.rowsList}>
            {trackedLinks.map((link) => (
              <div key={link.id} className={styles.linkStatRow}>
                <div className={styles.linkInfo}>
                  <span className={styles.linkTitle}>{link.title || 'Untitled link'}</span>
                  {link.enabled === false && <span className={styles.hiddenBadge}>Hidden</span>}
                </div>
                <div className={styles.linkCounts}>
                  <span className={styles.countChip}>
                    {Number(link.redirectVisits || 0)}{' '}
                    {Number(link.redirectVisits || 0) === 1 ? 'promo visit' : 'promo visits'}
                  </span>
                  <span className={`${styles.countChip} ${styles.countChipPrimary}`}>
                    {Number(link.continueClicks || 0)}{' '}
                    {Number(link.continueClicks || 0) === 1 ? 'click' : 'clicks'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {socialStats.length > 0 && (
        <div className={styles.tableSection}>
          <h4 className={styles.sectionTitle}>Social Link Performance</h4>
          <div className={styles.rowsList}>
            {socialStats.map((soc) => (
              <div key={soc.publicToken} className={styles.linkStatRow}>
                <div className={styles.linkInfo}>
                  <span className={styles.linkTitle}>{soc.label || soc.platform}</span>
                </div>
                <div className={styles.linkCounts}>
                  <span className={styles.countChip}>
                    {soc.redirectVisits} {soc.redirectVisits === 1 ? 'promo visit' : 'promo visits'}
                  </span>
                  <span className={`${styles.countChip} ${styles.countChipPrimary}`}>
                    {soc.continueClicks} {soc.continueClicks === 1 ? 'click' : 'clicks'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
