'use client';

import { useState, useEffect } from 'react';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  createBioLinkItem,
  normalizeExternalUrl,
  getLinkBioProfile,
  saveLinkBioProfile,
} from '@/services/linkInBio/linkInBioStore';

export function useLinkInBio({ initialAccountId = '' }) {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [theme, setTheme] = useState('classic');
  const [status, setStatus] = useState('draft');
  const [links, setLinks] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    getConnectedAccount().then((res) => {
      if (!active) return;
      const list = res?.accounts || [];
      setAccounts(list);
      const match = initialAccountId
        ? list.find((a) => a.instagram_user_id === initialAccountId || a.id === initialAccountId)
        : null;
      const chosen = match || list[0];
      if (chosen) {
        const key = chosen.instagram_user_id || chosen.id || '';
        setSelectedAccountId(key);
        const profile = getLinkBioProfile(key, chosen);
        setDisplayName(profile.displayName);
        setBio(profile.bio);
        setTheme(profile.theme);
        setStatus(profile.status);
        setLinks(profile.links);
      }
    });
    return () => { active = false; };
  }, [initialAccountId]);

  const activeAccount = accounts.find(
    (a) => (a.instagram_user_id || a.id) === selectedAccountId
  );

  const handleAccountChange = (nextId) => {
    setSelectedAccountId(nextId);
    const chosen = accounts.find((a) => (a.instagram_user_id || a.id) === nextId);
    const profile = getLinkBioProfile(nextId, chosen || {});
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setTheme(profile.theme);
    setStatus(profile.status);
    setLinks(profile.links);
    setFeedback('');
    setErrorMsg('');
  };

  const handleAddLink = () => {
    setLinks((prev) => [...prev, createBioLinkItem('', '')]);
    setErrorMsg('');
  };

  const handleUpdateLink = (id, field, value) => {
    setLinks((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    setErrorMsg('');
  };

  const handleMoveLink = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= links.length) return;
    setLinks((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleRemoveLink = (id) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
  };

  const persistPage = (nextStatus) => {
    const cleanedLinks = links.map((item) => ({
      ...item,
      title: String(item.title || '').trim(),
      url: normalizeExternalUrl(item.url),
    }));

    if (nextStatus === 'published' && cleanedLinks.every((item) => !item.title || !item.url)) {
      setErrorMsg('Add at least one link with a title and URL before publishing.');
      setFeedback('');
      return;
    }

    const saved = saveLinkBioProfile(selectedAccountId, {
      displayName,
      bio,
      theme,
      links: cleanedLinks,
      status: nextStatus,
    });
    setLinks(saved.links);
    setStatus(saved.status);
    setErrorMsg('');
    setFeedback(
      saved.status === 'published'
        ? 'Your Link in Bio page is published and saved.'
        : 'Link in Bio draft saved.'
    );
  };

  return {
    accounts,
    selectedAccountId,
    activeAccount,
    displayName,
    setDisplayName,
    bio,
    setBio,
    theme,
    setTheme,
    status,
    links,
    feedback,
    errorMsg,
    handleAccountChange,
    handleAddLink,
    handleUpdateLink,
    handleMoveLink,
    handleRemoveLink,
    persistPage,
  };
}
