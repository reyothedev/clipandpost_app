import React from 'react';
import styles from './OnboardingIntro.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { ONBOARDING_FEATURES } from '@/constants/onboarding';
import WorkspacePreview from '@/components/screens/Dashboard/components/InstagramGate/components/WorkspacePreview/WorkspacePreview';

export default function OnboardingIntro() {
  return (
    <section className={styles.introSection} aria-labelledby="onboarding-heading">
      <div className={styles.copyStack}>
        <span className={styles.eyebrow}>
          <span className={styles.eyebrowDot} />
          Creator Workspace Setup
        </span>

        <h1 id="onboarding-heading" className={styles.headline}>
          Your content journey starts here.
        </h1>

        <p className={styles.description}>
          Connect your Instagram account and bring your content creation, publishing, and audience
          engagement into one workspace.
        </p>
      </div>

      <ul className={styles.featureList}>
        {ONBOARDING_FEATURES.map((feature) => (
          <li key={feature.id} className={styles.featureItem}>
            <span className={styles.featureIcon} aria-hidden="true">
              <AppIcon name={feature.icon} />
            </span>
            <div className={styles.featureText}>
              <h2 className={styles.featureTitle}>{feature.title}</h2>
              <p className={styles.featureDescription}>{feature.description}</p>
            </div>
          </li>
        ))}
      </ul>

      <WorkspacePreview />
    </section>
  );
}
