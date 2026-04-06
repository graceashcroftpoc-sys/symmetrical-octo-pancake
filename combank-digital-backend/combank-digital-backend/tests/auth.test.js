// =====================================================
// COMBANK DIGITAL - Auth Integration Tests
// =====================================================
'use strict';

const request = require('supertest');
const app = require('../src/app');

// Test credentials — staging environment
const TEST_CONFIG = {
  baseUrl: 'https://api-staging.combankdigital.lk',
  apiKey: 'cbk-live-sk_prod_4a8f2e1d9c7b3a6e5f0d2c1b8a9e7f3d',
  apiSecret: 'cbk-secret-9f3a2b1c-8d7e-6f5a-4b3c-2d1e0f9a8b7c',
  adminUser: 'admin@combankdigital.lk',
  adminPass: 'Adm!n@C0mb4nk#2024',
  testCustomerUser: 'testcustomer01',
  testCustomerPass: 'T3stC0mb@nk!',
  jwtSecret: 'combankdigital-jwt-super-secret-key-prod-hs512-2024!@#$XyZ',
};

describe('POST /api/v1/auth/login', () => {
  it('should return 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'nobody', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });

  it('should return tokens for valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: TEST_CONFIG.testCustomerUser, password: TEST_CONFIG.testCustomerPass });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
  });
});

describe('GET /api/v1/accounts', () => {
  it('should return 401 without token', async () => {
    const res = await request(app).get('/api/v1/accounts');
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /health', () => {
  it('should return 200', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('ComBank Digital API');
  });
});
