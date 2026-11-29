# Security & Compliance Audit Report

This report records security practices, credential handling, data privacy, and dependency audit results for RailPulse AI.

---

## 1. Secrets & Environment Handling
- **Zero Hardcoded Credentials**: All passwords, JWT secret keys, and database connection strings are read strictly from `.env` or system environment variables.
- **Safe Example File**: Documented safely in `backend/.env.example` with sanitized placeholders.
- **Access Token Expiration**: Enforced at 1440 minutes (24 hours) via HS256 JWT signatures.

---

## 2. Network & External API Security
- **Encrypted External Egress**: Connections to Open-Meteo or external APIs require TLS 1.3 / HTTPS.
- **No Scraping or CAPTCHA Bypass**: Explicitly prohibits web scraping of NTES/IRCTC or unauthorized gateway probing.
- **Adapter Timeout & Fallback**: All external adapters enforce a 5-second timeout and report explicit `UNAVAILABLE` status on failure.

---

## 3. Model Loading & Serialization Security
- **Arbitrary Code Execution Prevention**: The application loads `.joblib` files only from the internal `artifacts/models/` directory produced by its own audited training pipeline.
- **Untrusted Deserialization**: No untrusted client-supplied pickle or joblib payloads are ever deserialized.

---

## 4. Database & ORM Security
- **SQL Injection Prevention**: Enforced through SQLAlchemy 2.0 parameterized queries and ORM mappings.
- **Transaction Isolation**: Database connections use thread-safe pooling with automatic rollback on errors.
- **Role-Based Access Control**: Passenger vs. Admin permissions verified via dependency injection (`get_current_active_admin`).
