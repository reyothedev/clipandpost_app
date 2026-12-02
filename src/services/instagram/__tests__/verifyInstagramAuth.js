/**
 * Verification test for Block 7 — Instagram Connected Accounts & OAuth flow
 * Run with: node src/services/instagram/__tests__/verifyInstagramAuth.js
 */

import assert from 'assert';
import {
  isInstagramConfigured,
  generateOAuthState,
  validateOAuthState,
  buildAuthorizationUrl
} from '../../../lib/instagram.js';

console.log('--- Running Block 7 Instagram OAuth Verification ---');

// 1. Check configuration detection
process.env.INSTAGRAM_APP_ID = 'test_app_id_123';
process.env.INSTAGRAM_APP_SECRET = 'test_secret_abc';
process.env.INSTAGRAM_CONFIG_ID = 'test_config_id_789';
delete process.env.INSTAGRAM_REDIRECT_URI;

assert.strictEqual(isInstagramConfigured(), true, 'isInstagramConfigured should be true when App ID & Secret are set');
console.log('1. ✓ Instagram configuration detection passed');

// 2. Test CSRF state generation and validation
const state1 = generateOAuthState();
const state2 = generateOAuthState();
assert.strictEqual(typeof state1, 'string', 'State should be a string');
assert.strictEqual(state1.split('.').length, 3, 'State should be HMAC-signed (random.timestamp.hmac)');
assert.notStrictEqual(state1, state2, 'Two generated states must be distinct');

assert.strictEqual(validateOAuthState(state1, state1), true, 'Matching state and cookie must validate');
assert.strictEqual(validateOAuthState(state1, state2), false, 'Mismatched state and cookie must fail validation');
assert.strictEqual(validateOAuthState(state1, null), true, 'Valid HMAC state without cookie must validate (resilient tunnel support)');
assert.strictEqual(validateOAuthState(state1.slice(0, -4) + 'ffff', null), false, 'Tampered HMAC state must fail validation');
assert.strictEqual(validateOAuthState(null, state1), false, 'Missing query state must fail validation');
console.log('2. ✓ CSRF state generation and validation passed');

// 3. Test Meta Login Configuration (config_id) authorization URL
const authUrlConfigId = buildAuthorizationUrl(state1, 'http://localhost:3000');
assert.ok(authUrlConfigId.startsWith('https://www.facebook.com/dialog/oauth'), 'Should use facebook.com dialog for config_id');
assert.ok(authUrlConfigId.includes('config_id=test_config_id_789'), 'URL must contain config_id');
assert.ok(authUrlConfigId.includes(`state=${state1}`), 'URL must contain CSRF state');
assert.ok(authUrlConfigId.includes('client_id=test_app_id_123'), 'URL must contain client_id');
assert.ok(authUrlConfigId.includes(encodeURIComponent('http://localhost:3000/api/instagram/callback')), 'URL must contain default callback URI');
console.log('3. ✓ Meta Login Configuration (config_id) auth URL passed');

// 4. Test Standalone Instagram OAuth authorization URL (without config_id)
delete process.env.INSTAGRAM_CONFIG_ID;
const authUrlStandard = buildAuthorizationUrl(state2, 'http://localhost:3000');
assert.ok(authUrlStandard.startsWith('https://api.instagram.com/oauth/authorize'), 'Should use api.instagram.com for standard flow');
assert.ok(authUrlStandard.includes(`state=${state2}`), 'URL must contain CSRF state');
assert.ok(authUrlStandard.includes('scope=instagram_business_basic'), 'URL must contain required publishing scopes');
console.log('4. ✓ Standalone Instagram OAuth auth URL passed');

// 5. Test missing configuration handling
delete process.env.INSTAGRAM_APP_ID;
delete process.env.INSTAGRAM_APP_SECRET;
assert.strictEqual(isInstagramConfigured(), false, 'isInstagramConfigured should be false when credentials are missing');
assert.throws(() => buildAuthorizationUrl(state1), /not configured/i, 'buildAuthorizationUrl should throw error when credentials missing');
console.log('5. ✓ Unconfigured state handling passed');

console.log('\n🎉 ALL Block 7 Instagram OAuth Tests PASSED successfully!');
