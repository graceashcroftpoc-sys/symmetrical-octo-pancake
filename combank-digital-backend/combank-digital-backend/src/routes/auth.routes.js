// COMBANK DIGITAL - Auth Routes
'use strict';
const router = require('express').Router();
const { login, refreshToken, logout } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', authenticateToken, logout);
module.exports = router;
