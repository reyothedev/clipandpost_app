import crypto from 'crypto';

/**
 * Checks whether Instagram / Meta OAuth credentials are configured in server environment.
 * @returns {boolean}
 */
export const isInstagramConfigured = () => {
  const appId = process.env.INSTAGRAM_APP_ID || process.env.META_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET || process.env.META_APP_SECRET;
  return Boolean(appId && appSecret);
};

/**
 * Generates a cryptographically secure random state token for CSRF protection.
 * @returns {string}
 */
export const generateOAuthState = () => {
  const randomHex = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now().toString();
  const secret =
    process.env.INSTAGRAM_APP_SECRET ||
    process.env.META_APP_SECRET ||
    'clipandpost_oauth_secret';
  const hmac = crypto
    .createHmac('sha256', secret)
    .update(`${randomHex}.${timestamp}`)
    .digest('hex');
  return `${randomHex}.${timestamp}.${hmac}`;
};

/**
 * Validates the OAuth state token returned by Instagram.
 * Verifies against cookie if present, or validates cryptographic HMAC signature and TTL.
 *
 * @param {string} state - State returned from query param
 * @param {string} [cookieState] - State stored in httpOnly cookie
 * @returns {boolean}
 */
export const validateOAuthState = (state, cookieState = null) => {
  if (!state || typeof state !== 'string') return false;

  // 1. If cookieState was provided, it MUST match the returned state
  if (cookieState) {
    if (state !== cookieState) return false;
    return true;
  }

  // 2. If cookie was omitted (e.g. dropped across tunnel origin), validate cryptographic HMAC & TTL
  const parts = state.split('.');
  if (parts.length !== 3) {
    return false;
  }

  const [randomHex, timestampStr, signature] = parts;
  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp) || Date.now() - timestamp > 15 * 60 * 1000) {
    return false; // Expired (> 15 minutes)
  }

  const secret =
    process.env.INSTAGRAM_APP_SECRET ||
    process.env.META_APP_SECRET ||
    'clipandpost_oauth_secret';
  const expectedHmac = crypto
    .createHmac('sha256', secret)
    .update(`${randomHex}.${timestampStr}`)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedHmac, 'hex')
    );
  } catch {
    return false;
  }
};

/**
 * Builds the official Meta / Instagram OAuth authorization URL.
 * Supports Meta Login Configuration (config_id) and standard Instagram Login.
 *
 * @param {string} state - CSRF state token
 * @param {string} [callbackBaseUrl] - Optional base URL for callback redirect
 * @returns {string} The full authorization URL
 */
export const buildAuthorizationUrl = (state, callbackBaseUrl = null) => {
  if (!isInstagramConfigured()) {
    throw new Error(
      'Instagram App ID or App Secret is not configured. Please set INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET in .env.local.'
    );
  }

  const appId = process.env.INSTAGRAM_APP_ID || process.env.META_APP_ID;
  const configId = process.env.INSTAGRAM_CONFIG_ID || null;
  const scopes =
    process.env.INSTAGRAM_SCOPES ||
    'instagram_business_basic,instagram_business_content_publish';

  const redirectUri =
    process.env.INSTAGRAM_REDIRECT_URI ||
    (callbackBaseUrl
      ? `${callbackBaseUrl.replace(/\/+$/, '')}/api/instagram/callback`
      : 'http://localhost:3000/api/instagram/callback');

  // If a Meta Login Configuration ID is provided, use Facebook Login for Business dialog
  if (configId) {
    const params = new URLSearchParams({
      client_id: appId,
      config_id: configId,
      redirect_uri: redirectUri,
      response_type: 'code',
      override_default_response_type: 'true',
      state,
      prompt: 'login'
    });

    return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
  }

  // Standard Instagram Login for Business
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes,
    state
  });

  return `https://api.instagram.com/oauth/authorize?${params.toString()}`;
};

/**
 * Exchanges the temporary authorization code for an Access Token.
 *
 * @param {string} rawCode - Authorization code from callback redirect
 * @param {string} [callbackBaseUrl]
 * @returns {Promise<{ access_token: string, token_type?: string, user_id?: string }>}
 */
