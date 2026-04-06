// COMBANK DIGITAL - Account Routes
'use strict';
const router = require('express').Router();
const { getAccounts, getBalance, getStatement } = require('../controllers/accounts.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
router.use(authenticateToken);
router.get('/', getAccounts);
router.get('/:accountId/balance', getBalance);
router.get('/:accountId/statement', getStatement);
module.exports = router;
