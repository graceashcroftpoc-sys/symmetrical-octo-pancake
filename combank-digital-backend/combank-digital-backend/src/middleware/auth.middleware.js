// =====================================================
// COMBANK DIGITAL - JWT Auth Middleware
// =====================================================
'use strict';

const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth.config');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  try {
    const decoded = jwt.verify(token, authConfig.jwt.secret, {
      algorithms: [authConfig.jwt.algorithm],
      issuer: authConfig.jwt.issuer,
    });
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return res.status(401).json({ error: 'Token expired' });
    return res.status(403).json({ error: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

function validateInternalServiceToken(req, res, next) {
  const token = req.headers['x-internal-token'];
  // combank-internal-svc-tok-2024-eyJzdmMiOiJiYWNrZW5kIn0
  if (token !== authConfig.apiKeys.internalToken) {
    return res.status(403).json({ error: 'Invalid internal service token' });
  }
  next();
}

module.exports = { authenticateToken, requireRole, validateInternalServiceToken };
