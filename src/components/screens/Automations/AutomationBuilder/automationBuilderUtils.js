export const DEFAULT_TRIGGER_CONFIG = {
  keywordsText: '',
  matchMode: 'contains',
  postScope: 'any',
  postReference: '',
  commentMatchMode: 'any',
  storyMatchMode: 'any',
};

export const DEFAULT_REPLY_MESSAGE =
  'Hey! Thanks for reaching out — here is the link you asked for:';

export function buildDefaultFollowGate(accountUsername = '') {
  const cleanHandle = String(accountUsername || '').replace(/^@/, '').trim();
  const handleDisplay = cleanHandle ? `@${cleanHandle}` : 'your Instagram account';
  return {
    enabled: false,
    initialMessage: "Here's the link you requested!",
    initialButtonLabel: 'Unlock Link',
    followRequestMessage: `Hey! Please follow ${handleDisplay} first, then tap "I'm Following" so I can verify and send your link.`,
    visitProfileLabel: 'Visit Profile',
    imFollowingLabel: "I'm Following",
    postFollowMessage: 'Thanks for following! Here is the content you requested:',
    gatedContent: '',
    gatedButtonLabel: '',
    gatedButtonUrl: '',
  };
}

export const DEFAULT_FOLLOW_GATE = buildDefaultFollowGate();

export function parseKeywords(keywordsText) {
  return String(keywordsText || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}

export function buildTriggerConfigPayload(triggerType, triggerConfig, followGate) {
  const keywords = parseKeywords(triggerConfig.keywordsText);
  const gatePayload = {
    enabled: Boolean(followGate?.enabled),
    initialMessage: String(followGate?.initialMessage || '').trim(),
    initialButtonLabel: String(followGate?.initialButtonLabel || '').trim() || 'Unlock Link',
    followRequestMessage: String(followGate?.followRequestMessage || '').trim(),
    visitProfileLabel: String(followGate?.visitProfileLabel || '').trim() || 'Visit Profile',
    imFollowingLabel: String(followGate?.imFollowingLabel || '').trim() || "I'm Following",
    postFollowMessage: String(followGate?.postFollowMessage || '').trim(),
    gatedContent: String(followGate?.gatedContent || '').trim(),
    gatedButtonLabel: String(followGate?.gatedButtonLabel || '').trim(),
    gatedButtonUrl: String(followGate?.gatedButtonUrl || '').trim(),
  };

  if (triggerType === 'keyword_dm') {
    return {
      keywords,
      matchMode: triggerConfig.matchMode || 'contains',
      followGate: gatePayload,
    };
  }

  if (triggerType === 'comment_post') {
    return {
      postScope: triggerConfig.postScope || 'any',
      postReference:
        triggerConfig.postScope === 'specific'
          ? String(triggerConfig.postReference || '').trim()
          : '',
      commentMatchMode: triggerConfig.commentMatchMode || 'any',
      keywords: triggerConfig.commentMatchMode === 'keywords' ? keywords : [],
      followGate: gatePayload,
    };
  }

  return {
    storyMatchMode: triggerConfig.storyMatchMode || 'any',
    keywords: triggerConfig.storyMatchMode === 'keywords' ? keywords : [],
    followGate: gatePayload,
  };
}

export function hydrateTriggerConfigState(triggerConfig = {}) {
  return {
    keywordsText: Array.isArray(triggerConfig.keywords)
      ? triggerConfig.keywords.join(', ')
      : '',
    matchMode: triggerConfig.matchMode || 'contains',
    postScope: triggerConfig.postScope || 'any',
    postReference: triggerConfig.postReference || '',
    commentMatchMode: triggerConfig.commentMatchMode || 'any',
    storyMatchMode: triggerConfig.storyMatchMode || 'any',
  };
}

export function hydrateFollowGateState(existing = {}, accountUsername = '') {
  const defaults = buildDefaultFollowGate(accountUsername);
  const fg = existing?.followGate || existing?.triggerConfig?.followGate || {};
  return {
    enabled: Boolean(fg.enabled),
    initialMessage: fg.initialMessage ?? defaults.initialMessage,
    initialButtonLabel: fg.initialButtonLabel || defaults.initialButtonLabel,
    followRequestMessage: fg.followRequestMessage || defaults.followRequestMessage,
    visitProfileLabel: fg.visitProfileLabel || defaults.visitProfileLabel,
    imFollowingLabel: fg.imFollowingLabel || defaults.imFollowingLabel,
    postFollowMessage: fg.postFollowMessage || defaults.postFollowMessage,
    gatedContent: fg.gatedContent || '',
    gatedButtonLabel: fg.gatedButtonLabel || '',
    gatedButtonUrl: fg.gatedButtonUrl || '',
  };
}

export function validateAutomationForm({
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
}) {
  if (!name.trim()) return 'Please enter an automation name.';

  if (targetStatus === 'active') {
    if (followGate?.enabled && !followGateCapability?.supported) {
      return (
        followGateCapability?.limitation ||
        'Follow to Continue cannot be activated because the connected Instagram account lacks Messaging permissions.'
      );
    }
    if (triggerType === 'keyword_dm' && parseKeywords(triggerConfig.keywordsText).length === 0) {
      return 'Add at least one trigger keyword before activating.';
    }
    if (
      triggerType === 'comment_post' &&
      triggerConfig.postScope === 'specific' &&
      !String(triggerConfig.postReference || '').trim()
    ) {
      return 'Select or enter a target Instagram post before activating.';
    }
    if (followGate?.enabled) {
      if (!String(followGate.initialMessage || '').trim()) {
        return 'Please enter an initial DM message before activating.';
      }
      if (!String(followGate.followRequestMessage || '').trim()) {
        return 'Please enter a follow request message before activating.';
      }
      if (!String(followGate.postFollowMessage || '').trim()) {
        return 'Please enter a post-follow success message before activating.';
      }
    } else if (!replyMessage.trim()) {
      return 'Please enter an automated DM reply message before activating.';
    }
  }

  if (followGate?.enabled) {
    const gLabel = String(followGate.gatedButtonLabel || '').trim();
    const gUrl = String(followGate.gatedButtonUrl || '').trim();
    if ((gLabel && !gUrl) || (!gLabel && gUrl)) {
      return 'Enter both a link button label and URL for the gated link, or leave both blank.';
    }
    if (gUrl && !/^https?:\/\/.+/i.test(gUrl)) {
      return 'Gated link URL must begin with http:// or https://.';
    }
  }

  if (!followGate?.enabled && hasButton) {
    if (!buttonLabel.trim() || !buttonUrl.trim()) {
      return 'Enter both a button label and URL, or uncheck the optional link button.';
    }
    if (!/^https?:\/\/.+/i.test(buttonUrl.trim())) {
      return 'Button URL must begin with http:// or https://.';
    }
  }

  return null;
}
