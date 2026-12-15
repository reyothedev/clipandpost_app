/**
 * ClipAndPost — Instagram Connected Account Client Service
 * Interacts with /api/instagram endpoints for account status, OAuth connection, and disconnection.
 */

import { apiFetch } from '@/lib/apiClient';

const ACCOUNT_CACHE_TTL_MS = 60 * 1000;
let cachedAccountStatus = null;
let cachedAccountAt = 0;
let inFlightAccountPromise = null;

/**
 * Seeds the client-side connected account cache (e.g. from server-rendered layout props).
 * @param {Object | null} status
 */
export const seedConnectedAccountCache = (status) => {
  if (!status || typeof status !== 'object' || status.error) return;
  const accounts = Array.isArray(status.accounts)
    ? status.accounts
    : status.account
    ? [status.account]
    : [];
  cachedAccountStatus = {
    configured: status.configured !== false,
    connected: Boolean(status.connected && (status.account || accounts[0])),
    account: status.account || accounts[0] || null,
    accounts,
    previousAccounts: Array.isArray(status.previousAccounts) ? status.previousAccounts : [],
    message: status.message || '',
  };
  cachedAccountAt = Date.now();
};

/**
 * Clears the cached Instagram account status so the next lookup fetches fresh data.
 */
export const invalidateConnectedAccountCache = () => {
  cachedAccountStatus = null;
  cachedAccountAt = 0;
  inFlightAccountPromise = null;
};

/**
 * Checks the status of the connected Instagram account.
 * Deduplicates concurrent calls and reuses a short-lived in-memory cache unless force=true.
 * @param {{ force?: boolean }} [options]
 * @returns {Promise<{ configured: boolean, connected: boolean, account: Object | null, accounts: Array, previousAccounts: Array, message?: string }>}
 */
export const getConnectedAccount = async ({ force = false } = {}) => {
  const now = Date.now();
  if (!force && cachedAccountStatus && now - cachedAccountAt < ACCOUNT_CACHE_TTL_MS) {
    return cachedAccountStatus;
  }

  if (!force && inFlightAccountPromise) {
    return inFlightAccountPromise;
  }

  const requestPromise = (async () => {
    try {
      const res = await apiFetch('/api/instagram/account', {
        method: 'GET',
        headers: { 'Cache-Control': 'no-cache' }
      });

      if (!res.ok) {
        throw new Error('Unable to check your Instagram connection right now.');
      }

      const data = await res.json();
      const accounts = Array.isArray(data.accounts)
        ? data.accounts
        : data.account
        ? [data.account]
        : [];
      const normalized = {
        configured: data.configured !== false,
        connected: Boolean(data.connected && data.account),
        account: data.account || null,
        accounts,
        previousAccounts: Array.isArray(data.previousAccounts) ? data.previousAccounts : [],
        message: data.message || ''
      };
      cachedAccountStatus = normalized;
      cachedAccountAt = Date.now();
      return normalized;
    } catch (err) {
      console.warn('[instagramService] getConnectedAccount notice:', err.message);
      return {
        configured: true,
        connected: false,
        account: null,
        accounts: [],
        previousAccounts: [],
        error: err.message
      };
    } finally {
      if (inFlightAccountPromise === requestPromise) {
        inFlightAccountPromise = null;
      }
    }
  })();

  if (!force) {
    inFlightAccountPromise = requestPromise;
  }
  return requestPromise;
};

/**
 * Initiates the Instagram OAuth authorization flow.
 * Obtains the authorization URL from the server and redirects the browser.
 * @returns {Promise<{ success: boolean, authUrl?: string, error?: string }>}
 */
export const initiateInstagramConnect = async (returnTo = '') => {
  try {
    const query = returnTo
      ? `?json=true&returnTo=${encodeURIComponent(returnTo)}`
      : '?json=true';
    const res = await apiFetch(`/api/instagram/connect${query}`, {
      method: 'GET'
    });

    const data = await res.json();

    if (!res.ok || !data.success || !data.authUrl) {
      throw new Error(data.message || data.error || 'Unable to start Instagram account connection.');
    }

    return {
      success: true,
      authUrl: data.authUrl
    };
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Unable to connect to Instagram. Please check configuration.'
    };
  }
};

/**
 * Disconnects the user's active Instagram account.
 *
 * @param {string} [instagramUserId]
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export const disconnectAccount = async (instagramUserId = null) => {
  try {
    const res = await apiFetch('/api/instagram/disconnect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instagramUserId })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to disconnect Instagram account.');
    }

    const updated = {
      success: true,
      connected: Boolean(data.connected),
      account: data.account || null,
      accounts: Array.isArray(data.accounts) ? data.accounts : [],
      previousAccounts: Array.isArray(data.previousAccounts) ? data.previousAccounts : [],
    };
    invalidateConnectedAccountCache();
    if (updated.connected) {
      seedConnectedAccountCache({ configured: true, ...updated });
    }
    return updated;
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Failed to disconnect Instagram account.'
    };
  }
};
