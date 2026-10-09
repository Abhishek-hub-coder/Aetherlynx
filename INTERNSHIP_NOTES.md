# AetherLynx — Internship Work Notes (June 1 – September 1, 2026)

These notes are a complete, evidence-backed summary of the work done during the internship.
Use them to prepare for interviews and to refresh your memory on exactly what was built.

---

## 1. Project Overview

- **Company / Project:** AetherLynx — a multi-tenant HRMS / payroll / compliance platform.
- **My role:** Backend / Python Developer Intern.
- **Tech stack I personally used:**
  - **Backend:** Python, FastAPI, SQLAlchemy ORM, Alembic migrations, Pydantic request/response schemas, bcrypt auth, JWT (HS256)
  - **Database:** SQLite (per-tenant regional DBs + a global registry), SQLAlchemy enums, JSON columns
  - **Security:** RBAC (role-based access control), multi-tenant isolation (every row tenant-scoped), SHA-256 cryptographic audit log
  - **Frontend:** Vanilla JavaScript (`app.js`), HTML, CSS — the dashboard is a single-page UI
  - **Tooling:** Git / GitHub, pytest (303-test suite), seed scripts

---

## 2. What I Built — CRM Module (my main deliverable)

I designed and built the **entire CRM module from scratch**: database models, REST API, RBAC/tenant security, audit logging, seed/demo data, and the frontend UI in the dashboard. Then I wrote a 54-test suite proving it works.

### Model layer (`wps_backend/models.py`)

- **`DBCRMLeadCounter`** (`crm_lead_counters`): one row per tenant (`tenant_id` = PK), `next_val` integer. Provides **atomic, race-free sequential lead code generation** (replaces the old `count()`-based pattern). Each tenant gets its own `CRM-000001, CRM-000002, …` series.
- **`DBCRMLead`** (`crm_leads`): the core lead record:
  - `lead_code` (e.g. `CRM-000001`, human-readable, tenant-scoped)
  - `company_name`, `contact_name`, `contact_email`, `contact_phone` (PII, tenant-isolated)
  - `source` (Website / Referral / Cold Outreach / Inbound / LinkedIn / Conference), `stage` (enum), `assigned_to_id`
  - `deal_value` (Numeric 15,2), `currency` (default AED), `industry`, `location`, `notes`, `followup_date`
  - `tenant_id` FK → tenants (isolation), `created_at` / `updated_at` timestamps
- **`CRMLeadStage` enum:** `New → Contacted → Qualified → Proposal → Negotiation → Won → Lost`
- **`CRMActivityType` enum:** `Call, Meeting, Note, Follow-up`
- **`DBCRMActivity`** (`crm_activities`): timeline log against a lead — `activity_type`, `description`, `performed_by_id` (FK users), `tenant_id`, `timestamp`. Cascade-deletes with the lead.
- **`DBCRMLeadAssignment`** (`crm_lead_assignments`): **full assignment history** — every transfer records `assigned_to_id`, `assigned_by_id`, `assigned_at`, `tenant_id`. This fixes an auditability gap found in review.
- **`DBCRMOnboardingTask`** (`crm_onboarding_tasks`): **auto-created when a lead is moved to "Won"** — tracks the HR onboarding pipeline: `offer_accepted`, `pre_onboarding`, `day1_docs`, `it_access`, `probation_review` (boolean step flags), `status` (NOT_STARTED / IN_PROGRESS / COMPLETED / BLOCKED), `assigned_hr_id`, `notes`, timestamps.
- **`onboarding_hooks.py`** — a lightweight event/hook registry (`OnboardingEvent`, `emit_onboarding_event`, `register_hook`) that emits lifecycle events (`CRM_ONBOARDING_CREATED`, `CRM_ONBOARDING_COMPLETED`, `CRM_ONBOARDING_STEP_DONE`, …). It's the integration seam between CRM onboarding and Employee onboarding (kept as independent modules; `DBUser` has `crm_onboarding_id` reference).

### API layer (`wps_backend/main.py`)

