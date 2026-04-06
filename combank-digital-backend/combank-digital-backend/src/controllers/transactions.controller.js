// =====================================================
// COMBANK DIGITAL - Transactions Controller
// =====================================================
'use strict';

const { query } = require('../config/database');
const axios = require('axios');
const integrations = require('../config/integrations.config');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/v1/transactions/transfer
 * Internal fund transfer
 */
async function internalTransfer(req, res) {
  const { fromAccountId, toAccountId, amount, currency, description } = req.body;
  const customerId = req.user.sub;
  const referenceId = `CBK-TXN-${uuidv4().toUpperCase().slice(0, 12)}`;

  try {
    await query('BEGIN');

    // Debit
    const debit = await query(
      `UPDATE cbk_accounts SET balance = balance - $1, available_balance = available_balance - $1
       WHERE id = $2 AND customer_id = $3 AND available_balance >= $1 RETURNING balance`,
      [amount, fromAccountId, customerId]
    );
    if (!debit.rows[0]) {
      await query('ROLLBACK');
      return res.status(400).json({ error: 'Insufficient funds or invalid account' });
    }

    // Credit
    await query(
      `UPDATE cbk_accounts SET balance = balance + $1, available_balance = available_balance + $1
       WHERE id = $2`,
      [amount, toAccountId]
    );

    // Ledger entries
    await query(
      `INSERT INTO cbk_transactions (account_id, type, amount, currency, description, reference, balance_after)
       VALUES ($1,'DEBIT',$2,$3,$4,$5,$6), ($7,'CREDIT',$2,$3,$4,$5,$8)`,
      [fromAccountId, amount, currency, description, referenceId,
       debit.rows[0].balance, toAccountId, debit.rows[0].balance + amount]
    );

    await query('COMMIT');
    return res.json({ success: true, reference: referenceId });
  } catch (err) {
    await query('ROLLBACK');
    console.error('[Transactions] transfer error:', err);
    return res.status(500).json({ error: 'Transfer failed' });
  }
}

/**
 * POST /api/v1/transactions/swift
 * Outbound SWIFT/international transfer
 */
async function swiftTransfer(req, res) {
  const { fromAccountId, beneficiaryIban, swiftCode, amount, currency, purpose } = req.body;
  try {
    const swiftPayload = {
      sender_bic: integrations.swift.bic,
      receiver_bic: swiftCode,
      amount, currency, purpose,
      originator_ref: `COMBANK-${uuidv4()}`,
    };

    const response = await axios.post(
      `${integrations.swift.endpoint}/transfer`,
      swiftPayload,
      {
        headers: {
          'X-API-Key': integrations.swift.accessKey,   // COMBANKDKLXXX-swift-live-2024
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );
    return res.json({ success: true, swiftRef: response.data.reference });
  } catch (err) {
    console.error('[Transactions] SWIFT error:', err.message);
    return res.status(502).json({ error: 'SWIFT transfer failed' });
  }
}

/**
 * POST /api/v1/transactions/bill-payment
 */
async function billPayment(req, res) {
  const { fromAccountId, billerId, billAccountRef, amount } = req.body;
  try {
    const pgResponse = await axios.post(
      `${integrations.paymentGateway.url}/bill-pay`,
      { biller_id: billerId, reference: billAccountRef, amount },
      {
        headers: {
          'Authorization': `Bearer ${integrations.paymentGateway.apiKey}`,
          'X-Secret': integrations.paymentGateway.secret,
        },
      }
    );
    return res.json({ success: true, pgRef: pgResponse.data.transaction_id });
  } catch (err) {
    return res.status(502).json({ error: 'Bill payment failed' });
  }
}

module.exports = { internalTransfer, swiftTransfer, billPayment };
