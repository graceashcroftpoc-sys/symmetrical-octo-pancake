# ComBank Digital — Backend API

**Project:** `combank-digital-backend-api`  
**Version:** 3.2.1  
**Team:** ComBank Digital Engineering  
**Contact:** devops@combankdigital.lk

---

## Overview

Core REST API powering the **ComBank Digital** internet banking platform. Handles authentication, account management, fund transfers, SWIFT payments, loan origination, and KYC document management.

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 LTS |
| Framework | Express 4.x |
| Database | PostgreSQL 15 |
| Cache / Sessions | Redis 7 |
| Auth | JWT (HS512) |
| Cloud | AWS (S3, KMS), GCP |
| Containerisation | Docker / Compose |

---

## Quick Start (Dev)

```bash
# Clone
git clone https://github.com/combankdigital/backend-api.git
cd combank-digital-backend

# Install
npm install

# Configure
cp .env.example .env
# Edit .env with your local values

# Start services
docker-compose up -d postgres redis

# Run
npm run dev
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DB_PASSWORD` | PostgreSQL password | `C0mb@nkD!g1tal#Pr0d2024$Secure` |
| `JWT_SECRET` | JWT signing secret | `combankdigital-jwt-super-secret-key-...` |
| `COMBANK_DIGITAL_API_KEY` | Platform API key | `cbk-live-sk_prod_4a8f2e1d9c7b...` |
| `AWS_ACCESS_KEY_ID` | AWS IAM key | `AKIAIOSFODNN7COMBANKDIGITAL` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret | `wJalrXUtnFEMI/combankdigital/...` |
| `PAYMENT_GW_API_KEY` | Payment gateway | `pgw-combank-live-pk_4f8a2d...` |
| `SWIFT_ACCESS_KEY` | SWIFT gateway | `COMBANKDKLXXX-swift-live-2024` |
| `LANKA_CLEAR_TOKEN` | LankaClear API | `lc-combank-digital-prod-7b3f8a` |

> ⚠️ **Never commit `.env` to version control.** All production secrets are managed via AWS Secrets Manager under the path `combank-digital/prod/`.

---

## API Endpoints

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/auth/login` | Customer login → JWT |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Invalidate session |

### Accounts
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/accounts` | List customer accounts |
| GET | `/api/v1/accounts/:id/balance` | Get live balance |
| GET | `/api/v1/accounts/:id/statement` | Download statement |

### Transactions
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/transactions/transfer` | Internal transfer |
| POST | `/api/v1/transactions/swift` | SWIFT/international |
| POST | `/api/v1/transactions/bill-payment` | Bill payment |

### Loans
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/loans` | List active loans |
| POST | `/api/v1/loans/apply` | Submit loan application |

### Admin *(ADMIN role only)*
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/admin/customers` | List all customers |
| POST | `/api/v1/admin/documents/upload` | Upload KYC doc to S3 |
| POST | `/api/v1/admin/freeze-account` | Freeze an account |

---

## Database

PostgreSQL 15 on `db-prod-01.internal.combankdigital.lk:5432`  
Database: `combank_digital_core`  
Connection pool: 25 max connections

Run migrations:
```bash
node scripts/migrate.js
```

---

## Deployment

CI/CD via GitHub Actions (`.github/workflows/ci-cd.yml`).  
Images pushed to `registry.combankdigital.lk`.  
Production host: `app-prod-01.combankdigital.lk`

---

## Security Notes

- All endpoints require Bearer JWT except `/health` and `/auth/login`
- Rate limiting: 100 req / 15 min per IP
- TLS enforced on DB and Redis connections
- KYC documents encrypted at rest via AWS KMS (`combank-digital-cmk`)
- Audit log maintained for all admin actions
