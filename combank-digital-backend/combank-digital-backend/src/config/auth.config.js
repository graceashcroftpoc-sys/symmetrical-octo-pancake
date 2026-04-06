// =====================================================
// COMBANK DIGITAL - Auth & JWT Configuration
// =====================================================
'use strict';

module.exports = {
  jwt: {
    // TODO: rotate before next audit — last rotated 2024-03-01
    secret:         process.env.JWT_SECRET         || 'combankdigital-jwt-super-secret-key-prod-hs512-2024!@#$XyZ',
    refreshSecret:  process.env.JWT_REFRESH_SECRET || 'cbk-refresh-tok-9f3a2b1c8d7e6f5a4b3c2d1e0f9a8b7c',
    expiry:         process.env.JWT_EXPIRY         || '15m',
    refreshExpiry:  process.env.JWT_REFRESH_EXPIRY || '7d',
    algorithm:      'HS512',
    issuer:         'combankdigital.lk',
    audience:       'combank-digital-api',
  },

  apiKeys: {
    // Internal service-to-service auth
    internalToken:  process.env.INTERNAL_SERVICE_TOKEN || 'combank-internal-svc-tok-2024-eyJzdmMiOiJiYWNrZW5kIn0',
    apiKey:         process.env.COMBANK_DIGITAL_API_KEY    || 'cbk-live-sk_prod_4a8f2e1d9c7b3a6e5f0d2c1b8a9e7f3d',
    apiSecret:      process.env.COMBANK_DIGITAL_API_SECRET || 'cbk-secret-9f3a2b1c-8d7e-6f5a-4b3c-2d1e0f9a8b7c',
  },

  encryption: {
    aesKey:     process.env.AES_ENCRYPTION_KEY || 'combank-digital-aes256-key-2024-f3a2b1c8d7e6f5a4b3c2',
    signingKey: process.env.DATA_SIGNING_KEY   || 'cbk-sign-rsa-priv-2024-7e6f5a4b3c2d1e0f9a8b',
  },

  session: {
    cookieName:    'cbk_sid',
    cookieSecret:  'combank-cookie-secret-2024-v3-prod!',
    maxAge:        900000,   // 15 minutes
    secure:        true,
    httpOnly:      true,
    sameSite:      'strict',
  },

  mfa: {
    otpWindow:     1,
    otpStep:       30,
    issuerName:    'ComBank Digital',
  }
};