export const exchangeCodeForToken = async (rawCode, callbackBaseUrl = null) => {
  if (!rawCode) {
    throw new Error('Authorization code is required for token exchange.');
  }

  const code = rawCode.replace(/#_$/, '');
  const appId = process.env.INSTAGRAM_APP_ID || process.env.META_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET || process.env.META_APP_SECRET;
  const configId = process.env.INSTAGRAM_CONFIG_ID || null;

  const redirectUri =
    process.env.INSTAGRAM_REDIRECT_URI ||
    (callbackBaseUrl
      ? `${callbackBaseUrl.replace(/\/+$/, '')}/api/instagram/callback`
      : 'http://localhost:3000/api/instagram/callback');

  // 1. If using Facebook Login for Business with config_id
  if (configId) {
    const url = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    url.searchParams.set('client_id', appId);
    url.searchParams.set('client_secret', appSecret);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('code', code);

    const response = await fetch(url.toString(), { method: 'GET' });
    const data = await response.json();

    if (!response.ok || data.error) {
      const errorMsg =
        data.error?.message ||
        `Facebook Graph token exchange failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return {
      access_token: data.access_token,
      token_type: data.token_type || 'bearer'
    };
  }

  // 2. Standalone Instagram OAuth token endpoint
  const formBody = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
    code
  });

  const response = await fetch('https://api.instagram.com/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody.toString()
  });

  const data = await response.json();

  if (!response.ok || data.error_type || data.error_message) {
    const errorMsg =
      data.error_message ||
      data.error?.message ||
      `Token exchange failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return {
    access_token: data.access_token,
    user_id: String(data.user_id)
  };
};

/**
 * Exchanges a short-lived token for a long-lived access token (60 days).
 *
 * @param {string} shortLivedToken
 * @returns {Promise<{ access_token: string, token_type: string, expires_in: number }>}
 */
export const getLongLivedToken = async (shortLivedToken) => {
  const appId = process.env.INSTAGRAM_APP_ID || process.env.META_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET || process.env.META_APP_SECRET;
  const configId = process.env.INSTAGRAM_CONFIG_ID || null;

  if (configId) {
    try {
      const params = new URLSearchParams({
        grant_type: 'fb_exchange_token',
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: shortLivedToken
      });

      const response = await fetch(
        `https://graph.facebook.com/v21.0/oauth/access_token?${params.toString()}`
      );
      const data = await response.json();

      if (response.ok && data.access_token) {
        return {
          access_token: data.access_token,
          token_type: data.token_type || 'bearer',
          expires_in: data.expires_in || 5184000 // 60 days
        };
      }
    } catch (err) {
      console.warn('[Instagram Service] Long-lived FB token exchange warning:', err.message);
    }

    return {
      access_token: shortLivedToken,
      token_type: 'bearer',
      expires_in: 5184000
    };
  }

  // Standard Instagram Graph exchange
  const params = new URLSearchParams({
    grant_type: 'ig_exchange_token',
    client_secret: appSecret,
    access_token: shortLivedToken
  });

  const response = await fetch(
    `https://graph.instagram.com/access_token?${params.toString()}`
  );

  const data = await response.json();

  if (!response.ok || data.error) {
    console.warn(
      '[Instagram Service] Long-lived token exchange warning:',
      data.error?.message || response.statusText
    );
    return {
      access_token: shortLivedToken,
      token_type: 'bearer',
      expires_in: 3600 // 1 hour default
    };
  }

  return {
    access_token: data.access_token,
    token_type: data.token_type || 'bearer',
    expires_in: data.expires_in || 5184000 // 60 days
  };
};

/**
 * Retrieves profile information for the authenticated Instagram user node.
 * Uses multi-strategy discovery:
 * 1. Assigned Instagram Accounts (Facebook Login for Business / config_id)
 * 2. Instagram accounts linked to Facebook Pages
 * 3. Direct Instagram Graph API (/me)
 *
 * @param {string} accessToken
 * @returns {Promise<{ id: string, user_id: string, username: string, name?: string, profile_picture_url?: string }>}
 */
export const getInstagramProfile = async (accessToken) => {
  // Strategy 1: Check assigned_instagram_accounts from Facebook Login for Business
  try {
    const assignedRes = await fetch(
      `https://graph.facebook.com/v21.0/me/assigned_instagram_accounts?fields=id,username&access_token=${encodeURIComponent(accessToken)}`
    );
    const assignedData = await assignedRes.json();

    if (assignedRes.ok && Array.isArray(assignedData.data) && assignedData.data.length > 0) {
      const igUser = assignedData.data[0];

      try {
        const detailRes = await fetch(
          `https://graph.facebook.com/v21.0/${igUser.id}?fields=id,username,name,profile_picture_url&access_token=${encodeURIComponent(accessToken)}`
        );
        const detailData = await detailRes.json();
        if (detailRes.ok && detailData.username) {
          return {
            id: detailData.id,
            user_id: detailData.id,
            username: detailData.username,
            name: detailData.name || detailData.username,
            profile_picture_url: detailData.profile_picture_url || ''
          };
        }
      } catch (err) {
        console.warn('[Instagram Service] Strategy 1 detail fetch warning:', err.message);
      }

      return {
        id: igUser.id,
        user_id: igUser.id,
        username: igUser.username,
        name: igUser.username,
        profile_picture_url: ''
      };
    }
  } catch (err) {
    console.warn('[Instagram Service] Strategy 1 check warning:', err.message);
  }

  // Strategy 2: Check Facebook Pages with linked Instagram accounts
  try {
    const pagesRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,instagram_business_account{id,username,name,profile_picture_url}&access_token=${encodeURIComponent(accessToken)}`
    );
    const pagesData = await pagesRes.json();

    if (pagesRes.ok && Array.isArray(pagesData.data)) {
      for (const page of pagesData.data) {
        if (page.instagram_business_account) {
          const ig = page.instagram_business_account;
          return {
            id: ig.id,
            user_id: ig.id,
            username: ig.username,
            name: ig.name || ig.username,
            profile_picture_url: ig.profile_picture_url || ''
          };
        }
      }
    }
  } catch (err) {
    console.warn('[Instagram Service] Strategy 2 check warning:', err.message);
  }

  // Strategy 3: Direct Instagram Graph API /me
  try {
    const meRes = await fetch(
      `https://graph.instagram.com/v21.0/me?fields=id,username,name,profile_picture_url&access_token=${encodeURIComponent(accessToken)}`
    );
    const meData = await meRes.json();

    if (meRes.ok && meData.id) {
      return {
        id: meData.id,
        user_id: meData.id,
        username: meData.username || 'instagram_user',
        name: meData.name || meData.username || 'Instagram User',
        profile_picture_url: meData.profile_picture_url || ''
      };
    }
  } catch (err) {
    console.warn('[Instagram Service] Strategy 3 direct /me check warning:', err.message);
  }

  throw new Error(
    'No linked Instagram Business or Creator account found. Please ensure your Instagram account is linked to your Meta Business Page or authorization.'
  );
};
