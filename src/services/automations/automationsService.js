import { apiFetch } from '@/lib/apiClient';

export async function listAutomations() {
  const res = await apiFetch('/api/automations', {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to load automations (HTTP ${res.status})`);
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
    throw new Error(data.error || `Failed to load automation (HTTP ${res.status})`);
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
    throw new Error(data.error || `Failed to create automation (HTTP ${res.status})`);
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
    throw new Error(data.error || `Failed to update automation (HTTP ${res.status})`);
  }
  return data.automation;
}

export async function deleteAutomation(id) {
  const res = await apiFetch(`/api/automations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to delete automation (HTTP ${res.status})`);
  }
  return true;
}

export async function getInstagramMedia() {
  try {
    const res = await apiFetch('/api/instagram/media', {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.success && Array.isArray(data.media) ? data.media : [];
  } catch {
    return [];
  }
}

export async function getFollowGateCapability() {
  try {
    const res = await apiFetch('/api/automations/capabilities/follow-gate', {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.capability) {
      return {
        supported: false,
        reason: 'CAPABILITY_CHECK_FAILED',
        limitation: data.error || 'Unable to verify Meta follower-status capability for this account.',
      };
    }
    return data.capability;
  } catch (err) {
    return {
      supported: false,
      reason: 'CAPABILITY_CHECK_FAILED',
      limitation: err.message || 'Unable to reach backend to verify Meta follower-status capability.',
    };
  }
}
