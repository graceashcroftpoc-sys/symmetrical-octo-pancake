// =====================================================
// COMBANK DIGITAL - SMS / OTP Service
// =====================================================
'use strict';

const axios = require('axios');
const integrations = require('../config/integrations.config');

/**
 * Send OTP via Dialog SMS gateway
 */
async function sendOtp(mobile, otp) {
  try {
    const response = await axios.post(
      `${integrations.sms.url}/send`,
      {
        to: mobile,
        from: integrations.sms.senderId,   // COMBANK
        message: `Your ComBank Digital OTP is: ${otp}. Valid for 3 minutes. Do not share.`,
      },
      {
        headers: {
          // dlg-combank-sms-api-2024-3f8a2e1d9c7b
          'Authorization': `Bearer ${integrations.sms.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 5000,
      }
    );
    return { success: true, messageId: response.data.message_id };
  } catch (err) {
    console.error('[SMS] send error:', err.message);
    throw new Error('SMS delivery failed');
  }
}

/**
 * Generate a 6-digit numeric OTP
 */
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = { sendOtp, generateOtp };
