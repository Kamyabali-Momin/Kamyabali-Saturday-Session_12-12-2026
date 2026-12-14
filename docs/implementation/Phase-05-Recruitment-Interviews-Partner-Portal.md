# Phase 5 Implementation Plan — Recruitment, AI Screening, Interviews & Partner Portal

**Document Path:** `docs/implementation/Phase-05-Recruitment-Interviews-Partner-Portal.md`  
**Phase Scope:** 7 Module Groups (9 Comparison Rows `R40`–`R48` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `C` (31 FRs), `D` (28 FRs), `E` (31 FRs), `X` (25 FRs)  
**BRD References:** `BR-020`–`BR-045`, `BR-129`–`BR-135`, `BR-185`–`BR-195`  
**PRD References:** Epics `E-12`, `E-13`, `E-19`, Journeys `J3` (Fatima, CHRO), `J4` (Arjun & Nisha), `J10` (Arjun & Sana, Partner Manager), `J11` (Dev, Recruiter)  
**Release Boundaries:** **R1** (Requisition lifecycle/audit/headcount check, AI JD/round suggestion telemetry, Malware scan & OCR, AI Live Interview 0-charge on failed/abandoned, Interviewer handover/manual meeting link, Signed-in external final approval, Bias audit & no AI auto-hire), **R1.1 / PP-1** (`FR-451`, `FR-454`, `FR-500`–`FR-502`, `FR-507`, `FR-205`–`FR-208`, `FR-213` Partner Portal PP-1), **R2 / PP-2** (`FR-450`, `FR-452`, `FR-453`, `FR-455`, `FR-457`, `FR-458`, `FR-503`–`FR-506`, `FR-508`, `FR-1450`–`FR-1454`), **Backlog** (`FR-405`, `FR-408`–`FR-410`, `FR-415`, `FR-419`), **Future** (`FR-1453` cross-tenant library)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 5.1 | **Hiring Requisition Management** | Draft/Cancel/Revoke, In-Flight Revision & Resubmit Snapshots, Approval Timeline (First-Decision-Wins), Headcount/Position Check, AI JD & Round Suggestions + Duplicate Warning; Hold/Reopen/Partial-Fill/Templates/Budget FX/Fast-Track | `FR-400`–`FR-404`, `FR-411`, `FR-421`, `FR-014`, `FR-016` (R1); `FR-405`, `FR-408`–`FR-410`, `FR-415`, `FR-419` (Backlog) | **R1 + Backlog** |
| 5.2 | **Candidate & Application Management** | Resume Malware Scan & OCR Screening; Knockout Questions & Candidate Status/Withdrawal; Career Site Builder, Talent Pool, Merge & Retention Extensions | `FR-026`, `FR-028` (R1); `FR-451`, `FR-454` (R1.1); `FR-450`, `FR-452`, `FR-453`, `FR-455`, `FR-457`, `FR-458` (R2/Backlog) | **R1 + R1.1 + R2** |
| 5.3 | **AI Live Interview** | Candidate Consent, Retry/Fallback, Single-Bill Completed Session / Zero-Charge Failed Session, Auditable Transcript (No AI Final Decision) | `FR-038`, `FR-039`, `FR-011`, `FR-012` | **R1** |
| 5.4 | **Interview & Selection Management** | Interviewer Handover & Manual Meeting Link/ICS, Signed-In Final Approval (No Token Decision); Reschedule/Decline, Reminders, Blind Feedback, Rejection Reason; Interview Kits, Debrief, Experience Survey | `FR-509`, `FR-510`, `FR-041`, `FR-190` (R1); `FR-500`–`FR-502`, `FR-507` (R1.1); `FR-503`–`FR-506`, `FR-508` (R2) | **R1 + R1.1 + R2** |
| 5.5 | **Recruitment Channels & Partners** | Referral, Job Board & Vendor Quick-Link, Consent/Source Attribution; R2 Relationship/Sourcing Extensions | `FR-020`, `FR-021`, `FR-097` (R1); `FR-456` (R2) | **R1 + R2** |
| 5.6 | **Recruitment Partner Portal (`PP-1`)** | Separate Partner Sign-In, Free Partner Users (No Employee Seats), Tier Caps, Tenant Approval, 180-Day Dup Check & Fee/Warranty; Same-Client Resubmission (`PP-2`); Cross-Tenant Library | `FR-205`–`FR-208`, `FR-213` (PP-1 / R1.1); `FR-1450`–`FR-1452`, `FR-1454` (PP-2 / R2); `FR-1453` (Future) | **PP-1 (R1.1) + PP-2 (R2) + Future** |
| 5.7 | **Recruitment Settings & Governance** | Bias Drift Audit, Voice CTC Suppression, AI Suggestion Telemetry, No Automated Hiring Decisions | `FR-012`, `FR-029`, `FR-030`, `FR-096`, `FR-404`, `FR-452` | **R1** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Hiring Manager (Arjun)** | `Recruitment → Requisitions` | Requisition Builder & Approval Timeline | Create/revise/cancel req, view non-blocking duplicate warning & headcount check, edit AI JD draft |
| **Recruiter (Dev)** | `Recruitment → Pipeline & Screening` | Candidate Pipeline, OCR & AI Interview | Review malware-scanned resumes, trigger AI live interview, check session billing outcome |
| **Interviewer** | `Recruitment → My Interviews` | Interview Handover & Feedback | View manual meeting link/ICS, submit feedback (blind feedback gated R1.1) |
| **Approver / CHRO (Fatima)** | `Recruitment → Final Approvals` | Signed-In Selection Decision | Review candidate packet & approve/reject (refuses token-only email clicks) |
| **Partner Manager (Sana)** *(PP-1)* | *Separate Partner Portal Frontend* | Partner Workspace & Submissions | Partner sign-in, workspace switcher, submit candidates under tier caps |

---

## 3. Fields, Tables, Filters & Actions

- **Requisition (`FR-400`–`FR-404`, `FR-411`):** `req_code`, `department_id`, `headcount_target`, `budget_min_max`, `ai_jd_draft`, `ai_round_suggestions[]`, `version_no`, `status` (`draft` | `pending` | `approved` | `cancelled` | `revoked`).
- **AI Live Interview (`FR-038`, `FR-039`, `FR-011`):** `session_id`, `consent_accepted_at`, `outcome` (`completed` | `failed` | `abandoned`), `billable_minutes` (`0` if failed/abandoned), `billing_idempotency_key`.
- **Interview (`FR-509`, `FR-510`, `FR-041`):** `round_no`, `interviewer_ids[]`, `meeting_url`, `ics_attachment`, `handover_notes`, `final_decision_by` (requires signed-in session).

---

## 4. Validations & Business Rules

1. **Append-Only Approval Audit & Snapshots (`FR-401`, `FR-402`):** In-flight requisition revisions create immutable snapshots; approval history is append-only. First decision wins in configured approval tiers (`FR-403`).
2. **AI Live Interview Zero-Charge Rule (`FR-011`, `FR-038`):** Failed or abandoned AI live interviews record **0 billable minutes**; completed sessions are billed **once** via idempotency key.
3. **No AI Final Hiring Decision (`FR-012`, `BR-129`, `BR-130`):** AI may suggest JDs, rounds, and interview summaries, but never auto-hires or auto-rejects without explicit server-recorded human confirmation.
4. **Fail-Closed Malware Scan & Voice CTC Suppression (`FR-026`, `FR-030`):** Uploaded resumes must pass malware scanning before parsing; voice screening suppresses unauthorized CTC probing.
5. **Signed-In Final Approval (`FR-041`, `FR-190`):** Clicking an email approval link opens the signed-in review page; any token-only decision attempt is rejected and audited.
6. **PP-1 Separation (`FR-205`–`FR-208`):** Recruitment Partner Portal (`PP-1`, R1.1) is a separate frontend product with free partner seats (no employee seats) and tenant-approved workspace access.

---

## 5. End-to-End Workflows

1. **Requisition → Screening → Selection:** Manager creates req (headcount + duplicate check) → Approvers sign off → Recruiter screens scanned resumes → Candidate completes consented AI live interview (billed once if completed) → Human interviews (`FR-509/510`) → Signed-in final approval (`FR-041`) → Handoff to Phase 6 Offer & Pre-boarding.
2. **In-Flight Requisition Revision:** Manager edits pending req → Snapshot saved (`FR-401`) → Approval chain resets or continues per tier rule → History preserved.

---

## 6. Permissions & RBAC Matrix

| Role | Requisitions | Screening & AI Interview | Interviews & Feedback | Final Selection | Partner Portal (PP-1) |
|---|---|---|---|---|---|
| **Hiring Manager** | Create/Revise own | View shortlisted | Conduct & submit feedback | Recommend | Review partner submissions |
| **Recruiter** | Finalise/Publish | Full pipeline & AI trigger | Schedule & handover | Prepare offer packet | Approve agency access |
| **CHRO / Approver** | Approve/Reject | Audit bias telemetry | View all | Signed-in Final Decision | Approve tier caps |
| **Partner (Sana)** | View shared reqs only | Submit candidates (PP-1) | View status only | None | Manage own agency team |

---

## 7. UI States & Accessibility

- **States:** Non-blocking duplicate req warning, `0 billable mins` badge on failed/abandoned AI sessions, stale-request login prompt for email links, explicit **R1.1 (`PP-1`, `FR-451/454`, `FR-500..502/507`)**, **R2 (`PP-2`, Career Site, Talent Pool)**, and **Backlog** feature gates.
- **Accessibility:** WCAG 2.1 AA, accessible drag-free pipeline stage selector alongside Kanban, keyboard-navigable approval timeline.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `requisitions` & `requisition_snapshots` (`id`, `tenant_id`, `version`, `headcount`, `status`, `snapshot_json`)
- `candidates` & `applications` (`id`, `tenant_id`, `req_id`, `malware_scan_status`, `ocr_score`, `source_type`, `stage`)
- `ai_live_interviews` (`id`, `tenant_id`, `application_id`, `consent_at`, `outcome`, `billable_minutes`, `idempotency_key`)
- `interviews` (`id`, `tenant_id`, `application_id`, `meeting_url`, `handover_notes`, `feedback_json`, `final_decision_by`)
- `partner_agencies` & `partner_submissions` (`id`, `tenant_id`, `partner_id`, `tier_cap`, `dup_check_until`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `GET/POST /api/v1/hiring/requisitions`, `POST .../revise`, `POST .../cancel` | Req lifecycle, snapshots & audit | `FR-400`–`FR-404`, `FR-411`, `FR-421` |
| `POST /api/v1/hiring/candidates/upload` | Malware-scanned resume upload & OCR | `FR-026`, `FR-028` |
| `POST /api/v1/hiring/ai-interviews`, `POST .../complete` | Consented AI interview & idempotent billing | `FR-038`, `FR-039`, `FR-011` |
| `POST /api/v1/hiring/interviews`, `POST .../final-decision` | Manual link/ICS, handover & signed-in decision | `FR-509`, `FR-510`, `FR-041` |
| `POST /api/v1/partner/submissions` *(PP-1 R1.1)* | Separate partner submission & 180d dup check | `FR-205`–`FR-208`, `FR-213` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Uses Phase 1 AI governance (`FR-011/012`), RBAC, and approval engine (`FR-183/190`). Feeds selected candidates into Phase 6 Offer & Onboarding.
- **Current Prototype vs. Production Gaps:** `HiringScreen.tsx` + `/api/v1/hiring/requisitions` exist as prototype; missing fail-closed malware scanner (`FR-026`), bias drift telemetry (`FR-029`), Teams/Meet/Zoom OAuth, and separate `PP-1` Partner Portal frontend.
- **Acceptance Criteria:**
  - **R1:** Failed/abandoned AI interviews bill `0` minutes; token-only final approval links are refused and audited; requisition revisions preserve append-only snapshots; AI never auto-hires.
  - **R1.1 / R2 / Backlog:** `PP-1`, knockout questions (`FR-451`), candidate withdrawal (`FR-454`), interview reschedule/blind feedback (`FR-500..502/507`) gated to R1.1; career site/talent pool/kits gated to R2.
