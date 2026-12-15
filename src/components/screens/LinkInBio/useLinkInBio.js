'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  createBioLinkItem,
  createSocialLinkItem,
  isValidDestinationUrl,
  listLinkBioPages,
  createLinkBioPage,
  updateLinkBioPage,
  publishLinkBioPage,
  unpublishLinkBioPage,
  checkLinkBioSlug,
  uploadLinkBioImage,
} from '@/services/linkInBio/linkInBioService';
import { DEFAULT_THEME } from '@/services/linkInBio/linkInBioThemes';

const ALLOWED_IMG_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_IMG_BYTES = 5 * 1024 * 1024;

function toComparableDraft(d) {
  return JSON.stringify({
    slug: String(d.slug || '').trim().toLowerCase(),
    displayName: String(d.displayName || '').trim(),
    username: String(d.username || '').trim(),
    bio: String(d.bio || '').trim(),
    verifiedBadge: Boolean(d.verifiedBadge),
    profileImageKey: d.profileImageKey || null,
    profileImageUrl: d.profileImageUrl || null,
    theme: d.theme || DEFAULT_THEME,
    links: (d.links || []).map((l) => ({
      id: l.id,
      title: l.title,
      description: l.description || '',
      url: l.url,
      iconName: l.iconName || '',
      thumbnailKey: l.thumbnailKey || null,
      enabled: l.enabled !== false,
    })),
    socialLinks: (d.socialLinks || []).map((s) => ({
      id: s.id,
      platform: s.platform,
      url: s.url,
    })),
  });
}

function hydratePageToDraft(page) {
  return {
    id: page.id,
    slug: page.slug || '',
    displayName: page.displayName || '',
    username: page.username || '',
    bio: page.bio || '',
    verifiedBadge: Boolean(page.verifiedBadge),
    profileImageKey: page.profileImageKey || null,
    profileImageUrl: page.profileImageUrl || '',
    theme: { ...DEFAULT_THEME, ...(page.theme || {}) },
    links: Array.isArray(page.links) ? page.links : [],
    socialLinks: Array.isArray(page.socialLinks) ? page.socialLinks : [],
    status: page.status || 'draft',
    viewCount: Number(page.viewCount || 0),
    totalClicks: Number(page.totalClicks || 0),
    analytics: page.analytics || {
      promotionalVisits: 0,
      continueClicks: 0,
      hasEvents: false,
      socialLinks: [],
    },
  };
}

