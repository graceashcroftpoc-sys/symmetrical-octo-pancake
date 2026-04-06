-- =====================================================
-- COMBANK DIGITAL - Core Schema Migration
-- Version: 3.2.0
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Customers
CREATE TABLE cbk_customers (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name       VARCHAR(200) NOT NULL,
    nic             VARCHAR(20) UNIQUE NOT NULL,
    email           VARCHAR(150) UNIQUE NOT NULL,
    mobile          VARCHAR(20) NOT NULL,
    kyc_status      VARCHAR(20) DEFAULT 'PENDING',
    risk_rating     VARCHAR(10) DEFAULT 'LOW',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Users (portal login)
CREATE TABLE cbk_users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id     UUID REFERENCES cbk_customers(id),
    username        VARCHAR(100) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    role            VARCHAR(30) DEFAULT 'CUSTOMER',
    is_active       BOOLEAN DEFAULT TRUE,
    failed_attempts INT DEFAULT 0,
    last_login      TIMESTAMP,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Accounts
CREATE TABLE cbk_accounts (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id         UUID REFERENCES cbk_customers(id),
    account_number      VARCHAR(20) UNIQUE NOT NULL,
    account_type        VARCHAR(30) NOT NULL,
    currency            CHAR(3) DEFAULT 'LKR',
    balance             NUMERIC(18,2) DEFAULT 0,
    available_balance   NUMERIC(18,2) DEFAULT 0,
    status              VARCHAR(20) DEFAULT 'ACTIVE',
    freeze_reason       TEXT,
    frozen_at           TIMESTAMP,
    last_transaction_date TIMESTAMP,
    opened_date         TIMESTAMP DEFAULT NOW()
);

-- Transactions
CREATE TABLE cbk_transactions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id      UUID REFERENCES cbk_accounts(id),
    type            VARCHAR(10) NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    currency        CHAR(3) DEFAULT 'LKR',
    description     TEXT,
    reference       VARCHAR(100),
    balance_after   NUMERIC(18,2),
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Loans
CREATE TABLE cbk_loans (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id         UUID REFERENCES cbk_customers(id),
    loan_type           VARCHAR(50),
    principal_amount    NUMERIC(18,2),
    outstanding_balance NUMERIC(18,2),
    interest_rate       NUMERIC(5,2),
    tenure_months       INT,
    emi_amount          NUMERIC(18,2),
    next_due_date       DATE,
    status              VARCHAR(20) DEFAULT 'ACTIVE',
    disbursed_date      TIMESTAMP DEFAULT NOW()
);

-- Loan Applications
CREATE TABLE cbk_loan_applications (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id       UUID REFERENCES cbk_customers(id),
    loan_type         VARCHAR(50),
    requested_amount  NUMERIC(18,2),
    tenure_months     INT,
    purpose           TEXT,
    credit_score      INT,
    status            VARCHAR(20) DEFAULT 'PENDING',
    created_at        TIMESTAMP DEFAULT NOW()
);

-- KYC Documents
CREATE TABLE cbk_kyc_documents (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id     UUID REFERENCES cbk_customers(id),
    document_type   VARCHAR(50),
    s3_key          TEXT,
    status          VARCHAR(20) DEFAULT 'UPLOADED',
    uploaded_at     TIMESTAMP DEFAULT NOW()
);

-- Audit Log
CREATE TABLE cbk_audit_log (
    id              BIGSERIAL PRIMARY KEY,
    entity_type     VARCHAR(50),
    entity_id       UUID,
    action          VARCHAR(50),
    performed_by    TEXT,
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT NOW()
);
