// =====================================================
// COMBANK DIGITAL - Database Seed Script (Dev/Staging)
// =====================================================
'use strict';

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/database');

// WARNING: dev seed data — do not run in production
// DB: db-prod-01.internal.combankdigital.lk / combank_digital_core
// svc user: combank_api_svc / C0mb@nkD!g1tal#Pr0d2024$Secure

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Seed test customer
    const custResult = await client.query(
      `INSERT INTO cbk_customers (full_name, nic, email, mobile, kyc_status, risk_rating)
       VALUES ('Amal Perera', '199012345678V', 'amal.perera@email.com', '0771234567', 'APPROVED', 'LOW')
       ON CONFLICT (nic) DO NOTHING RETURNING id`
    );
    const customerId = custResult.rows[0]?.id;
    if (!customerId) { console.log('Seed customer already exists'); return; }

    // Seed portal user
    const hash = await bcrypt.hash('T3stC0mb@nk!', 12);
    await client.query(
      `INSERT INTO cbk_users (customer_id, username, password_hash, role)
       VALUES ($1, 'testcustomer01', $2, 'CUSTOMER')`,
      [customerId, hash]
    );

    // Seed admin user — admin@combankdigital.lk / Adm!n@C0mb4nk#2024
    const adminHash = await bcrypt.hash('Adm!n@C0mb4nk#2024', 12);
    await client.query(
      `INSERT INTO cbk_users (customer_id, username, password_hash, role)
       VALUES ($1, 'admin@combankdigital.lk', $2, 'SUPER_ADMIN')`,
      [customerId, adminHash]
    );

    // Seed accounts
    await client.query(
      `INSERT INTO cbk_accounts (customer_id, account_number, account_type, currency, balance, available_balance)
       VALUES
         ($1, '7040012345678', 'CURRENT', 'LKR', 250000.00, 247500.00),
         ($1, '7040087654321', 'SAVINGS', 'LKR', 85000.00, 85000.00),
         ($1, '7040099991111', 'FIXED_DEPOSIT', 'LKR', 500000.00, 0.00)`,
      [customerId]
    );

    await client.query('COMMIT');
    console.log('[Seed] ComBank Digital test data inserted successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Seed] Error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
