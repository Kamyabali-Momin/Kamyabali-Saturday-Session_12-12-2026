# Phase 1 Implementation Plan — Platform Foundation, Identity, Security, Billing & Workflow

**Document Path:** `docs/implementation/Phase-01-Platform-Foundation-Security-Billing-Workflow.md`  
**Phase Scope:** 11 Module Groups (12 Comparison Rows `R5`–`R16` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `A1` (27 FRs), `A2` (22 FRs), `P` (9 FRs), `S` (APIs), `X` (`FR-205` add-on link)  
**BRD References:** `BR-001`–`BR-045`, `BR-129`–`BR-135`, `NFR-150`–`NFR-162`, `NFR-173`–`NFR-199`  
**PRD References:** Epic `E-10` (`PR-050`–`PR-054`), Journey `J1` (Priya, Platform Operator), Personas: Tenant Admin (Rahul), Security Admin, Developer, Employee  
**Release Boundaries:** **R1** (Core Launch), **R1.1** (`PP-1` Partner Add-on entitlement), **Backlog** (`FR-331`, `FR-1101`–`FR-1103`, `FR-1250`, `FR-1252`, `FR-1253`, `FR-329`, `FR-307`, `FR-312`), **Future/Out of Scope** (`FR-1400`, `FR-1401` EOR operations)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 1.1 | **AI Governance & Cost** | AI Spend Caps & Fallback, Live Interview Billing Reconciliation, Human Confirmation Audit | `FR-011`, `FR-012`, `FR-013`, `FR-003` | **R1** |
| 1.2 | **API & Developer Platform** | Scoped API Key Register, Key Expiry & Rotation Grace, Rate Limits & Sunset Headers, OpenAPI Docs, M2M OAuth / Scheduled Exports / Usage Analytics | `FR-149`, `FR-314`, `FR-1254`, `FR-1255` (R1); `FR-1250`, `FR-1252`, `FR-1253`, `FR-329` (Backlog) | **R1 + Backlog** |
| 1.3 | **Authentication & Sign-in** | Password + MFA Login, Privileged MFA Enforcement, Scoped 5-Min Step-Up Re-Auth, Extended Forgot-Password / CAPTCHA | `FR-151`, `FR-326` (R1); `FR-331` (Backlog) | **R1 + Backlog** |
| 1.4 | **Enterprise Identity** | SAML/OIDC SSO (5 IdPs), SCIM Provisioning, Enforced SSO & Max-2 Named Break-Glass Admins | `FR-150`, `FR-151` | **R1** |
| 1.5 | **Platform Architecture & Integrations** | Shared Connector Lifecycle (Connect/Test/Disconnect), Encrypted Credentials, Shared-Schema RLS Hosting, EOR Readiness Marker | `FR-005`, `FR-310`, `FR-001`, `FR-083`, `FR-194` (R1); `FR-1400`, `FR-1401` (Future/OOS) | **R1; EOR Future/OOS** |
| 1.6 | **Security & Governance** | Tenant Isolation, Customer-Approved Support Access, 2-Operator Emergency Access, Per-Tenant KMS Key Lifecycle, 4-Eyes Destructive Protection | `FR-001`, `FR-009`, `FR-010`, `FR-325`, `FR-326` | **R1** |
| 1.7 | **Subscription & Billing** | Standard/Pro/Enterprise Plans + PP Add-on, Payment Grace Read-Only Mode, Renewal Notices, Trial Extension & Cancellation, Tax/Refunds & Quotas | `FR-002`, `FR-003`, `FR-004`, `FR-308`, `FR-309` (R1); `FR-307`, `FR-312` (Backlog); `FR-205` (R1.1) | **R1 + R1.1 + Backlog** |
| 1.8 | **Tenant & Company Setup** | Multi-Company Switcher, Company Master, Deactivation Non-Escalation Rule | `FR-006`, `FR-305` | **R1** |
| 1.9 | **Tenant Settings & Branding** | Custom Domain DNS Verification, Workspace Branding & 13 Languages, White-Label Enterprise Gate | `FR-007`, `FR-084`, `FR-303`, `FR-304` | **R1** |
| 1.10 | **Users, Groups & Permissions** | Role Templates, Record/Company Scope (Fail-Closed), Field-Level Privacy & Step-Up Reveal | `FR-008`, `FR-006`, `FR-326` | **R1** |
| 1.11 | **Workflow & Notifications** | Shared Approval Chains & Escalation, Signed-In Review Links (No Token Decision), Chat Approvals (Default Off), Send-Back/Reassign/Deadline | `FR-183`, `FR-190`, `FR-180` (R1); `FR-1101`–`FR-1103` (Backlog) | **R1 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **All Authenticated Users** | `/login`, `/mfa`, `/step-up` | Sign-In & Reusable Step-Up Modal | Password/SSO login, MFA enrollment/challenge, 5-min operation-scoped step-up re-auth |
| **Tenant Admin (Rahul)** | `Settings → Company & Branding` | Company Master, Domain & Branding | Multi-company switcher, DNS TXT verification, logo/accent preview, 13-language locale |
| **Tenant Admin (Rahul)** | `Settings → Billing & Plan` | Subscription, Invoices & Grace Banner | Plan comparison (Standard/Pro/Enterprise + PP-1 add-on), payment recovery, cancellation |
| **Tenant Admin / Security** | `Settings → Users & Permissions` | Role Matrix & Privacy Controls | Role templates, company-scoped grants, masked field indicators |
| **Tenant Admin / Security** | `Settings → Identity & SSO` | Enterprise SSO, SCIM & Break-Glass | 5 IdP setup, SCIM sync health, max-2 named emergency admins |
| **Tenant Admin / Security** | `Settings → Security & Support` | Support Access & KMS Lifecycle | Approve/revoke vendor support requests, view KMS key state, 4-eyes destructive gates |
| **Developer / Admin** | `Settings → Developer API` | API Key Register & Webhooks | Scoped keys, expiry/rotation grace wizard, rate-limit headers, OpenAPI docs |
| **Tenant Admin** | `Settings → Integrations & AI` | Connectors & AI Governance | Connect/test/disconnect adapters, AI spend cap & billable session outcomes |
| **Approver / Manager** | `Workflow → Approvals` | Signed-In Approval Review | Multi-step approval timeline, signed-in approve/reject (no one-click email decisions) |
| **Platform Operator (Priya)** | `Operator → Tenants & Support` | Operator Support & Emergency Console | Request customer support access, 2-operator emergency break-glass evidence |

---

## 3. Fields, Tables, Filters & Actions

- **API Key Register (`FR-149`, `FR-314`):**
  - *Fields:* `key_name`, `scopes[]`, `expires_at`, `rotation_grace_hours`, `rate_limit_rpm`.
  - *Table Columns:* Key Prefix, Name, Scopes, Status (`Active` / `Rotating` / `Expired` / `Revoked`), Expires At, Last Used.
  - *Filters:* Status, Scope, Expiring Within (7d/30d).
  - *Actions:* Create Key (step-up), Rotate with Grace, Revoke Immediately, View OpenAPI Docs.
- **Support Access & KMS (`FR-009`, `FR-325`, `FR-326`):**
  - *Fields:* `ticket_ref`, `operator_id`, `reason`, `duration_minutes`, `approval_status`, `kms_key_alias`, `key_state`.
  - *Actions:* Approve Support Window, Revoke Active Window, Trigger 2-Operator Emergency Access, Rotate/Shred KMS Key (4-eyes).
- **Subscription & Payment Grace (`FR-002`–`FR-004`, `FR-308`, `FR-309`):**
  - *Fields:* `plan_tier` (`standard` | `pro` | `enterprise`), `pp_addon_enabled`, `billing_status` (`trial` | `active` | `grace_readonly` | `suspended`), `grace_ends_at`, `renewal_notice_sent_at`.
  - *Actions:* Pay Invoice, Extend Trial, Request Cancellation, Toggle PP-1 Add-on (Pro/Enterprise only).
- **Approval Inbox (`FR-183`, `FR-190`):**
  - *Table Columns:* Request ID, Module, Requester, Current Stage, SLA Remaining, Status.
  - *Actions:* Open Signed-In Detail, Approve, Reject (with mandatory reason), Escalate. *(Backlog `FR-1101..1103` Send-Back/Reassign gated behind feature flag).*

---

## 4. Validations & Business Rules

1. **Tenant Isolation (`FR-001`, `BR-131`):** Every query and API endpoint enforces `tenant_id` via PostgreSQL Row-Level Security (RLS). Cross-tenant access fails closed (`403`).
2. **Company Deactivation (`FR-006`, `OD`):** Deactivating a company **never** grants automatic all-company access to affected users; users see an empty/reassignment state until explicitly granted another company.
3. **Scoped 5-Min Step-Up (`FR-326`):** Sensitive actions (key rotation, bank/salary reveal, support approval, destructive delete) require a fresh, single-use, operation-specific challenge valid for **5 minutes**.
4. **Enforced SSO Break-Glass (`FR-150`, `FR-151`):** Enforced SSO permits at most **2 named MFA-enabled emergency admins**, with mandatory audit log + security alert on use.
5. **Payment Grace Read-Only (`FR-003`, `FR-004`, `OD-24`, `X-175`):** In `grace_readonly`, sign-in, read, and payment succeed; writes to paid features are blocked (`402/403`). Renewal notices fire **30 days** (annual) and **7 days** (monthly) prior. Compliance-critical jobs continue regardless of billing state.
6. **AI Billing & Human Confirmation (`FR-011`, `FR-012`, `FR-013`, `BR-129`, `BR-130`):** Failed/abandoned AI live interviews incur **0 billable minutes**; completed sessions record **once** idempotently. AI never finalises decisions without server-recorded human confirmation.
7. **No External Decision in Notifications (`FR-190`):** Email/SMS/WhatsApp/Push notifications contain a deep link to the signed-in item only; token-only one-click approval is refused and audited. Chat approvals (`FR-180`) default **OFF** and cover only routine leave, attendance, and timesheets.
8. **Brand & AA Contrast (`X-233`, `C6`):** Primary brand `#009197`; normal-text primary buttons/links use `#00767B` (`5.42:1` AA).

---

## 5. End-to-End Workflows

1. **Tenant Onboarding → Domain & Branding → SSO:** Signup (`FR-002`) → Company Master setup (`FR-305`) → DNS TXT record verification (`FR-303` Pending → Verified/Error) → Branding & Locale (`FR-007`, `FR-084`) → SSO IdP + SCIM + ≤2 Break-Glass Admins (`FR-150`).
2. **Customer-Approved Support Access:** Operator requests access (`ticket_ref`, duration) → Tenant Admin completes 5-min step-up & approves → Time-boxed session opens with immutable audit → Auto-expires or manual revoke (`FR-009`, `FR-010`).
3. **Payment Grace & Recovery:** Invoice overdue → Tenant enters `grace_readonly` → Global read-only banner shown, paid writes return `402` → Admin pays invoice → Immediate restore to `active` (`FR-003`, `FR-004`).

---

## 6. Permissions & RBAC Matrix

| Role | Tenant/Billing | Identity/KMS | API Keys | Connectors/AI | Approvals |
|---|---|---|---|---|---|
| **Platform Operator** | Read status / Suspend | Request support (needs Tenant Admin) / 2-Op Emergency | View metadata only | Health metadata | None |
| **Tenant Admin** | Full (with step-up for cancel) | Full (step-up + 4-eyes for KMS shred) | Full (step-up) | Connect/Test/Disconnect | View/Escalate |
| **Security Admin** | Read | Full (step-up) | Audit/Revoke | Audit | Audit |
| **Manager / Approver** | None | None | None | None | Signed-in Approve/Reject |
| **Employee** | None | Own MFA/Sessions | None | None | Own requests |

---

## 7. UI States & Accessibility

- **States:** Skeleton loading, empty reassignment state on company deactivation, RFC 9457 `problem+json` error banners, read-only payment-grace banner, expired step-up challenge modal, and explicit **"R1.1 / Backlog — Feature Gated"** badges on `FR-331`, `FR-1101..1103`, `FR-1250/1252/1253`, `FR-307/312`, `FR-1400/1401`.
- **Accessibility:** WCAG 2.1 AA (`#00767B` button fills, keyboard-navigable step-up modal, `aria-live` status banners, 44px touch targets).

---

## 8. Database Requirements (PostgreSQL + RLS)

- `tenants` (`id`, `slug`, `plan_tier`, `pp_addon`, `billing_status`, `grace_ends_at`, `kms_key_id`, `hosting_mode`)
- `companies` (`id`, `tenant_id`, `name`, `country_code`, `is_active`, `deactivated_at`)
- `user_company_grants` (`user_id`, `company_id`, `tenant_id`, `role_id`, `granted_by`)
- `step_up_challenges` (`id`, `tenant_id`, `user_id`, `operation`, `token_hash`, `expires_at`, `used_at`)
- `support_access_grants` (`id`, `tenant_id`, `operator_id`, `approved_by`, `emergency_second_op`, `expires_at`, `revoked_at`)
- `api_keys` (`id`, `tenant_id`, `prefix`, `secret_hash`, `scopes`, `expires_at`, `grace_until`, `revoked_at`)
- `approval_chains` & `approval_items` (`id`, `tenant_id`, `entity_type`, `entity_id`, `stage`, `status`, `decided_by`, `decided_at`)
- **RLS Policy:** `USING (tenant_id = current_setting('app.current_tenant_id')::uuid)` on every tenant-scoped table.

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `POST /api/v1/auth/step-up` | Issue/verify 5-min operation-scoped challenge | `FR-326` |
| `GET/POST /api/v1/platform/api-keys`, `POST .../rotate` | List, create, rotate-with-grace, revoke API keys | `FR-149`, `FR-314` |
| `GET/POST /api/v1/platform/sso`, `POST /api/v1/platform/break-glass` | Configure 5 IdPs & ≤2 break-glass admins | `FR-150`, `FR-151` |
| `POST /api/v1/platform/support-access/request`, `POST .../approve`, `POST .../revoke` | Customer-approved & 2-operator support access | `FR-009`, `FR-010` |
| `GET/POST /api/v1/platform/kms/rotate` | Per-tenant KMS lifecycle (4-eyes) | `FR-325` |
| `GET/POST /api/v1/billing/subscription`, `POST /api/v1/billing/pay` | Plan, PP-1 add-on, payment grace recovery | `FR-002`–`FR-004`, `FR-308`, `FR-309` |
| `GET/POST /api/v1/companies`, `POST /api/v1/companies/:id/deactivate` | Company Master & fail-closed deactivation | `FR-006`, `FR-305` |
| `POST /api/v1/connectors/:id/test`, `POST .../disconnect` | Shared connector health & lifecycle | `FR-005`, `FR-310` |
| `GET/POST /api/v1/approvals/:id/decide` | Signed-in approval decision (blocks token-only) | `FR-183`, `FR-190` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Foundational phase — Phases 2–10 depend on Phase 1 tenancy, RLS, RBAC, step-up, connectors, and approval engine.
- **Current Prototype vs. Production Gaps:** Workspace has `PlatformSecurityScreen.tsx`, `LoginScreen.tsx`, `AuditScreen.tsx`, and `/api/v1/platform/api-keys`; missing PostgreSQL RLS, real KMS, SAML/OIDC/SCIM IdP adapters, real payment gateway webhooks, and 2-operator emergency console.
- **Acceptance Criteria:**
  - **R1:** Zero cross-tenant data leaks (`NFR-152`); 5-min step-up blocks stale/wrong-op tokens; company deactivation leaves zero unintended access; payment grace blocks paid writes while allowing read/pay; AI failed sessions bill `0` mins; email notifications refuse token-only approval.
  - **R1.1 / Backlog:** `PP-1` add-on entitlement gated to Pro/Enterprise; `FR-331`, `FR-1101..1103`, `FR-1250/1252/1253`, `FR-307/312` remain disabled/gated until scheduled release.
