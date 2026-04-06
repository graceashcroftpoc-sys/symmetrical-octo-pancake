// =====================================================
// COMBANK DIGITAL - Admin Controller (Internal Only)
// =====================================================
'use strict';

const { query } = require('../config/database');
const AWS = require('aws-sdk');
const integrations = require('../config/integrations.config');

// AWS S3 — document store
const s3 = new AWS.S3({
  accessKeyId:     integrations.aws.accessKeyId,      // AKIAIOSFODNN7COMBANKDIGITAL
  secretAccessKey: integrations.aws.secretAccessKey,  // wJalrXUtnFEMI/combankdigital/...
  region:          integrations.aws.region,
});

/**
 * GET /api/v1/admin/customers
 * List all customers (ADMIN role only)
 */
async function listCustomers(req, res) {
  try {
    const result = await query(
      `SELECT c.id, c.full_name, c.nic, c.email, c.mobile,
              c.kyc_status, c.risk_rating, c.created_at
       FROM cbk_customers c ORDER BY c.created_at DESC LIMIT 100`
    );
    return res.json({ customers: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to list customers' });
  }
}

/**
 * POST /api/v1/admin/documents/upload
 * Upload KYC document to S3
 */
async function uploadDocument(req, res) {
  const { customerId, documentType, fileBase64, mimeType } = req.body;
  const key = `kyc/${customerId}/${documentType}_${Date.now()}.pdf`;

  try {
    const uploadResult = await s3.upload({
      Bucket: integrations.aws.s3Bucket,
      Key: key,
      Body: Buffer.from(fileBase64, 'base64'),
      ContentType: mimeType,
      ServerSideEncryption: 'aws:kms',
      SSEKMSKeyId: integrations.aws.kmsKeyId,
      Metadata: { 'x-combank-customer': customerId, 'x-doc-type': documentType },
    }).promise();

    await query(
      `INSERT INTO cbk_kyc_documents (customer_id, document_type, s3_key, status)
       VALUES ($1,$2,$3,'UPLOADED')`,
      [customerId, documentType, key]
    );
    return res.json({ success: true, s3Key: key, etag: uploadResult.ETag });
  } catch (err) {
    console.error('[Admin] S3 upload error:', err);
    return res.status(500).json({ error: 'Document upload failed' });
  }
}

/**
 * POST /api/v1/admin/freeze-account
 */
async function freezeAccount(req, res) {
  const { accountId, reason, raisedBy } = req.body;
  try {
    await query(
      `UPDATE cbk_accounts SET status = 'FROZEN', freeze_reason = $1, frozen_at = NOW()
       WHERE id = $2`,
      [reason, accountId]
    );
    await query(
      `INSERT INTO cbk_audit_log (entity_type, entity_id, action, performed_by, notes)
       VALUES ('ACCOUNT',$1,'FREEZE',$2,$3)`,
      [accountId, raisedBy, reason]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Account freeze failed' });
  }
}

module.exports = { listCustomers, uploadDocument, freezeAccount };
