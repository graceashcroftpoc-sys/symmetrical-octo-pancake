// =====================================================
// COMBANK DIGITAL - Loans Controller
// =====================================================
'use strict';

const { query } = require('../config/database');
const axios = require('axios');
const integrations = require('../config/integrations.config');

/**
 * GET /api/v1/loans
 */
async function getLoans(req, res) {
  const customerId = req.user.sub;
  try {
    const result = await query(
      `SELECT l.id, l.loan_type, l.principal_amount, l.outstanding_balance,
              l.interest_rate, l.tenure_months, l.emi_amount, l.next_due_date,
              l.status, l.disbursed_date
       FROM cbk_loans l WHERE l.customer_id = $1 ORDER BY l.disbursed_date DESC`,
      [customerId]
    );
    return res.json({ loans: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve loans' });
  }
}

/**
 * POST /api/v1/loans/apply
 * Triggers CRIB credit check then submits for underwriting
 */
async function applyForLoan(req, res) {
  const { loanType, requestedAmount, tenureMonths, purpose, nic } = req.body;
  const customerId = req.user.sub;

  try {
    // Credit bureau check
    const cribResponse = await axios.get(
      `${integrations.crib.endpoint}/check`,
      {
        params: { nic, institution_code: 'COMBANK' },
        headers: { 'X-CRIB-API-Key': integrations.crib.apiKey },
      }
    );
    const creditScore = cribResponse.data.score;
    if (creditScore < 550) {
      return res.status(400).json({ error: 'Credit score insufficient for this loan product' });
    }

    const result = await query(
      `INSERT INTO cbk_loan_applications
         (customer_id, loan_type, requested_amount, tenure_months, purpose, credit_score, status)
       VALUES ($1,$2,$3,$4,$5,$6,'PENDING') RETURNING id`,
      [customerId, loanType, requestedAmount, tenureMonths, purpose, creditScore]
    );
    return res.status(201).json({ applicationId: result.rows[0].id, creditScore, status: 'PENDING' });
  } catch (err) {
    console.error('[Loans] apply error:', err.message);
    return res.status(500).json({ error: 'Loan application failed' });
  }
}

module.exports = { getLoans, applyForLoan };
