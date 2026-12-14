# Phase 10 Implementation Plan — Enterprise Integrations, Compliance, Mobile, Operator & QA Readiness

**Document Path:** `docs/implementation/Phase-10-Enterprise-Integrations-Compliance-Mobile-QA.md`  
**Phase Scope:** 7 Module Groups (9 Comparison Rows `R69`–`R77` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `A1`, `A2`, `P`, `S`, `T` (6 FRs), `NFR-150`–`NFR-199`  
**BRD References:** `BR-001`–`BR-019`, `BR-200`–`BR-205`, 18 Go-Live Gates (`PRODUCT GO-LIVE GATES`)  
**PRD References:** Epic `E-10`, Journey `J1` (Priya, Platform Operator), Personas: Platform Operator, Tenant Admin, Security Admin, Mobile Employee  
**Release Boundaries:** **R1** (Tenant/Company SMTP + fallback, Encrypted backups + restore drills + alerts, Mobile backend-first contracts for 14 Jan 2027 GA + offline attendance + 13 languages/RTL + trip start/end, Operator support approval / 2-op emergency, Release/QA WCAG 2.1 AA + perf/availability gates, Technical admin shared jobs/audit, Tenant offboarding export-before-purge), **Post-GA / Certification** (SOC 2 Type I within 6m GA, ISO 27001 within 12m GA, Full mobile recruiter pipeline, Field tracking), **Backlog** (`FR-317`, `FR-1251`, `FR-327`–`FR-329`, `FR-332`, `FR-315`)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 10.1 | **Enterprise Integrations** | Tenant/Company SMTP (Primary, Test Email, Encrypted Secrets, Platform Fallback); Packaged Connectors & Lifecycle Events | `FR-1104`, `FR-310` (R1); `FR-1251`, `FR-317` (Backlog) | **R1 + Backlog** |
| 10.2 | **Enterprise Security & Compliance — Backup & Cert** | Encrypted Object-Store Backup, Optional Drive Copy, Restore Drills & Failure Alerts, Region Status, SOC 2 Type I (6m GA) / ISO 27001 (12m GA) Checklist | `FR-300`, `FR-301`, `FR-311`, `FR-313`, `FR-330`, `FR-151` | **R1 Controls; Cert Post-GA** |
| 10.3 | **Enterprise Security & Compliance — Advanced Governance** | Access Recertification, SIEM Streaming, IP Allowlist, Scheduled Key Rotation/Anomaly Alerts, US Privacy Rights | `FR-327`, `FR-328`, `FR-329`, `FR-332`, `FR-315` | **Backlog** |
| 10.4 | **Mobile App (Backend Contracts)** | Backend-First Contracts (Flutter Client GA **14 Jan 2027**), Workspace Discovery, Offline Signed Attendance Window, Notification-to-App Link, Trip Mileage Start/End, 13 Languages + RTL; Full Recruiter Pipeline & Field Tracking | `FR-201`, `FR-1300`, `FR-228`, `FR-190`, `FR-158`, `FR-084` (R1); `FR-225–227` (verify/gate); Pipeline/Field (Post-GA) | **R1 Backend + Post-GA** |
| 10.5 | **Platform Operator & Administration** | Support Access Request/Approval, 2-Operator Emergency Evidence, Per-Tenant Key Status; Lifecycle Events | `FR-009`, `FR-325`, `FR-326` (R1); `FR-317` (Backlog) | **R1 + Backlog** |
| 10.6 | **Release & QA Readiness** | Full R1 Scope Gate (Not P0-Only), WCAG 2.1 AA Validation, Perf (`OD-42` 500ms / `NFR-175` 2.0s) & Availability (99.9%) Evidence | `FR-151`, `FR-198`, `FR-201`, `FR-1300`, `NFR-173..187` | **R1 Quality Gate** |
| 10.7 | **Technical & Tenant Administration** | Audited Background Jobs, Backup Failure Alerts, Tenant Offboarding (Export-Before-Purge, Destructive Confirmation, Restricted Access) | `FR-010`, `FR-313`, `FR-316`, `FR-302`, `FR-006` (R1); `FR-317` (Backlog) | **R1 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Tenant Admin** | `Settings → Outbound Mail (SMTP)` | SMTP & Fallback Config | Configure primary SMTP, encrypt secrets, send test email, view fallback & health |
| **Tenant Admin** | `Settings → Tenant Offboarding` | Export & Purge Workflow | Export tenant archive (`FR-316`), confirm destructive purge (`FR-302`) with step-up |
| **Security / Operator** | `Operator → Compliance & Backups` | Backup Drills & Cert Checklist | View encrypted backup status, restore drill evidence, SOC 2 / ISO 27001 milestones |
| **QA / Release Lead** | `Release → QA & Accessibility Gate` | 18 Go-Live Gates & Perf Evidence | Track actual test evidence (WCAG 2.1 AA, p95 latency, cross-tenant leak tests) |
| **Mobile Employee** | *Flutter Mobile Client (External)* | Offline Attendance & Trip Mileage | Consumes `/api/v1/mobile/...` contracts, 13 languages + RTL, offline window sync |

---

## 3. Fields, Tables, Filters & Actions

- **SMTP Config (`FR-1104`):** `host`, `port`, `tls_mode`, `username`, `secret_encrypted`, `is_primary`, `fallback_enabled`, `last_test_status`.
- **Backup & Restore (`FR-311`, `FR-313`):** `backup_id`, `encrypted_object_uri`, `drive_secondary_copy`, `last_restore_drill_at`, `drill_status`, `alert_sent`.
- **Tenant Purge (`FR-302`, `FR-316`):** `export_job_id`, `export_completed_at`, `purge_confirmed_by` (step-up + typed confirmation), `purge_status`.
- **Mobile Contract (`FR-201`, `FR-228`, `FR-158`):** `device_key_id`, `offline_punch_signed_payload`, `acceptance_window_hours`, `trip_start_km`, `trip_end_km`, `locale` (13 languages + RTL).

---

## 4. Validations & Business Rules

1. **Export-Before-Purge (`FR-302`, `FR-316`):** Tenant purge cannot execute until a verified data export completes and step-up + destructive confirmation are recorded. Deactivation never widens company access (`FR-006`).
2. **Actual Evidence, Not Target-As-Result (`R75`):** QA & Compliance screens must display **actual measured evidence** (test runs, drill timestamps, scan outputs), never hard-coded green targets.
3. **Mobile Backend-First & 14 Jan 2027 GA (`FR-201`, `C8`):** Backend contracts serve the separate Flutter client; offline attendance requires signed payloads within the acceptance window; full recruiter pipeline & continuous field tracking are post-GA.
4. **Certification Timeline (`R70`):** SOC 2 Type I is targeted within 6 months post-GA and ISO 27001 within 12 months post-GA — UI must not claim active certification prior to completion.

---

## 5. End-to-End Workflows

1. **Tenant Export & Purge:** Tenant Admin initiates offboarding → Export job completes & checksum verified (`FR-316`) → 5-min step-up + destructive confirmation → Tenant data purged & KMS key shredded (`FR-302`, `FR-325`).
2. **Mobile Offline Punch Sync:** Mobile signs punch with device key (`BES-98/100/101`) → Reconnects within offline acceptance window → Backend validates signature & locked-period guard → Commits to Phase 3 Attendance.
3. **SMTP Test & Fallback:** Admin configures SMTP → Sends test email (`FR-1104`) → On primary failure, platform fallback delivers & logs alert.

---

## 6. Permissions & RBAC Matrix

| Role | SMTP / Offboarding | Backup / Compliance | Operator Console | QA Gates |
|---|---|---|---|---|
| **Tenant Admin** | Full (step-up for purge) | View region/backup status | Approve support access | None |
| **Platform Operator** | View health | Full backup/restore drills | Request support / 2-Op emergency | View |
| **Security / QA Lead** | Audit | Audit & cert checklist | Audit | Record & sign off 18 gates |

---

## 7. UI States & Accessibility

- **States:** SMTP test-send success/error, export-in-progress before purge unlock, offline sync conflict/expired-window banner, Backlog gates on `FR-317`, `FR-1251`, `FR-327–329`, `FR-332`, `FR-315`.
- **Accessibility:** WCAG 2.1 AA verified across all 13 languages including RTL layout mirroring (`FR-084`).

---

## 8. Database Requirements (PostgreSQL + RLS)

- `tenant_smtp_configs` (`id`, `tenant_id`, `company_id`, `host`, `secret_enc`, `fallback_enabled`)
- `backup_drill_logs` (`id`, `region`, `object_uri`, `restored_at`, `status`, `alerted`)
- `tenant_purge_jobs` (`id`, `tenant_id`, `export_job_id`, `confirmed_by`, `purged_at`)
- `mobile_device_keys` & `trip_logs` (`id`, `tenant_id`, `employee_id`, `key_rotated_at`, `start_coords`, `end_coords`, `mileage`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `GET/POST /api/v1/integrations/smtp`, `POST .../test` | Tenant/company SMTP & test email | `FR-1104` |
| `POST /api/v1/tenants/:id/export`, `POST .../purge` | Export-before-purge offboarding | `FR-302`, `FR-316` |
| `GET /api/v1/compliance/backups`, `POST .../drill` | Backup & restore drill evidence | `FR-311`, `FR-313` |
| `POST /api/v1/mobile/sync-punches`, `POST /api/v1/mobile/trips` | Mobile offline attendance & trip start/end | `FR-201`, `FR-228`, `FR-158` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Wraps Phases 1–9 for enterprise readiness, operator governance, mobile backend delivery, and final 18 Go-Live Gates.
- **Current Prototype vs. Production Gaps:** `MobilePartnerScreen.tsx` & `AuditScreen.tsx` exist; missing live encrypted S3/Drive backup drills, automated tenant purge + KMS shred pipeline, Flutter Mobile FRD v1.2 companion verification, and Playwright WCAG 2.1 AA + RTL CI suite.
- **Acceptance Criteria:**
  - **R1:** Purge blocked until export completes; SMTP test & fallback verified; mobile offline window & 13-language RTL contracts pass; all 18 Go-Live Gates backed by real test evidence (`NFR-150..199`).
  - **Post-GA / Backlog:** SOC 2/ISO 27001 milestones clearly labelled post-GA; `FR-317`, `FR-1251`, `FR-327–329`, `FR-332`, `FR-315` gated to Backlog.