export function useLinkInBio({ initialAccountId = '' }) {
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [pages, setPages] = useState([]);
  const [draft, setDraft] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState('');

  const [activeTab, setActiveTab] = useState('links');
  const [mobilePane, setMobilePane] = useState('editor');
  const [slugStatus, setSlugStatus] = useState({ checking: false, available: true, reason: null });
  const [savingAction, setSavingAction] = useState(null);
  const [uploadingTarget, setUploadingTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((a) => (a.instagram_user_id || a.id) === selectedAccountId) || accounts[0] || null,
    [accounts, selectedAccountId]
  );

  const loadWorkspaceForAccount = useCallback((accountKey, pageList) => {
    const matched =
      pageList.find((p) => p.instagramAccountId === accountKey) ||
      (pageList.length === 1 && !pageList[0].instagramAccountId ? pageList[0] : null) ||
      null;
    if (matched) {
      const nextDraft = hydratePageToDraft(matched);
      setDraft(nextDraft);
      setSavedSnapshot(toComparableDraft(nextDraft));
    } else {
      setDraft(null);
      setSavedSnapshot('');
    }
    setSlugStatus({ checking: false, available: true, reason: null });
    setFeedback('');
    setErrorMsg('');
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [igRes, pageList] = await Promise.all([
          getConnectedAccount(),
          listLinkBioPages().catch((err) => {
            setErrorMsg(err.message);
            return [];
          }),
        ]);
        if (!active) return;
        const list = igRes?.accounts || [];
        setAccounts(list);
        setPages(pageList || []);

        const matchedAcc = initialAccountId
          ? list.find((a) => a.instagram_user_id === initialAccountId || a.id === initialAccountId)
          : null;
        const chosen = matchedAcc || list[0];
        const key = chosen?.instagram_user_id || chosen?.id || '';
        setSelectedAccountId(key);
        loadWorkspaceForAccount(key, pageList || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, [initialAccountId, loadWorkspaceForAccount]);

  const hasUnsavedChanges = useMemo(() => {
    if (!draft) return false;
    return toComparableDraft(draft) !== savedSnapshot;
  }, [draft, savedSnapshot]);

  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleAccountChange = (nextKey) => {
    if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Switch accounts anyway?')) {
      return;
    }
    setSelectedAccountId(nextKey);
    loadWorkspaceForAccount(nextKey, pages);
  };

  const applySavedPage = (savedPage, message) => {
    const nextDraft = hydratePageToDraft(savedPage);
    setPages((prev) =>
      prev.some((p) => p.id === savedPage.id)
        ? prev.map((p) => (p.id === savedPage.id ? savedPage : p))
        : [savedPage, ...prev]
    );
    setDraft(nextDraft);
    setSavedSnapshot(toComparableDraft(nextDraft));
    setErrorMsg('');
    if (message) setFeedback(message);
  };

  const handleCreatePage = async () => {
    setSavingAction('creating');
    setErrorMsg('');
    try {
      const handle = selectedAccount?.username || '';
      const created = await createLinkBioPage({
        instagramAccountId: selectedAccountId || '',
        slug: handle || '',
        displayName: selectedAccount?.account_name || (handle ? `@${handle}` : 'Creator Page'),
        username: handle,
        bio: 'Check out my latest content, resources, and featured links below.',
        profileImageUrl: selectedAccount?.profile_picture_url || null,
        theme: DEFAULT_THEME,
        links: [],
        socialLinks: handle
          ? [createSocialLinkItem('instagram', `https://instagram.com/${handle.replace(/^@/, '')}`)]
          : [],
        status: 'draft',
      });
      applySavedPage(created, 'Link in Bio page created. Add your links and customize your page.');
      setActiveTab('links');
    } catch (err) {
      setErrorMsg(err.message || "We couldn't create your Link in Bio page.");
    } finally {
      setSavingAction(null);
    }
  };

  const updateDraftField = (patch) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setFeedback('');
    setErrorMsg('');
  };

  const handleSlugChange = async (rawSlug) => {
    updateDraftField({ slug: rawSlug });
    const cleaned = String(rawSlug || '').trim();
    if (cleaned.length < 2) {
      setSlugStatus({ checking: false, available: false, reason: 'Minimum 2 characters required.' });
      return;
    }
    setSlugStatus((prev) => ({ ...prev, checking: true }));
    const res = await checkLinkBioSlug(cleaned, draft?.id || '');
    setSlugStatus({ checking: false, available: Boolean(res.available), reason: res.reason || null });
  };

  const handleUploadImage = async (file, assetType, linkId = null) => {
    if (!file || !draft) return;
    if (!ALLOWED_IMG_TYPES.has(file.type)) {
      setErrorMsg('Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMG_BYTES) {
      setErrorMsg('Image size must be 5 MB or less.');
      return;
    }
    setUploadingTarget(linkId || assetType);
    setErrorMsg('');
    try {
      const uploaded = await uploadLinkBioImage({ pageId: draft.id, assetType, file });
      if (assetType === 'avatar') {
        updateDraftField({ profileImageKey: uploaded.storageKey, profileImageUrl: uploaded.previewUrl });
      } else if (linkId) {
        setDraft((prev) =>
          prev
            ? {
                ...prev,
                links: prev.links.map((l) =>
                  l.id === linkId ? { ...l, thumbnailKey: uploaded.storageKey, thumbnailUrl: uploaded.previewUrl } : l
                ),
              }
            : prev
        );
      }
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed. Please try again.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleAddLink = () => {
    if (!draft) return;
    updateDraftField({ links: [...draft.links, createBioLinkItem('', '')] });
  };

  const handleUpdateLink = (id, field, value) => {
    if (!draft) return;
    updateDraftField({
      links: draft.links.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    });
  };

  const handleReorderLinks = (fromIdx, toIdx) => {
    if (!draft || fromIdx === toIdx || toIdx < 0 || toIdx >= draft.links.length) return;
    const copy = [...draft.links];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    updateDraftField({ links: copy });
  };

  const handleRemoveLink = (id) => {
    if (!draft) return;
    updateDraftField({ links: draft.links.filter((l) => l.id !== id) });
  };

  const handleAddSocial = (platform = 'instagram') => {
    if (!draft) return;
    updateDraftField({ socialLinks: [...draft.socialLinks, createSocialLinkItem(platform, '')] });
  };

  const handleUpdateSocial = (id, field, value) => {
    if (!draft) return;
    updateDraftField({
      socialLinks: draft.socialLinks.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    });
  };

  const handleRemoveSocial = (id) => {
    if (!draft) return;
    updateDraftField({ socialLinks: draft.socialLinks.filter((s) => s.id !== id) });
  };

  const validateBeforeSave = (requirePublishReady = false) => {
    if (!draft) return 'Create a page first.';
    if (!draft.slug || draft.slug.trim().length < 2) return 'Enter a valid page URL slug.';
    if (requirePublishReady && !draft.displayName.trim()) return 'Display name is required before publishing.';

    for (let i = 0; i < draft.links.length; i += 1) {
      const link = draft.links[i];
      if (!link.title.trim() && !link.url.trim()) continue;
      if (!link.title.trim()) return `Link #${i + 1} needs a title.`;
      if (!isValidDestinationUrl(link.url)) return `Enter a valid URL (https://...) for "${link.title}".`;
    }

    if (requirePublishReady) {
      const validEnabled = draft.links.filter(
        (l) => l.enabled !== false && l.title.trim() && isValidDestinationUrl(l.url)
      );
      if (validEnabled.length === 0) {
        return 'Add and enable at least one complete link before publishing.';
      }
    }
    return null;
  };

  const buildPayload = () => ({
    slug: draft.slug,
    displayName: draft.displayName,
    username: draft.username,
    bio: draft.bio,
    verifiedBadge: draft.verifiedBadge,
    profileImageKey: draft.profileImageKey,
    profileImageUrl: draft.profileImageUrl,
    theme: draft.theme,
    links: draft.links,
    socialLinks: draft.socialLinks,
  });

  const handleSaveDraft = async () => {
    const err = validateBeforeSave(false);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setSavingAction('draft');
    setErrorMsg('');
    try {
      const saved = await updateLinkBioPage(draft.id, buildPayload());
      applySavedPage(saved, 'Changes saved.');
    } catch (apiErr) {
      setErrorMsg(apiErr.message || "We couldn't save your changes.");
    } finally {
      setSavingAction(null);
    }
  };

  const handlePublish = async () => {
    const err = validateBeforeSave(true);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setSavingAction('publish');
    setErrorMsg('');
    try {
      const published = await publishLinkBioPage(draft.id, buildPayload());
      if (published?.status !== 'published') {
        throw new Error('Publication could not be confirmed. Please try again.');
      }
      applySavedPage(
        published,
        draft.status === 'published' ? 'Published page updated.' : 'Your Link in Bio page is now live!'
      );
    } catch (apiErr) {
      setErrorMsg(apiErr.message || "We couldn't publish your page.");
    } finally {
      setSavingAction(null);
    }
  };

  const handleUnpublish = async () => {
    if (!draft) return;
    setSavingAction('unpublish');
    setErrorMsg('');
    try {
      const updated = await unpublishLinkBioPage(draft.id);
      applySavedPage(updated, 'Your page is now unpublished and hidden from visitors.');
    } catch (apiErr) {
      setErrorMsg(apiErr.message || "We couldn't unpublish your page.");
    } finally {
      setSavingAction(null);
    }
  };

  const publicUrl =
    typeof window !== 'undefined' && draft?.slug
      ? `${window.location.origin}/bio/${draft.slug}`
      : draft?.slug
      ? `/bio/${draft.slug}`
      : '';

  const handleCopyPublicUrl = async () => {
    if (!publicUrl || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setErrorMsg('Could not copy URL to clipboard.');
    }
  };

  return {
    loading, accounts, selectedAccountId, selectedAccount, draft,
    activeTab, setActiveTab, mobilePane, setMobilePane,
    slugStatus, savingAction, uploadingTarget, feedback, setFeedback, errorMsg, setErrorMsg,
    hasUnsavedChanges, publicUrl, copiedUrl,
    handleAccountChange, handleCreatePage, updateDraftField, handleSlugChange,
    handleUploadImage, handleAddLink, handleUpdateLink, handleReorderLinks, handleRemoveLink,
    handleAddSocial, handleUpdateSocial, handleRemoveSocial,
    handleSaveDraft, handlePublish, handleUnpublish, handleCopyPublicUrl,
  };
}
