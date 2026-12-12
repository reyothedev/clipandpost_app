/**
 * ClipAndPost — Instagram Connected Account Client Service
 * Interacts with /api/instagram endpoints for account status, OAuth connection, and disconnection.
 */

import { apiFetch } from '@/lib/apiClient';

/**
 * Checks the status of the connected Instagram account.
 * @returns {Promise<{ configured: boolean, connected: boolean, account: Object | null, message?: string }>}
 */
export const getConnectedAccount = async () => {
  try {
    const res = await apiFetch('/api/instagram/account', {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' }
    });

    if (!res.ok) {
      throw new Error(`Failed to check connected account (HTTP ${res.status})`);
    }

    const data = await res.json();
    const accounts = Array.isArray(data.accounts)
      ? data.accounts
      : data.account
      ? [data.account]
      : [];
    return {
      configured: data.configured !== false,
      connected: Boolean(data.connected && data.account),
      account: data.account || null,
      accounts,
      message: data.message || ''
    };
  } catch (err) {
    console.warn('[instagramService] getConnectedAccount notice:', err.message);
    return {
      configured: true,
      connected: false,
      account: null,
      accounts: [],
      error: err.message
    };
  }
};

/**
 * Initiates the Instagram OAuth authorization flow.
 * Obtains the authorization URL from the server and redirects the browser.
 * @returns {Promise<{ success: boolean, authUrl?: string, error?: string }>}
 */
export const initiateInstagramConnect = async () => {
  try {
    const res = await apiFetch('/api/instagram/connect?json=true', {
      method: 'GET'
    });

    const data = await res.json();

    if (!res.ok || !data.success || !data.authUrl) {
      throw new Error(data.message || data.error || 'Failed to initiate Instagram OAuth connection.');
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

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Failed to disconnect Instagram account.'
    };
  }
};
