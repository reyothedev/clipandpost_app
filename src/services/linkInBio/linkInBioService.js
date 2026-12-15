import { apiFetch } from '@/lib/apiClient';
import { directUploadBlobToR2 } from '@/services/upload/uploadManager';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000'
).replace(/\/+$/, '');

function createLocalId(prefix = 'lbl') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createBioLinkItem(title = '', url = '') {
  return {
    id: createLocalId('lbl'),
    title,
    url,
    iconName: '',
    thumbnailKey: null,
    thumbnailUrl: null,
    enabled: true,
    clickCount: 0,
  };
}

export function createSocialLinkItem(platform = 'instagram', url = '') {
  return {
    id: createLocalId('soc'),
    platform,
    url,
  };
}

export function isValidDestinationUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function listLinkBioPages() {
  const res = await apiFetch('/api/link-in-bio/pages', {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Unable to load your Link in Bio pages.');
  }
  return data.pages || [];
}

export async function createLinkBioPage(payload) {
  const res = await apiFetch('/api/link-in-bio/pages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't create your Link in Bio page.");
  }
  return data.page;
}

export async function updateLinkBioPage(id, payload) {
  const res = await apiFetch(`/api/link-in-bio/pages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't save your Link in Bio changes.");
  }
  return data.page;
}

export async function publishLinkBioPage(id, payload) {
  const res = await apiFetch(`/api/link-in-bio/pages/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't publish your Link in Bio page.");
  }
  return data.page;
}

export async function unpublishLinkBioPage(id) {
  const res = await apiFetch(`/api/link-in-bio/pages/${encodeURIComponent(id)}/unpublish`, {
    method: 'POST',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't unpublish your Link in Bio page.");
  }
  return data.page;
}

export async function deleteLinkBioPage(id) {
  const res = await apiFetch(`/api/link-in-bio/pages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't delete this Link in Bio page.");
  }
  return true;
}

export async function checkLinkBioSlug(slug, excludeId = '') {
  const params = new URLSearchParams({ slug: String(slug || '').trim() });
  if (excludeId) params.set('excludeId', excludeId);
  const res = await apiFetch(`/api/link-in-bio/slug-available?${params.toString()}`, {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    return { available: false, reason: data.error || 'Could not check URL availability.' };
  }
  return data;
}

export async function uploadLinkBioImage({ pageId = 'draft', assetType = 'avatar', file }) {
  if (!file) throw new Error('Select an image file to upload.');
  const mimeType = file.type || 'image/jpeg';
  const presignRes = await apiFetch('/api/link-in-bio/upload/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pageId, assetType, mimeType }),
  });
  const presignData = await presignRes.json().catch(() => ({}));
  if (!presignRes.ok || !presignData.success || !presignData.uploadUrl) {
    throw new Error(presignData.error || 'Unable to prepare image upload.');
  }

  await directUploadBlobToR2(presignData.uploadUrl, file, mimeType);
  return {
    storageKey: presignData.storageKey,
    previewUrl: presignData.previewUrl || URL.createObjectURL(file),
  };
}

export async function fetchPublicLinkBioPage(slug) {
  const res = await fetch(`${API_BASE}/api/link-in-bio/public/${encodeURIComponent(slug)}`, {
    method: 'GET',
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success || !data.page) {
    return {
      found: false,
      reason: data.reason || (res.status === 404 ? 'NOT_FOUND' : 'ERROR'),
      error: data.error || 'This page is unavailable.',
    };
  }
  return { found: true, page: data.page };
}

export async function trackPublicPageView(slug) {
  if (!slug) return;
  await fetch(`${API_BASE}/api/link-in-bio/public/${encodeURIComponent(slug)}/view`, {
    method: 'POST',
    keepalive: true,
  }).catch(() => {});
}

export function trackPublicLinkClick(slug, linkId) {
  if (!slug || !linkId) return;
  const url = `${API_BASE}/api/link-in-bio/public/${encodeURIComponent(slug)}/links/${encodeURIComponent(linkId)}/click`;
  fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
}
