import { apiFetch } from '@/lib/apiClient';

export async function listContacts({ funnel = 'all', tag = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (funnel && funnel !== 'all') params.set('funnel', funnel);
  if (tag) params.set('tag', tag);
  if (search) params.set('search', search);

  const qs = params.toString();
  const res = await apiFetch(`/api/engagement/contacts${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to load contacts (HTTP ${res.status})`);
  }
  return {
    contacts: data.contacts || [],
    stats: data.stats || { total: 0, convertedFollowers: 0, pendingFollow: 0, emailsCaptured: 0 },
    availableTags: data.availableTags || [],
  };
}

export async function updateContactTags(contactId, tags) {
  const res = await apiFetch(`/api/engagement/contacts/${encodeURIComponent(contactId)}/tags`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tags }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to update contact tags (HTTP ${res.status})`);
  }
  return data.contact;
}

export async function downloadContactsCsv({ funnel = 'all', tag = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (funnel && funnel !== 'all') params.set('funnel', funnel);
  if (tag) params.set('tag', tag);
  if (search) params.set('search', search);

  const qs = params.toString();
  const res = await apiFetch(`/api/engagement/contacts/export${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
  if (!res.ok) {
    throw new Error(`Failed to export contacts CSV (HTTP ${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'clipandpost-contacts.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function listConversations() {
  const res = await apiFetch('/api/engagement/conversations', {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to load conversations (HTTP ${res.status})`);
  }
  return {
    account: data.account || null,
    threads: data.threads || [],
    metaWarning: data.metaWarning || null,
  };
}

export async function getConversationMessages(conversationId, igScopedUserId = '') {
  const params = new URLSearchParams();
  if (igScopedUserId) params.set('igScopedUserId', igScopedUserId);
  const qs = params.toString();

  const res = await apiFetch(
    `/api/engagement/conversations/${encodeURIComponent(conversationId)}/messages${qs ? `?${qs}` : ''}`,
    {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to load messages (HTTP ${res.status})`);
  }
  return {
    messages: data.messages || [],
    automationEvents: data.automationEvents || [],
    contact: data.contact || null,
    metaWarning: data.metaWarning || null,
  };
}

export async function sendConversationReply({ igScopedUserId, igUsername = '', messageText }) {
  const res = await apiFetch('/api/engagement/conversations/reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ igScopedUserId, igUsername, messageText }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Failed to send DM reply (HTTP ${res.status})`);
  }
  return data;
}
