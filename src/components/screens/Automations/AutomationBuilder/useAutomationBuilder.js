'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  getAutomation,
  createAutomation,
  updateAutomation,
  getInstagramMedia,
  getFollowGateCapability,
} from '@/services/automations/automationsService';
import {
  DEFAULT_TRIGGER_CONFIG,
  DEFAULT_FOLLOW_GATE,
  DEFAULT_REPLY_MESSAGE,
  buildDefaultFollowGate,
  buildTriggerConfigPayload,
  hydrateTriggerConfigState,
  hydrateFollowGateState,
  validateAutomationForm,
} from './automationBuilderUtils';

export function useAutomationBuilder({ editId = null, initialTrigger = 'keyword_dm' }) {
  const router = useRouter();
  const isEditing = Boolean(editId);

  const [loading, setLoading] = useState(true);
  const [savingMode, setSavingMode] = useState(null);
  const [error, setError] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [mediaList, setMediaList] = useState([]);
  const [followGateCapability, setFollowGateCapability] = useState(null);

  const [name, setName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [triggerType, setTriggerType] = useState(initialTrigger);
  const [triggerConfig, setTriggerConfig] = useState(DEFAULT_TRIGGER_CONFIG);
  const [followGate, setFollowGate] = useState(DEFAULT_FOLLOW_GATE);
  const [replyMessage, setReplyMessage] = useState(DEFAULT_REPLY_MESSAGE);
  const [hasButton, setHasButton] = useState(false);
  const [buttonLabel, setButtonLabel] = useState('');
  const [buttonUrl, setButtonUrl] = useState('');

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [igResult, media, capability, existing] = await Promise.all([
          getConnectedAccount(),
          getInstagramMedia(),
          getFollowGateCapability(),
          editId ? getAutomation(editId) : Promise.resolve(null),
        ]);
        if (!active) return;

        const connectedList = igResult?.accounts || [];
        setAccounts(connectedList);
        setMediaList(media || []);
        setFollowGateCapability(capability);

        if (existing) {
          const matchedAccount = connectedList.find(
            (a) => (a.instagram_user_id || a.id) === existing.instagramAccountId
          );
          const accountHandle = matchedAccount?.username || connectedList[0]?.username || '';
          setName(existing.name || '');
          setTriggerType(existing.triggerType || 'keyword_dm');
          setTriggerConfig(hydrateTriggerConfigState(existing.triggerConfig));
          setFollowGate(hydrateFollowGateState(existing, accountHandle));
          setReplyMessage(existing.replyMessage || DEFAULT_REPLY_MESSAGE);
          setHasButton(Boolean(existing.buttonLabel || existing.buttonUrl));
          setButtonLabel(existing.buttonLabel || '');
          setButtonUrl(existing.buttonUrl || '');
          setSelectedAccountId(
            existing.instagramAccountId ||
              connectedList[0]?.instagram_user_id ||
              connectedList[0]?.id ||
              ''
          );
        } else if (connectedList[0]) {
          setSelectedAccountId(connectedList[0].instagram_user_id || connectedList[0].id || '');
          setFollowGate(buildDefaultFollowGate(connectedList[0].username || ''));
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load automation configuration.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, [editId]);

  const selectedAccount = accounts.find(
    (a) => (a.instagram_user_id || a.id) === selectedAccountId
  );

  const handleSave = async (targetStatus) => {
    const validationError = validateAutomationForm({
      name,
      triggerType,
      triggerConfig,
      followGate,
      replyMessage,
      hasButton,
      buttonLabel,
      buttonUrl,
      targetStatus,
      followGateCapability,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSavingMode(targetStatus);
    try {
      const mergedConfig = buildTriggerConfigPayload(triggerType, triggerConfig, followGate);
      const payload = {
        name: name.trim(),
        instagramAccountId: selectedAccountId,
        instagramUsername: selectedAccount?.username || '',
        triggerType,
        triggerConfig: mergedConfig,
        followGate: mergedConfig.followGate,
        replyMessage: replyMessage.trim(),
        buttonLabel: hasButton ? buttonLabel.trim() : '',
        buttonUrl: hasButton ? buttonUrl.trim() : '',
        status: targetStatus,
      };

      if (isEditing) {
        await updateAutomation(editId, payload);
        router.push('/app/automations?notice=updated');
      } else {
        await createAutomation(payload);
        router.push(`/app/automations?notice=${targetStatus === 'active' ? 'activated' : 'draft'}`);
      }
      router.refresh();
    } catch (err) {
      setError(err.message || 'Unable to save automation.');
      setSavingMode(null);
    }
  };

  return {
    isEditing,
    loading,
    savingMode,
    error,
    accounts,
    mediaList,
    followGateCapability,
    selectedAccount,
    name,
    setName,
    selectedAccountId,
    setSelectedAccountId,
    triggerType,
    setTriggerType,
    triggerConfig,
    setTriggerConfig,
    followGate,
    setFollowGate,
    replyMessage,
    setReplyMessage,
    hasButton,
    setHasButton,
    buttonLabel,
    setButtonLabel,
    buttonUrl,
    setButtonUrl,
    handleSave,
  };
}
