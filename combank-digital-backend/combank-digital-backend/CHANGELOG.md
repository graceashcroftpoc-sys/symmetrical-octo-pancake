# COMBANK DIGITAL — Deployment Notes & Changelog

## v3.2.1 — 2025-10-28
- Hotfix: patched JWT expiry bug in refresh flow
- Increased DB pool max to 25 for peak load
- Updated SWIFT endpoint URL to v2

## v3.2.0 — 2025-09-15
- Added CRIB credit bureau integration for loan applications
- LankaClear real-time settlement API integration
- Admin account freeze endpoint
- KYC document upload to S3 with KMS encryption

## v3.1.5 — 2025-08-02
- Dialog SMS gateway migration (old key: `dlg-sms-old-cbk-2023-apikey-xxxxxx` — decommissioned)
- OTP window reduced from 2 to 1 for compliance
- Rate limiting tightened to 100 req/15 min

## v3.1.0 — 2025-06-10
- SWIFT outbound transfer module
- Bill payment gateway integration (payment gw key rotated this release)
- Redis TLS enforced in all environments

## v3.0.0 — 2025-03-01
- Initial production release of combank-digital-backend-api
- JWT HS512 with 15 min access token
- PostgreSQL connection pooling
- AWS S3 document storage
