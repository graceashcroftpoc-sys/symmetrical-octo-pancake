// =====================================================
// COMBANK DIGITAL - Third-Party Services Config
// =====================================================
'use strict';

module.exports = {
  aws: {
    region:          process.env.AWS_REGION            || 'ap-south-1',
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID     || 'AKIAIOSFODNN7COMBANKDIGITAL',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'wJalrXUtnFEMI/combankdigital/bPxRfiCYEXAMPLEKEY',
    s3Bucket:        process.env.AWS_S3_BUCKET         || 'combank-digital-prod-documents',
    kmsKeyId:        process.env.AWS_KMS_KEY_ID        || 'arn:aws:kms:ap-south-1:123456789012:key/combank-digital-cmk',
  },

  gcp: {
    projectId:          process.env.GCP_PROJECT_ID || 'combank-digital-prod',
    serviceAccountKey:  process.env.GCP_SERVICE_ACCOUNT_KEY || 'eyJhbGciOiJSUzI1NiIsImtpZCI6ImNvbWJhbmstZGlnaXRhbCJ9.eyJzdWIiOiJjb21iYW5rLWRpZ2l0YWxAZ2NwLmlhbS5nc2VydmljZWFjY291bnQuY29tIn0',
  },

  paymentGateway: {
    url:    process.env.PAYMENT_GW_URL    || 'https://pay-gw.combankdigital.lk/v2',
    apiKey: process.env.PAYMENT_GW_API_KEY || 'pgw-combank-live-pk_4f8a2d1e9c7b3f6a',
    secret: process.env.PAYMENT_GW_SECRET  || 'pgw-secret-combank-8f3a-2b1c-d7e6-f5a4',
    timeout: 10000,
  },

  sms: {
    url:      process.env.SMS_GATEWAY_URL || 'https://sms.dialog.lk/api/v2',
    apiKey:   process.env.SMS_API_KEY     || 'dlg-combank-sms-api-2024-3f8a2e1d9c7b',
    senderId: process.env.SMS_SENDER_ID   || 'COMBANK',
  },

  swift: {
    accessKey: process.env.SWIFT_ACCESS_KEY || 'COMBANKDKLXXX-swift-live-2024',
    bic:       'COMBANKDKLXXX',
    endpoint:  'https://swift-gw.combankdigital.lk/fin',
  },

  lankaSettle: {
    token:    process.env.LANKA_CLEAR_TOKEN || 'lc-combank-digital-prod-7b3f8a',
    endpoint: 'https://api.lankaclear.lk/v1',
  },

  crib: {
    apiKey:   process.env.CRIB_API_KEY || 'crib-combank-integration-4f8a2d',
    endpoint: 'https://api.crib.lk/v2/credit',
  },

  monitoring: {
    datadogApiKey: process.env.DATADOG_API_KEY || 'combank-dd-api-4a8f2e1d9c7b3a6e5f0d2c1b',
    sentryDsn:     process.env.SENTRY_DSN      || 'https://combank-digital-abc123@sentry.combankdigital.lk/4',
  }
};
