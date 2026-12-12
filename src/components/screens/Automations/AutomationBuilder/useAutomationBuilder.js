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
  DEFAULT_BUTTON_LABEL,
  buildDefaultFollowGate,
  buildTriggerConfigPayload,
  buildAutomationDisplayName,
  hydrateTriggerConfigState,
  hydrateFollowGateState,
  validateAutomationForm,
  mapApiErrorToField,
} from './automationBuilderUtils';

function scrollToTarget(targetId) {
  if (typeof window === 'undefined' || !targetId) return;
  window.requestAnimationFrame(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (typeof el.focus === 'function') {
      el.focus({ preventScroll: true });
    }
  });
}

export function useAutomationBuilder({ editId = null, initialTrigger = 'comment_post' }) {
  const router = useRouter();
  const isEditing = Boolean(editId);

  const [loading, setLoading] = useState(true);
  const [savingMode, setSavingMode] = useState(null);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [mediaList, setMediaList] = useState([]);
  const [followGateCapability, setFollowGateCapability] = useState(null);
  const [couponSummary, setCouponSummary] = useState(null);

  const [existingName, setExistingName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [triggerType, setTriggerType] = useState(initialTrigger);
  const [triggerConfig, setTriggerConfig] = useState(DEFAULT_TRIGGER_CONFIG);
  const [followGate, setFollowGate] = useState(DEFAULT_FOLLOW_GATE);
  const [replyMessage, setReplyMessage] = useState(DEFAULT_REPLY_MESSAGE);
  const [buttonLabel, setButtonLabel] = useState(DEFAULT_BUTTON_LABEL);
  const [buttonUrl, setButtonUrl] = useState('');

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [igResult, existing] = await Promise.all([
          getConnectedAccount(),
          editId ? getAutomation(editId) : Promise.resolve(null),
        ]);
        if (!active) return;

        const connectedList = igResult?.accounts || [];
        setAccounts(connectedList);

        const initialAccId = existing
          ? existing.instagramAccountId ||
            connectedList[0]?.instagram_user_id ||
            connectedList[0]?.id ||
            ''
          : connectedList[0]?.instagram_user_id || connectedList[0]?.id || '';

        const [media, capability] = await Promise.all([
          getInstagramMedia(initialAccId),
          getFollowGateCapability(initialAccId),
        ]);
        if (!active) return;

        setMediaList(media || []);
        setFollowGateCapability(capability);

        if (existing) {
          const matchedAccount = connectedList.find(
            (a) => (a.instagram_user_id || a.id) === existing.instagramAccountId
          );
          const accountHandle = matchedAccount?.username || connectedList[0]?.username || '';
          setExistingName(existing.name || '');
          setTriggerType(existing.triggerType || 'keyword_dm');
          setTriggerConfig(hydrateTriggerConfigState(existing.triggerConfig));
          setFollowGate(hydrateFollowGateState(existing, accountHandle));
          setCouponSummary(existing.couponSummary || null);
          setReplyMessage(existing.replyMessage || DEFAULT_REPLY_MESSAGE);
          setButtonLabel(existing.buttonLabel || DEFAULT_BUTTON_LABEL);
          setButtonUrl(existing.buttonUrl || '');
          setSelectedAccountId(initialAccId);
        } else if (connectedList[0]) {
          setSelectedAccountId(initialAccId);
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

  const withClearError = (setter) => (value) => {
    setFieldError(null);
    setter(value);
  };

  const selectedAccount = accounts.find(
    (a) => (a.instagram_user_id || a.id) === selectedAccountId
  );

  const handleAccountChange = async (nextAccountId) => {
    setFieldError(null);
    setSelectedAccountId(nextAccountId);
    const nextAccount = accounts.find((a) => (a.instagram_user_id || a.id) === nextAccountId);
    if (nextAccount?.username) {
      setFollowGate((prev) => ({
        ...prev,
        visitProfileUrl: `https://instagram.com/${nextAccount.username.replace(/^@/, '')}`,
      }));
    }
    const [nextMedia, nextCap] = await Promise.all([
      getInstagramMedia(nextAccountId),
      getFollowGateCapability(nextAccountId),
    ]);
    setMediaList(nextMedia || []);
    setFollowGateCapability(nextCap);
  };

  const handleSave = async (targetStatus) => {
    const validationError = validateAutomationForm({
      triggerType,
      triggerConfig,
      followGate,
      replyMessage,
      buttonLabel,
      buttonUrl,
      targetStatus,
      followGateCapability,
    });
    if (validationError) {
      setError(null);
      setFieldError(validationError);
      scrollToTarget(validationError.targetId);
      return;
    }

    setError(null);
    setFieldError(null);
    setSavingMode(targetStatus);
    try {
      const mergedConfig = buildTriggerConfigPayload(triggerType, triggerConfig, followGate);
      const resolvedName =
        (isEditing && existingName.trim()) ||
        buildAutomationDisplayName({ triggerType, triggerConfig });
      const payload = {
        name: resolvedName,
        instagramAccountId: selectedAccountId,
        instagramUsername: selectedAccount?.username || '',
        triggerType,
        triggerConfig: mergedConfig,
        followGate: mergedConfig.followGate,
        replyMessage: replyMessage.trim(),
        buttonLabel: buttonLabel.trim(),
        buttonUrl: buttonUrl.trim(),
        status: targetStatus,
      };

      if (isEditing) {
        await updateAutomation(editId, payload);
        router.push('/automations?notice=updated');
      } else {
        await createAutomation(payload);
        router.push(`/automations?notice=${targetStatus === 'active' ? 'activated' : 'draft'}`);
      }
      router.refresh();
    } catch (err) {
      const mapped = mapApiErrorToField(err.message, triggerType);
      if (mapped) {
        setError(null);
        setFieldError(mapped);
        scrollToTarget(mapped.targetId);
      } else {
        setFieldError(null);
        setError(err.message || 'Unable to save automation.');
        scrollToTarget('automation-error-banner');
      }
      setSavingMode(null);
    }
  };

  return {
    isEditing,
    loading,
    savingMode,
    error,
    fieldError,
    accounts,
    mediaList,
    followGateCapability,
    couponSummary,
    selectedAccount,
    selectedAccountId,
    setSelectedAccountId: handleAccountChange,
    triggerType,
    setTriggerType: withClearError(setTriggerType),
    triggerConfig,
    setTriggerConfig: withClearError(setTriggerConfig),
    followGate,
    setFollowGate: withClearError(setFollowGate),
    replyMessage,
    setReplyMessage: withClearError(setReplyMessage),
    buttonLabel,
    setButtonLabel: withClearError(setButtonLabel),
    buttonUrl,
    setButtonUrl: withClearError(setButtonUrl),
    handleSave,
  };
}
