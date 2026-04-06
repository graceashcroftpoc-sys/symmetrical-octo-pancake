// COMBANK DIGITAL - Transaction Routes
'use strict';
const router = require('express').Router();
const { internalTransfer, swiftTransfer, billPayment } = require('../controllers/transactions.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
router.use(authenticateToken);
router.post('/transfer', internalTransfer);
router.post('/swift', swiftTransfer);
router.post('/bill-payment', billPayment);
module.exports = router;
