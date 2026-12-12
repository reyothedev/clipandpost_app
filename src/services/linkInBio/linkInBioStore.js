const STORAGE_KEY = 'cp_link_in_bio_v1';

export const LINK_BIO_THEMES = [
  { id: 'classic', label: 'Clean White' },
  { id: 'soft-blue', label: 'Soft Blue' },
  { id: 'navy', label: 'Midnight Navy' },
];

function createId(prefix = 'bio-link') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readAllProfiles() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllProfiles(profiles) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function createBioLinkItem(title = '', url = '') {
  return {
    id: createId(),
    title,
    url,
    enabled: true,
  };
}

export function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getLinkBioProfile(accountId, accountMeta = {}) {
  const key = accountId || 'default';
  const all = readAllProfiles();
  const saved = all[key];
  const fallbackName = accountMeta.account_name || (accountMeta.username ? `@${accountMeta.username}` : 'Creator Page');

  if (!saved || typeof saved !== 'object') {
    return {
      accountId: key,
      displayName: fallbackName,
      bio: 'Watch my latest Reels, resources, and featured links below.',
      theme: 'classic',
      status: 'draft',
      links: [],
      updatedAt: null,
    };
  }

  return {
    accountId: key,
    displayName: typeof saved.displayName === 'string' ? saved.displayName : fallbackName,
    bio: typeof saved.bio === 'string' ? saved.bio : '',
    theme: LINK_BIO_THEMES.some((t) => t.id === saved.theme) ? saved.theme : 'classic',
    status: saved.status === 'published' ? 'published' : 'draft',
    links: Array.isArray(saved.links) ? saved.links : [],
    updatedAt: saved.updatedAt || null,
  };
}

export function saveLinkBioProfile(accountId, data) {
  const key = accountId || 'default';
  const all = readAllProfiles();
  const next = {
    accountId: key,
    displayName: String(data.displayName || '').trim(),
    bio: String(data.bio || '').trim(),
    theme: LINK_BIO_THEMES.some((t) => t.id === data.theme) ? data.theme : 'classic',
    status: data.status === 'published' ? 'published' : 'draft',
    links: Array.isArray(data.links) ? data.links : [],
    updatedAt: new Date().toISOString(),
  };
  all[key] = next;
  writeAllProfiles(all);
  return next;
}
