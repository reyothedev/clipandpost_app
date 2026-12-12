'use client';

import React from 'react';
import Link from 'next/link';
import styles from './AutomationBuilder.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import TriggerSelector from './components/TriggerSelector/TriggerSelector';
import AutomationConfigSection from './components/AutomationConfigSection/AutomationConfigSection';
import CommentReplySection from './components/CommentReplySection/CommentReplySection';
import FollowGateSection from './components/FollowGateSection/FollowGateSection';
import ReplyConfigSection from './components/ReplyConfigSection/ReplyConfigSection';
import MessagePreview from './components/MessagePreview/MessagePreview';
import { useAutomationBuilder } from './useAutomationBuilder';

export default function AutomationBuilder({ editId = null, initialTrigger = 'comment_post' }) {
  const b = useAutomationBuilder({ editId, initialTrigger });
  const isCommentTrigger = b.triggerType === 'comment_post';
  const followGateBlocked =
    Boolean(b.followGate?.enabled) &&
    Boolean(b.followGateCapability && !b.followGateCapability.supported);

  return (
    <div className={styles.pageContainer}>
      <div className={styles.topBar}>
        <div className={styles.headingGroup}>
          <Link href="/automations" className={styles.backLink}>
            <AppIcon name="arrowLeft" />
            <span>Back to DM Automations</span>
          </Link>
          <h1 className={styles.pageTitle}>
            {b.isEditing ? 'Edit Automation' : 'Create Automation'}
          </h1>
        </div>
      </div>

      {b.error && (
        <div id="automation-error-banner" className={styles.errorBanner} role="alert">
          <AppIcon name="alertCircle" />
          <span>{b.error}</span>
        </div>
      )}

      {b.loading ? (
        <div className={styles.skeletonGrid} aria-busy="true">
          <div className={styles.skeletonMain} />
          <div className={styles.skeletonSide} />
        </div>
      ) : (
        <div className={styles.builderGrid}>
          <div className={styles.configColumn}>
            <TriggerSelector selectedTrigger={b.triggerType} onSelect={b.setTriggerType} />
            <AutomationConfigSection
              accounts={b.accounts}
              selectedAccountId={b.selectedAccountId}
              onAccountChange={b.setSelectedAccountId}
              triggerType={b.triggerType}
              triggerConfig={b.triggerConfig}
              onTriggerConfigChange={b.setTriggerConfig}
              mediaList={b.mediaList}
              fieldError={b.fieldError}
            />
            {isCommentTrigger && (
              <CommentReplySection
                replies={b.triggerConfig.commentReplies}
                onChange={(nextReplies) =>
                  b.setTriggerConfig((prev) => ({ ...prev, commentReplies: nextReplies }))
                }
                stepNumber={3}
                fieldError={b.fieldError}
              />
            )}
            <ReplyConfigSection
              replyMessage={b.replyMessage}
              onReplyMessageChange={b.setReplyMessage}
              buttonLabel={b.buttonLabel}
              onButtonLabelChange={b.setButtonLabel}
              buttonUrl={b.buttonUrl}
              onButtonUrlChange={b.setButtonUrl}
              followGateEnabled={b.followGate?.enabled}
              stepNumber={isCommentTrigger ? 4 : 3}
              fieldError={b.fieldError}
            />
            <FollowGateSection
              accountUsername={b.selectedAccount?.username || ''}
              followGate={b.followGate}
              onChange={b.setFollowGate}
              capability={b.followGateCapability}
              couponSummary={b.couponSummary}
              stepNumber={isCommentTrigger ? 5 : 4}
              fieldError={b.fieldError}
            />
            <div className={styles.configActions}>
              <button
                type="button"
                className={styles.draftBtn}
                onClick={() => b.handleSave('draft')}
                disabled={b.loading || Boolean(b.savingMode)}
              >
                {b.savingMode === 'draft' ? 'Saving...' : 'Save as Draft'}
              </button>
              <button
                type="button"
                className={styles.activateBtn}
                onClick={() => b.handleSave('active')}
                disabled={b.loading || Boolean(b.savingMode) || followGateBlocked}
                title={
                  followGateBlocked
                    ? 'Follow to Continue requires Instagram Direct Messaging permission on your connected account'
                    : undefined
                }
              >
                <AppIcon name="zap" />
                <span>{b.savingMode === 'active' ? 'Activating...' : 'Activate Automation'}</span>
              </button>
            </div>
          </div>

          <div className={styles.previewColumn}>
            <MessagePreview
              accountUsername={b.selectedAccount?.username || ''}
              triggerType={b.triggerType}
              triggerConfig={b.triggerConfig}
              followGate={b.followGate}
              replyMessage={b.replyMessage}
              buttonLabel={b.buttonLabel}
              buttonUrl={b.buttonUrl}
            />
          </div>
        </div>
      )}
    </div>
  );
}
