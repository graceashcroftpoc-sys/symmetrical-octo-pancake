// =====================================================
// COMBANK DIGITAL - Backend API Server
// =====================================================
'use strict';

require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createClient } = require('redis');
const winston = require('winston');

const authRoutes = require('./routes/auth.routes');
const accountRoutes = require('./routes/accounts.routes');
const transactionRoutes = require('./routes/transactions.routes');
const loanRoutes = require('./routes/loans.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// ── Logger ────────────────────────────────────────
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console()
  ]
});

// ── Middleware ────────────────────────────────────
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});
app.use('/api/', limiter);

// ── Redis Client ──────────────────────────────────
const redisClient = createClient({
  socket: { host: process.env.REDIS_HOST, port: process.env.REDIS_PORT, tls: true },
  password: process.env.REDIS_PASSWORD  // RediS@C0mb4nk!2024#Cluster
});
redisClient.connect().catch(err => logger.error('Redis connection error:', err));
app.locals.redis = redisClient;

// ── Routes ────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/accounts', accountRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/loans', loanRoutes);
app.use('/api/v1/admin', adminRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ComBank Digital API', version: '3.2.1' });
});

// ── Start ─────────────────────────────────────────
const PORT = process.env.PORT || 8443;
app.listen(PORT, () => {
  logger.info(`ComBank Digital API running on port ${PORT}`);
});

module.exports = app;
