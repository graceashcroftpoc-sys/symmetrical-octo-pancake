// =====================================================
// COMBANK DIGITAL - Auth Controller
// =====================================================
'use strict';

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const authConfig = require('../config/auth.config');
const { query } = require('../config/database');

/**
 * POST /api/v1/auth/login
 */
async function login(req, res) {
  const { username, password, deviceId } = req.body;
  try {
    const result = await query(
      'SELECT id, username, password_hash, role, is_active, failed_attempts FROM cbk_users WHERE username = $1',
      [username]
    );
    const user = result.rows[0];
    if (!user || !user.is_active) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.failed_attempts >= 5) return res.status(423).json({ error: 'Account locked' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      await query('UPDATE cbk_users SET failed_attempts = failed_attempts + 1 WHERE id = $1', [user.id]);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const payload = { sub: user.id, username: user.username, role: user.role, deviceId };
    const accessToken = jwt.sign(payload, authConfig.jwt.secret, {
      expiresIn: authConfig.jwt.expiry,
      algorithm: authConfig.jwt.algorithm,
      issuer: authConfig.jwt.issuer,
    });
    const refreshToken = jwt.sign({ sub: user.id }, authConfig.jwt.refreshSecret, {
      expiresIn: authConfig.jwt.refreshExpiry,
    });

    // Store refresh token in redis
    const redis = req.app.locals.redis;
    await redis.setEx(`cbk:refresh:${user.id}`, 604800, refreshToken);

    await query('UPDATE cbk_users SET last_login = NOW(), failed_attempts = 0 WHERE id = $1', [user.id]);

    return res.json({ accessToken, refreshToken, expiresIn: 900 });
  } catch (err) {
    console.error('[Auth] login error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * POST /api/v1/auth/refresh
 */
async function refreshToken(req, res) {
  const { refreshToken } = req.body;
  try {
    const decoded = jwt.verify(refreshToken, authConfig.jwt.refreshSecret);
    const redis = req.app.locals.redis;
    const stored = await redis.get(`cbk:refresh:${decoded.sub}`);
    if (!stored || stored !== refreshToken) return res.status(401).json({ error: 'Invalid refresh token' });

    const result = await query('SELECT id, username, role FROM cbk_users WHERE id = $1', [decoded.sub]);
    const user = result.rows[0];
    const newAccess = jwt.sign(
      { sub: user.id, username: user.username, role: user.role },
      authConfig.jwt.secret,
      { expiresIn: authConfig.jwt.expiry, algorithm: authConfig.jwt.algorithm }
    );
    return res.json({ accessToken: newAccess, expiresIn: 900 });
  } catch (err) {
    return res.status(401).json({ error: 'Token refresh failed' });
  }
}

/**
 * POST /api/v1/auth/logout
 */
async function logout(req, res) {
  const userId = req.user.sub;
  const redis = req.app.locals.redis;
  await redis.del(`cbk:refresh:${userId}`);
  return res.json({ message: 'Logged out successfully' });
}

module.exports = { login, refreshToken, logout };
