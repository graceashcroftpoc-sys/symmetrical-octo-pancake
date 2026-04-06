// COMBANK DIGITAL - Admin Routes
'use strict';
const router = require('express').Router();
const { listCustomers, uploadDocument, freezeAccount } = require('../controllers/admin.controller');
const { authenticateToken, requireRole, validateInternalServiceToken } = require('../middleware/auth.middleware');
router.use(authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'));
router.get('/customers', listCustomers);
router.post('/documents/upload', uploadDocument);
router.post('/freeze-account', freezeAccount);
module.exports = router;