18 endpoints under `/api/crm/*`. All writes require `MANAGE_CRM`, all reads require `VIEW_CRM`, and **every query is scoped by `tenant_id == current_user.tenant_id`**.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/crm/leads` | Create lead → returns `leadId` + generated `leadCode` |
| GET | `/api/crm/leads` | List leads (optional `?stage=` filter); returns `total`, `filtered`, per-stage `pipeline` counts, `wonValue`, `activeValue`, `leads[]` |
| GET | `/api/crm/leads/{id}` | Lead detail + full `activities` timeline |
| PUT | `/api/crm/leads/{id}` | Update lead (validates followup not in past; blocks edits on closed Won/Lost) |
| PUT | `/api/crm/leads/{id}/stage` | Change stage; **forward-only ordering**, blocks closed deals; on **Won → auto-creates onboarding task** |
| PUT | `/api/crm/leads/{id}/assign` | Assign to a user (must be same tenant; records history; blocks closed deals and API-key users) |
| DELETE | `/api/crm/leads/{id}` | Hard delete (cascades activities + assignment history) |
| POST | `/api/crm/leads/{id}/activities` | Add call/meeting/note/follow-up activity |
| GET | `/api/crm/leads/{id}/activities` | Activity history for a lead |
| PUT | `/api/crm/leads/{id}/followup` | Set follow-up date (query param `followup_date`) |
| DELETE | `/api/crm/leads/{id}/followup` | Clear follow-up date |
| GET | `/api/crm/followups/summary` | `{overdue, today, upcoming, totalAttention}` |
| GET | `/api/crm/followups/overdue` | List leads with `daysOverdue` |
| GET | `/api/crm/followups/today` | Follow-ups due today |
| GET | `/api/crm/sales-performance` | KPIs: `totalLeads`, `wonCount`, `lostCount`, `activeCount`, `totalWonValue`, `totalPipelineValue`, `winRate`, `avgDealValue`, `topPerformers` (top 10) |
| GET | `/api/crm/pipeline` | Per-stage `{stage, count, totalValue}` |
| GET | `/api/crm/leads/{id}/onboarding` | Onboarding task status + step progress |
| PUT | `/api/crm/leads/{id}/onboarding` | Update onboarding steps; auto-derives status; emits step/completed events |

### Security: RBAC + tenant isolation

- **`RequirePermission("VIEW_CRM" / "MANAGE_CRM")`** FastAPI dependency at main.py:2887:
  - Resolves current user via `get_current_user` (JWT verify **or** API-key via `DBTenant.api_key`), checks expiry, active status, and tenant match.
  - Loads `DBRole.permissions` (JSON list); grants if it contains the permission **or** `"ALL"`.
  - Denies with **403** otherwise.
- **Tenant isolation:** every single CRM query filters by `tenant_id == user.tenant_id`. Cross-tenant reads/mutations return **404** (not 403) so other tenants can't even discover existence. Assignments verify the target user is in the same tenant.
- **API-key (`SYSTEM`) hardening:** endpoints that require human attribution (`assign`, `add activity`) explicitly reject API-key users with 403.

### Audit logging (the "audits of CRM part")

- Every mutation writes a **cryptographic audit record** via `write_cryptographic_audit_log` → `DBAuditLog`: `actor_id`, `action`, `resource`, `details`, `ip_address`, `tenant_id`, `timestamp`, and `cryptographic_hash`.
- Actions: `CRM_LEAD_CREATED`, `CRM_LEAD_UPDATED`, `CRM_LEAD_DELETED`, `CRM_LEAD_STAGE_CHANGED`, `CRM_LEAD_ASSIGNED`, `CRM_ACTIVITY_CREATED`, `CRM_ONBOARDING_UPDATED`, plus `CRM_ONBOARDING_CREATED` on Won.
- It uses a **SHA-256 blockchain-style hash chain** so audit records are tamper-evident.

### Demo / seed data

- `seed_crm.py` — 12 realistic leads with full lifecycle spread (Won, Contacted, Proposal, Negotiation, New, Lost, Qualified), 15 activities across leads with realistic notes ("Called Rajesh Mehta … Contract signed"), 3 assignment-history records, and the lead counter initialised to the next value.
- `seed_crm_extra.py` — plus extra leads across Indian (Zoho, Dream11, Airtel, Delhivery) and UAE (Emaar, Majid Al Futtaim, Aster DM Healthcare) companies covering multiple currencies (INR/AED) and industries. 35+ demo leads total.
- Demo accounts: `siddharth@aetherlynx.com` (superadmin), `ananya@aetherlynx.com` (director), `vikram@aetherlynx.com` (manager — MANAGE_CRM), `priya@aetherlynx.com` (hr — VIEW_CRM).

---

## 3. Frontend / UI work (`app.js`, `dashboard.html`, `style.css`)

- **CRM UI inside the main dashboard:**
  - `crmLoadData()` — fetches leads, follow-up summary and pipeline in parallel
  - `renderCrmStats()` — KPI cards (won value, active value, attention-required follow-ups)
  - `renderCrmPipelineBar()` — visual pipeline distribution
  - `renderCrmLeadsTable()` — paginated, sortable table with stage color badges (`crmStageColor` / `crmStageBadge`), edit/delete actions gated by permission, pagination controls
  - Modals: `crmOpenCreateModal`, `crmOpenEditModal`, `crmSubmitLead`, `crmDeleteLead` + confirmation, `crmOpenDetailModal` (detail + activity timeline), `crmAssignLead`, `crmChangeStage`, `crmLoadEmployees`
  - Stage-dashboard navigation wiring for the CRM section.
- **Dashboard UI overhaul:** major rework of `dashboard.html`, `app.js`, and `style.css` — the old `dashboard_new.html` was removed in favour of the single main dashboard.
- **Digital twin — department gender split:**
  - Added `gender` column to `DBUser` and HRMS API serialization.
  - Reworked the dept-view classification to be **robust to any data format**: normalises input (`(e.gender || "").trim().toUpperCase()`) and classifies by first character — `M` → Male, `F` → Female, anything else/empty → Non-binary. Removed the redundant gender-split field from the dept view and derived the counts so the view never breaks on legacy or missing data.

---

## 4. Testing (my responsibility to keep the suite green)

- **`test_crm.py` — 54 tests** organised into classes:
  - `TestPermissions` (12): VIEW/MANAGE allowed vs denied, all mutations blocked for no-permission user
  - `TestTenantIsolation` (7): cross-tenant reads/mutations all return 404; list excludes other tenants' leads
  - `TestCRUD` (9): create/get/list/filter/update/delete + not-found paths
  - `TestActivities` (5): create, history ordering, standalone endpoint, not-found
  - `TestPipeline` (6): stage update, full `New→Won` progression, pipeline endpoint aggregation, guards on Won/Lost
  - `TestAssignment` (3): assign, nonexistent user, cross-tenant denied
  - `TestLeadCode` (5): format, sequential generation, per-tenant uniqueness, persisted in DB, counter increments
  - `TestFollowUp` (3): set/clear/summary
  - `TestAuditLogging` (5): create/update/delete/stage/assign each generate an audit record tied to tenant
- **Full suite: 303 tests passing.**
- I also fixed previously-flaky tests (binary checklist, leave attendance, RAG/copilot) by replacing **hardcoded calendar dates** with **dynamically-computed dates** — e.g. leave accrual now compares against `calculate_annual_leave_accrual()` rather than a stale hardcoded `72.5`, and the insufficient-balance test requests `accrued + 1` days. This made assertions stronger, not weaker, and the tests can never rot as real dates pass.

---

## 5. Sample interview answers

**"Tell me about the hardest technical problem you solved."**
The tenant-scoped sequential lead code. Two tenants creating leads simultaneously can't share a `COUNT(*)`-based numbering — that races. I solved it with a dedicated `crm_lead_counters` table (one row per tenant) and a row-locked atomic read (`SELECT … FOR UPDATE` via SQLAlchemy `with_for_update`), so each tenant's `CRM-000001, CRM-000002…` series is generated safely even under concurrency. The test suite verifies 10 leads produce exactly `CRM-000001`…`CRM-000010` and the counter lands on 11.

**"How did you handle security?"**
Two layers. **RBAC**: a reusable `RequirePermission` FastAPI dependency that decodes JWT/API-key auth and checks the role's permission list. **Tenant isolation**: every CRM query is scoped by `tenant_id`, and cross-tenant access returns 404 (so other tenants can't even probe for data). I also wired every mutation into a cryptographic (hash-chained) audit log, and blocked API-key-only users from actions that need a real human owner (assign, activities).

**"What's the feature you're proudest of?"**
The Won-stage automation: when a sales rep moves a lead to Won, the system automatically creates an HR onboarding task with a step checklist (offer accepted, pre-onboarding, day-1 docs, IT access, probation review) and emits integration events — the hand-off between sales and HR that in many products is a manual, lost-scope process.

**"How do you know it works?"**
54 CRM tests plus the full 303-test suite. I test permissions, tenant isolation, the full New→Won pipeline, sequential lead codes, follow-up overdue logic, audit records for every mutation, and onboarding auto-creation — all hitting the real FastAPI app through `TestClient` against a real (throwaway) database.

---

## 6. Quick facts to remember

- **18** CRM endpoints, **5** new CRM tables, **54** CRM tests, **303** total tests passing.
- CRM pipeline stages: New → Contacted → Qualified → Proposal → Negotiation → Won / Lost.
- Permissions: `VIEW_CRM` (read) and `MANAGE_CRM` (write), plus `"ALL"` superadmin bypass.
- Lead code: `CRM-000001`, per-tenant, atomic via row-locked counter.
- Writes are audit-logged with SHA-256 chained hashes (tamper-evident).
- Tech: Python · FastAPI · SQLAlchemy · Alembic · SQLite · Vanilla JS/HTML/CSS · Git · pytest.
- Git branch with all this work: `Abhishekrecentwork` (commit `779c8a16`).