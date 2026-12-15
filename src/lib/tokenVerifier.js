import { createClient } from '@supabase/supabase-js';

const TOKEN_CACHE_TTL_MS = 30 * 1000;
const MAX_CACHE_ENTRIES = 500;

function getCacheStore() {
  if (!globalThis.__cpTokenVerifierCache) {
    globalThis.__cpTokenVerifierCache = {
      tokens: new Map(),
      inFlight: new Map(),
      client: null,
      clientKey: '',
    };
  }
  return globalThis.__cpTokenVerifierCache;
}

export function getSingletonServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const store = getCacheStore();
  const key = `${url}::${anonKey}`;
  if (!store.client || store.clientKey !== key) {
    store.client = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    store.clientKey = key;
  }
  return store.client;
}

async function hashAccessToken(token) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(token);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return token;
}

function setCachedUser(cacheKey, user, expiresAtMs) {
  const store = getCacheStore();
  if (expiresAtMs <= Date.now()) return;
  if (store.tokens.size >= MAX_CACHE_ENTRIES) {
    const firstKey = store.tokens.keys().next().value;
    if (firstKey) store.tokens.delete(firstKey);
  }
  store.tokens.set(cacheKey, { user, expiresAtMs });
}

export async function verifySupabaseAccessToken(supabase, accessToken) {
  if (!supabase || !accessToken) return null;

  const store = getCacheStore();
  const cacheKey = await hashAccessToken(accessToken);
  const cached = store.tokens.get(cacheKey);
  if (cached) {
    if (Date.now() < cached.expiresAtMs) {
      return cached.user;
    }
    store.tokens.delete(cacheKey);
  }

  if (store.inFlight.has(cacheKey)) {
    return store.inFlight.get(cacheKey);
  }

  const verifyPromise = (async () => {
    try {
      if (typeof supabase.auth.getClaims === 'function') {
        const { data, error } = await supabase.auth.getClaims(accessToken);
        if (!error && data?.claims?.sub) {
          const user = {
            id: data.claims.sub,
            email: data.claims.email || '',
          };
          const jwtExpMs = data.claims.exp ? Number(data.claims.exp) * 1000 - 5000 : Date.now() + TOKEN_CACHE_TTL_MS;
          setCachedUser(cacheKey, user, Math.min(Date.now() + TOKEN_CACHE_TTL_MS, jwtExpMs));
          return user;
        }
        return null;
      }

      const { data, error } = await supabase.auth.getUser(accessToken);
      if (!error && data?.user) {
        setCachedUser(cacheKey, data.user, Date.now() + TOKEN_CACHE_TTL_MS);
        return data.user;
      }
      return null;
    } catch {
      return null;
    } finally {
      store.inFlight.delete(cacheKey);
    }
  })();

  store.inFlight.set(cacheKey, verifyPromise);
  return verifyPromise;
}
