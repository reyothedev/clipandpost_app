import { apiFetch } from '@/lib/apiClient';

export async function listAutomations() {
  const res = await apiFetch('/api/automations', {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Something went wrong while loading your automations.');
  }
  return data.automations || [];
}

export async function getAutomation(id) {
  const res = await apiFetch(`/api/automations/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Something went wrong while loading this automation.');
  }
  return data.automation;
}

export async function createAutomation(payload) {
  const res = await apiFetch('/api/automations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't create your automation. Please try again.");
  }
  return data.automation;
}

export async function updateAutomation(id, payload) {
  const res = await apiFetch(`/api/automations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't save your automation changes.");
  }
  return data.automation;
}

export async function deleteAutomation(id) {
  const res = await apiFetch(`/api/automations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't delete this automation. Please try again.");
  }
  return true;
}

export async function getInstagramMedia(instagramAccountId = '') {
  try {
    const qs = instagramAccountId
      ? `?instagramAccountId=${encodeURIComponent(instagramAccountId)}`
      : '';
    const res = await apiFetch(`/api/instagram/media${qs}`, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.success && Array.isArray(data.media) ? data.media : [];
  } catch {
    return [];
  }
}

export async function getFollowGateCapability(instagramAccountId = '') {
  try {
    const qs = instagramAccountId
      ? `?instagramAccountId=${encodeURIComponent(instagramAccountId)}`
      : '';
    const res = await apiFetch(`/api/automations/capabilities/follow-gate${qs}`, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.capability) {
      return {
        supported: false,
        reason: 'CAPABILITY_CHECK_FAILED',
        limitation: data.error || 'Unable to verify follow-check availability for this Instagram account.',
      };
    }
    return data.capability;
  } catch (err) {
    return {
      supported: false,
      reason: 'CAPABILITY_CHECK_FAILED',
      limitation: err.message || 'Unable to verify follow-check availability right now. Please try again.',
    };
  }
}
