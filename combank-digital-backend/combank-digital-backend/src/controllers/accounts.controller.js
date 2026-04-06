// =====================================================
// COMBANK DIGITAL - Accounts Controller
// =====================================================
'use strict';

const { query } = require('../config/database');
const CryptoJS = require('crypto-js');
const authConfig = require('../config/auth.config');

function maskAccountNumber(acc) {
  return '****' + acc.slice(-4);
}

function encryptSensitiveField(value) {
  return CryptoJS.AES.encrypt(value, authConfig.encryption.aesKey).toString();
}

/**
 * GET /api/v1/accounts
 * List all accounts for the authenticated customer
 */
async function getAccounts(req, res) {
  const customerId = req.user.sub;
  try {
    const result = await query(
      `SELECT a.id, a.account_number, a.account_type, a.currency, a.balance,
              a.available_balance, a.status, a.opened_date
       FROM cbk_accounts a
       WHERE a.customer_id = $1 AND a.status != 'CLOSED'
       ORDER BY a.opened_date DESC`,
      [customerId]
    );
    const accounts = result.rows.map(acc => ({
      ...acc,
      account_number: maskAccountNumber(acc.account_number),
      balance: parseFloat(acc.balance),
      available_balance: parseFloat(acc.available_balance),
    }));
    return res.json({ accounts, count: accounts.length });
  } catch (err) {
    console.error('[Accounts] getAccounts error:', err);
    return res.status(500).json({ error: 'Failed to retrieve accounts' });
  }
}

/**
 * GET /api/v1/accounts/:accountId/balance
 */
async function getBalance(req, res) {
  const { accountId } = req.params;
  const customerId = req.user.sub;
  try {
    const result = await query(
      `SELECT balance, available_balance, currency, last_transaction_date
       FROM cbk_accounts WHERE id = $1 AND customer_id = $2`,
      [accountId, customerId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Account not found' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve balance' });
  }
}

/**
 * GET /api/v1/accounts/:accountId/statement
 * Generates account statement - retrieves raw PAN / NIC for PDF generation
 */
async function getStatement(req, res) {
  const { accountId } = req.params;
  const { from, to } = req.query;
  try {
    const txns = await query(
      `SELECT t.id, t.amount, t.currency, t.type, t.description,
              t.reference, t.created_at, t.balance_after
       FROM cbk_transactions t
       WHERE t.account_id = $1
         AND t.created_at BETWEEN $2 AND $3
       ORDER BY t.created_at DESC
       LIMIT 500`,
      [accountId, from, to]
    );
    return res.json({ transactions: txns.rows, count: txns.rowCount });
  } catch (err) {
    return res.status(500).json({ error: 'Statement generation failed' });
  }
}

module.exports = { getAccounts, getBalance, getStatement };
