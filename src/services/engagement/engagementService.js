import { apiFetch } from '@/lib/apiClient';

export async function listContacts({
  instagramAccountId = '',
  funnel = 'all',
  tag = '',
  search = '',
} = {}) {
  const params = new URLSearchParams();
  if (instagramAccountId && instagramAccountId !== 'all') {
    params.set('instagramAccountId', instagramAccountId);
  }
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
    throw new Error(data.error || 'Something went wrong while loading contacts.');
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
    throw new Error(data.error || "We couldn't update contact tags. Please try again.");
  }
  return data.contact;
}

export async function downloadContactsCsv({
  instagramAccountId = '',
  funnel = 'all',
  tag = '',
  search = '',
} = {}) {
  const params = new URLSearchParams();
  if (instagramAccountId && instagramAccountId !== 'all') {
    params.set('instagramAccountId', instagramAccountId);
  }
  if (funnel && funnel !== 'all') params.set('funnel', funnel);
  if (tag) params.set('tag', tag);
  if (search) params.set('search', search);

  const qs = params.toString();
  const res = await apiFetch(`/api/engagement/contacts/export${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
  if (!res.ok) {
    throw new Error("We couldn't export your contacts right now. Please try again.");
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

export async function listConversations(instagramAccountId = '') {
  const qs = instagramAccountId
    ? `?instagramAccountId=${encodeURIComponent(instagramAccountId)}`
    : '';
  const res = await apiFetch(`/api/engagement/conversations${qs}`, {
    method: 'GET',
    headers: { 'Cache-Control': 'no-cache' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Something went wrong while loading conversations.');
  }
  return {
    account: data.account || null,
    accounts: Array.isArray(data.accounts) ? data.accounts : [],
    threads: data.threads || [],
    metaWarning: data.metaWarning || null,
  };
}

export async function getConversationMessages(
  conversationId,
  igScopedUserId = '',
  instagramAccountId = ''
) {
  const params = new URLSearchParams();
  if (igScopedUserId) params.set('igScopedUserId', igScopedUserId);
  if (instagramAccountId) params.set('instagramAccountId', instagramAccountId);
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
    throw new Error(data.error || 'Something went wrong while loading messages.');
  }
  return {
    messages: data.messages || [],
    automationEvents: data.automationEvents || [],
    contact: data.contact || null,
    metaWarning: data.metaWarning || null,
  };
}

export async function sendConversationReply({
  instagramAccountId = '',
  igScopedUserId,
  igUsername = '',
  messageText,
}) {
  const res = await apiFetch('/api/engagement/conversations/reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instagramAccountId, igScopedUserId, igUsername, messageText }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "We couldn't send your reply. Please try again.");
  }
  return data;
}
