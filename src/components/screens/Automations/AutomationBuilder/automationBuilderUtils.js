export const DEFAULT_COMMENT_REPLIES = [
  'Sent you a DM! Check your inbox',
  'Just sent the link your way',
  'Check your DMs — details sent!',
];

export const DEFAULT_TRIGGER_CONFIG = {
  keywordsText: '',
  matchMode: 'contains',
  postScope: 'any',
  postReference: '',
  commentMatchMode: 'any',
  commentReplies: [...DEFAULT_COMMENT_REPLIES],
  storyMatchMode: 'any',
};

export const DEFAULT_REPLY_MESSAGE =
  'Thanks for showing interest! Your link is just one tap away. 👇';
export const DEFAULT_BUTTON_LABEL = 'Get Link';

export function buildDefaultFollowGate(accountUsername = '') {
  const cleanHandle = String(accountUsername || '').replace(/^@/, '').trim();
  const handleDisplay = cleanHandle ? `@${cleanHandle}` : 'your Instagram account';
  return {
    enabled: false,
    initialMessage: '',
    initialButtonLabel: 'Get Link',
    followRequestMessage: `Hey! Please follow ${handleDisplay} first, then tap "I'm Following" so I can verify and send your link.`,
    visitProfileLabel: 'Visit Profile',
    imFollowingLabel: "I'm Following",
    postFollowMessage: 'Thanks for following! Here is the content you requested:',
    gatedContent: '',
    gatedButtonLabel: '',
    gatedButtonUrl: '',
    preventDuplicateDelivery: true,
    autoTagsText: '',
    captureEmail: false,
    emailPromptMessage:
      'Almost there! Reply with your best email address so I can send your exclusive access & link.',
    couponCodesText: '',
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
  const autoTags = String(followGate?.autoTagsText || '')
    .split(',')
    .map((s) => s.trim().toLowerCase().replace(/\s+/g, '-'))
    .filter(Boolean);

  const couponCodes = Array.from(
    new Set(
      String(followGate?.couponCodesText || '')
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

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
    preventDuplicateDelivery: followGate?.preventDuplicateDelivery !== false,
    autoTags,
    captureEmail: Boolean(followGate?.captureEmail),
    emailPromptMessage: String(followGate?.emailPromptMessage || '').trim(),
    couponCodes,
  };

  if (triggerType === 'keyword_dm') {
    return {
      keywords,
      matchMode: triggerConfig.matchMode || 'contains',
      followGate: gatePayload,
    };
  }

  if (triggerType === 'comment_post') {
    const commentReplies = (Array.isArray(triggerConfig.commentReplies)
      ? triggerConfig.commentReplies
      : DEFAULT_COMMENT_REPLIES
    )
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .slice(0, 5);

    return {
      postScope: triggerConfig.postScope || 'any',
      postReference:
        triggerConfig.postScope === 'specific'
          ? String(triggerConfig.postReference || '').trim()
          : '',
      commentMatchMode: triggerConfig.commentMatchMode || 'any',
      keywords: triggerConfig.commentMatchMode === 'keywords' ? keywords : [],
      commentReplies,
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
  const existingReplies = Array.isArray(triggerConfig.commentReplies)
    ? triggerConfig.commentReplies.filter((r) => typeof r === 'string').slice(0, 5)
    : [];

  return {
    keywordsText: Array.isArray(triggerConfig.keywords)
      ? triggerConfig.keywords.join(', ')
      : '',
    matchMode: triggerConfig.matchMode || 'contains',
    postScope: triggerConfig.postScope || 'any',
    postReference: triggerConfig.postReference || '',
    commentMatchMode: triggerConfig.commentMatchMode || 'any',
    commentReplies:
      existingReplies.length > 0 ? existingReplies : [...DEFAULT_COMMENT_REPLIES],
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
    preventDuplicateDelivery: fg.preventDuplicateDelivery !== false,
    autoTagsText: Array.isArray(fg.autoTags) ? fg.autoTags.join(', ') : '',
    captureEmail: Boolean(fg.captureEmail),
    emailPromptMessage: fg.emailPromptMessage || defaults.emailPromptMessage,
    couponCodesText: Array.isArray(fg.couponCodes) ? fg.couponCodes.join('\n') : '',
  };
}

export function buildAutomationDisplayName({ triggerType, triggerConfig }) {
  const keywords = parseKeywords(triggerConfig?.keywordsText);
  const kwSuffix = keywords.length > 0 ? `: ${keywords.slice(0, 2).join(', ')}` : '';
  if (triggerType === 'comment_post') {
    if (kwSuffix) return `Comment${kwSuffix}`;
    return triggerConfig?.postScope === 'specific'
      ? 'Comment on Specific Post'
      : 'Comment on a Post';
  }
  if (triggerType === 'story_reply') {
    return kwSuffix ? `Story Reply${kwSuffix}` : 'Story Reply';
  }
  return kwSuffix ? `Keyword DM${kwSuffix}` : 'Keyword in DM';
}

function keywordsTargetId(triggerType) {
  if (triggerType === 'comment_post') return 'comment-keywords-input';
  if (triggerType === 'story_reply') return 'story-keywords-input';
  return 'dm-keywords-input';
}

export function validateAutomationForm({
  triggerType,
  triggerConfig,
  followGate,
  replyMessage,
  buttonLabel,
  buttonUrl,
  targetStatus,
  followGateCapability,
}) {
  if (targetStatus === 'active') {
    if (followGate?.enabled && !followGateCapability?.supported) {
      return {
        field: 'followGateSection',
        targetId: 'follow-gate-section',
        message:
          followGateCapability?.limitation ||
          'Follow to Continue cannot be activated until Direct Messaging permissions are enabled for your connected Instagram account.',
      };
    }
    if (triggerType === 'keyword_dm' && parseKeywords(triggerConfig.keywordsText).length === 0) {
      return {
        field: 'keywordsText',
        targetId: 'dm-keywords-input',
        message: 'Add at least one trigger keyword before activating.',
      };
    }
    if (
      triggerType === 'comment_post' &&
      triggerConfig.postScope === 'specific' &&
      !String(triggerConfig.postReference || '').trim()
    ) {
      return {
        field: 'postReference',
        targetId: 'specific-post-input',
        message: 'Select or enter a target Instagram post before activating.',
      };
    }
    if (triggerType === 'comment_post') {
      const rawReplies = Array.isArray(triggerConfig.commentReplies)
        ? triggerConfig.commentReplies
        : [];
      const validReplies = rawReplies.map((r) => String(r || '').trim()).filter(Boolean);
      const firstEmptyIdx = rawReplies.findIndex((r) => !String(r || '').trim());
      const replyTargetId =
        firstEmptyIdx >= 0 ? `comment-reply-input-${firstEmptyIdx}` : 'comment-reply-input-0';
      if (validReplies.length < 3) {
        return {
          field: 'commentReplies',
          targetId: replyTargetId,
          message: 'Please enter at least 3 comment replies before activating.',
        };
      }
      if (validReplies.length > 5) {
        return {
          field: 'commentReplies',
          targetId: 'comment-reply-input-0',
          message: 'You can add up to 5 comment replies.',
        };
      }
    }
    if (!replyMessage.trim()) {
      return {
        field: 'replyMessage',
        targetId: 'reply-message-editor',
        message: 'Please enter a DM message before activating.',
      };
    }
    if (followGate?.enabled) {
      if (!String(followGate.followRequestMessage || '').trim()) {
        return {
          field: 'followRequestMessage',
          targetId: 'follow-request-message',
          message: 'Please enter a follow request message before activating.',
        };
      }
      if (!String(followGate.postFollowMessage || '').trim()) {
        return {
          field: 'postFollowMessage',
          targetId: 'post-follow-message',
          message: 'Please enter a post-follow success message before activating.',
        };
      }
    }
  }

  if (buttonUrl.trim()) {
    if (!buttonLabel.trim()) {
      return {
        field: 'buttonLabel',
        targetId: 'button-label-input',
        message: 'Please enter a button label for your Link URL.',
      };
    }
    if (!/^https?:\/\/.+/i.test(buttonUrl.trim())) {
      return {
        field: 'buttonUrl',
        targetId: 'button-url-input',
        message: 'Link URL must begin with http:// or https://.',
      };
    }
  }

  return null;
}

export function mapApiErrorToField(message, triggerType) {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();
  if (!text) return null;
  if (lower.includes('keyword')) {
    return { field: 'keywordsText', targetId: keywordsTargetId(triggerType), message: text };
  }
  if (lower.includes('target instagram post')) {
    return { field: 'postReference', targetId: 'specific-post-input', message: text };
  }
  if (lower.includes('comment repl')) {
    return { field: 'commentReplies', targetId: 'comment-reply-input-0', message: text };
  }
  if (lower.includes('dm message')) {
    return { field: 'replyMessage', targetId: 'reply-message-editor', message: text };
  }
  if (lower.includes('follow request message')) {
    return { field: 'followRequestMessage', targetId: 'follow-request-message', message: text };
  }
  if (lower.includes('post-follow success message')) {
    return { field: 'postFollowMessage', targetId: 'post-follow-message', message: text };
  }
  if (lower.includes('button label')) {
    return { field: 'buttonLabel', targetId: 'button-label-input', message: text };
  }
  if (lower.includes('link url') || lower.includes('button url')) {
    return { field: 'buttonUrl', targetId: 'button-url-input', message: text };
  }
  return null;
}
