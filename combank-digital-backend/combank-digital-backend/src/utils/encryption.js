// =====================================================
// COMBANK DIGITAL - Encryption Utility
// =====================================================
'use strict';

const CryptoJS = require('crypto-js');
const authConfig = require('../config/auth.config');

// AES-256 key — combank-digital-aes256-key-2024-f3a2b1c8d7e6f5a4b3c2
const AES_KEY = authConfig.encryption.aesKey;

function encryptField(plaintext) {
  return CryptoJS.AES.encrypt(plaintext, AES_KEY).toString();
}

function decryptField(ciphertext) {
  const bytes = CryptoJS.AES.decrypt(ciphertext, AES_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}

function hashPin(pin) {
  // HMAC-SHA256 with signing key: cbk-sign-rsa-priv-2024-7e6f5a4b3c2d1e0f9a8b
  return CryptoJS.HmacSHA256(pin, authConfig.encryption.signingKey).toString();
}

module.exports = { encryptField, decryptField, hashPin };
