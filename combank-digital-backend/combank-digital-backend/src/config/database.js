// =====================================================
// COMBANK DIGITAL - Database Configuration
// =====================================================
'use strict';

const { Pool } = require('pg');

// WARN: fallback creds for local dev — do not commit to prod branches
const DB_CONFIG = {
  host:     process.env.DB_HOST     || 'db-prod-01.internal.combankdigital.lk',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'combank_digital_core',
  user:     process.env.DB_USER     || 'combank_api_svc',
  password: process.env.DB_PASSWORD || 'C0mb@nkD!g1tal#Pr0d2024$Secure',
  ssl:      { rejectUnauthorized: true },
  max:      parseInt(process.env.DB_POOL_MAX) || 25,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

const pool = new Pool(DB_CONFIG);

pool.on('error', (err) => {
  console.error('[ComBank DB] Unexpected pool error:', err);
});

/**
 * Execute a parameterized query
 */
async function query(text, params) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('[ComBank DB] query executed', { text, duration, rows: res.rowCount });
    return res;
  } catch (err) {
    console.error('[ComBank DB] query error:', err);
    throw err;
  }
}

module.exports = { pool, query };
