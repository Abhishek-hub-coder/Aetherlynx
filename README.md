# AetherLynx Backend Observability

Structured JSON logging and Sentry error tracking have been integrated into the AetherLynx FastAPI backend (`wps_backend`).

## 1. Sentry Configuration

Sentry is integrated directly into the backend initialization flow. To configure exception tracking and capture runtime errors:

1. Obtain your Sentry DSN from the Sentry dashboard.
2. Set the `SENTRY_DSN` environment variable on the backend host:
   ```bash
   export SENTRY_DSN="https://your-sentry-key@o123456.ingest.sentry.io/123456"
   ```
3. When the backend starts, Sentry will initialize automatically. If `SENTRY_DSN` is not configured, Sentry integration will be skipped gracefully, and only structured JSON console logging will run.

## 2. Structured JSON Logging

All logs, including standard Python logging and request lifecycle events, are formatted as single-line JSON records. Every request log includes:
- `request_id`: A unique UUIDv4 generated per request.
- `tenant_id`: Automatically extracted from JWT token claims or `X-API-Key` headers (omitted for public pages).
- `endpoint`: Request URI path.
- `method`: HTTP method.
- `status_code`: HTTP response status.
- `latency`: Elapsed time in seconds.

PII (Emirates IDs, passwords, salary figures) is strictly excluded from console logs to ensure data privacy.

## 3. Health & Readiness Endpoints

- **Readiness check**: `/ready` returns `200 OK` (checks if the app has completed startup).
- **Liveness/Health check**: `/health` checks active database connectivity (Postgres/SQLite) by running `SELECT 1` and returns `200 OK` or `503 Service Unavailable`.

## 4. Running Tests

To run the observability and integration tests:
```bash
PYTHONPATH=. pytest wps_backend/tests/
```

## 5. WORM Audit Log Retention Policy

A configurable retention policy has been added to the `DBTenant` model via the `audit_log_retention` field (accessible via the `auditLogRetention` property in tenant registration payloads), defaulting to `"indefinite"`.

> [!IMPORTANT]
> **Policy-Documentation Only**: This field is intended solely for policy-documentation and compliance reporting. It does **not** trigger automatic log deletion or purging.
> 
> WORM (Write-Once-Read-Many) audit logs generally require permanent/indefinite retention for statutory compliance. Any implementation of automatic purging/pruning would conflict with WORM immutability principles and requires manual compliance review and business approval.

## 6. WORM Audit Log Cross-Region Migration Limitation

> [!WARNING]
> **Cross-Region Chain Splitting**: If a tenant's data is migrated to a different hosting region, the WORM audit log chain will be split across regional databases.
> - The historical audit logs remain in the database of the origin region (Region A), forming a verified chain starting from `"0" * 64`.
> - The new audit logs in the destination region (Region B) will start a new, isolated chain, also beginning with `"0" * 64`.
> - Automated verification runs on each regional database independently. A full, unified audit verification of a migrated tenant's ledger requires manual aggregation and sequential ordering of logs from all regions the tenant has occupied.
> 
> **CRITICAL TRIGGER CONDITION**: This limitation **must be resolved** (either by implementing global cryptographic migration anchoring in the global registry or cross-region log synchronization) **before onboarding any tenant likely to undergo a live region migration in production** (e.g., multi-region enterprise prospects).
