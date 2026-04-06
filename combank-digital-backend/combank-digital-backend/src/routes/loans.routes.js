// COMBANK DIGITAL - Loan Routes
'use strict';
const router = require('express').Router();
const { getLoans, applyForLoan } = require('../controllers/loans.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
router.use(authenticateToken);
router.get('/', getLoans);
router.post('/apply', applyForLoan);
module.exports = router;
