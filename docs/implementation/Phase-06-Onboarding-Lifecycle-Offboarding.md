# Phase 6 Implementation Plan — Onboarding, Employee Lifecycle & Offboarding

**Document Path:** `docs/implementation/Phase-06-Onboarding-Lifecycle-Offboarding.md`  
**Phase Scope:** 3 Module Groups (5 Comparison Rows `R49`–`R53` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`) + `Phase_06_Implementation_Plan.md`  
**FRD Module Codes:** `F` (36 FRs — Offer, Pre-boarding, Onboarding & Probation), `B` (Lifecycle & IT Access), `O` (30 FRs — Exit & Offboarding)  
**BRD References:** `BR-055`–`BR-070`, `BR-169`–`BR-184`  
**PRD References:** Epics `E-13`, `E-18`, Journeys `J4` (Arjun & Nisha), `J9` (Meera & Rahul)  
**Owner Decisions:** `OD-38` (Onboarding automation split: `FR-047/049/113/116` = **R1.1**, `FR-110/554–565` = **R2**), `BES-28` (Legal-hold purge guard), `CPS-01/CPS-10`  
**Release Boundaries:** **R1** (Offer validity/no inactivity lapse, Signed BGV callbacks & versioned consent, Salary-band benchmarking, Manual IT provisioning handoff, Governed exit access revocation, 5 Exit Gates, LWD holiday adjustment, Permissioned exit interview themes, Settlement/dispute & Ex-employee portal), **R1.1 (`OD-38`)** (`FR-047`, `FR-049`, `FR-113`, `FR-116`), **R2 (`OD-38`)** (`FR-110`, `FR-554`–`FR-565`), **Backlog** (`FR-1001`–`FR-1010` clearance templates, absconding/retirement/RIF, payroll FnF, regional exit forms)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 6.1 | **Onboarding Management — Offer & BGV Security** | Offer Generation & Salary-Band Benchmarking, Offer Validity Timeline (No Inactivity Lapse), Candidate Portal, Signed BGV Callbacks & Versioned Consent Evidence | `FR-550`–`FR-553`, `FR-111`, `FR-045`, `FR-051`, `FR-052` | **R1** |
| 6.2 | **Onboarding Management — Joining & Automation Split (`OD-38`)** | Manual IT/Admin Joining Checklist (R1); Automated IT Provisioning, Day-One Orientation, Resignation Verification & 2nd BGV Vendor (`R1.1`); Compensation-Call Booking (`R2`) | `FR-047`, `FR-049`, `FR-113`, `FR-116` (R1.1); `FR-110` (R2) | **R1.1 / R2 (`OD-38`)** |
| 6.3 | **Onboarding Management — Probation & Extensions** | Offer Revision/Rescind, Joining Date/No-Show, Role Checklist, Buddy, Welcome Kit, Probation Templates, Analytics, Retention & Country Joining Forms | `FR-554`–`FR-565` | **R2** |
| 6.4 | **Employee Lifecycle Management** | Joiner/Mover/Leaver State Sync, Manual IT Provisioning Handoff (R1), Governed Exit Access Revocation Checklist (`FR-131`, `FR-150`) | `FR-131`, `FR-150` (R1); `FR-047` (R1.1) | **R1 + R1.1** |
| 6.5 | **Exit & Offboarding Management** | Resignation & LWD Shared Calendar Adjustment, 5 Exit Gates (Manager, IT/Access, Assets, Finance/No-Dues `FR-134`, HR), Permissioned Exit Interview Themes, FnF Settlement/Dispute (`CPS-01/10`), Ex-Employee Portal; Clearance Templates, Absconding/Retirement/RIF, Regional Exit Forms | `FR-059`, `FR-130`, `FR-134`, `FR-060`, `FR-066`, `FR-094`, `FR-129`, `FR-1000` (R1); `FR-1001`–`FR-1010` (Backlog) | **R1 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Candidate (Nisha)** | `/offer/:token` | Offer & Pre-Boarding Portal | View/accept/negotiate offer (no premature inactivity lapse), give versioned BGV consent |
| **HRBP (Meera)** | `Onboarding → Offers & BGV` | Offer Builder, BGV & Joining Readiness | Benchmark against salary bands, track signed BGV callbacks, convert joiner to Employee |
| **IT / Admin** | `Onboarding → IT Handoffs` / `Offboarding → Access Revocation` | Manual Provisioning & Exit Revocation | Complete manual R1 IT tasks, execute governed exit access revocation checklist |
| **Employee** | `Offboarding → Resignation` | Resignation & Exit Interview | Submit resignation, view LWD adjusted for Phase 2 holidays, complete exit interview |
| **Manager / Finance / HR** | `Offboarding → Exit Cases & FnF` | 5-Gate Exit Clearance & Settlement | Sign off Manager/IT/Asset/No-Dues/HR gates, review FnF settlement & disputes, view ex-employee portal |

---

## 3. Fields, Tables, Filters & Actions

- **Offer & BGV (`FR-550`–`FR-553`, `FR-111`):** `offer_id`, `candidate_id`, `band_min_max`, `link_expires_at`, `bgv_consent_version`, `bgv_callback_signature_valid`, `bgv_status`.
- **Exit Case & 5 Gates (`FR-059`, `FR-130`, `FR-134`, `FR-060`):** `exit_id`, `employee_id`, `requested_lwd`, `adjusted_lwd` (holiday-adjusted), `gate_manager`, `gate_it`, `gate_assets`, `gate_finance_nodues`, `gate_hr`, `exit_interview_themes[]`, `fnf_status`, `legal_hold_flag`.

---

## 4. Validations & Business Rules

1. **No Offer Inactivity Lapse (`FR-111`, `FR-550`):** Candidate offer links remain active until `link_expires_at`; inactive portal sessions must **never** auto-expire an offer prematurely.
2. **Signed BGV Callbacks & Versioned Consent (`FR-551`–`FR-553`):** BGV webhook callbacks require cryptographic signature verification; consent records store exact policy version + timestamp.
3. **OD-38 Automation Boundary:** In R1, IT provisioning (`FR-047`), Day One (`FR-049`), resignation verification (`FR-113`), and 2nd BGV vendor (`FR-116`) are **R1.1**; compensation-call booking (`FR-110`) and `FR-554–565` are **R2**. R1 displays manual IT handoff tasks instead of promising automated provisioning.
4. **LWD Shared Calendar Adjustment (`FR-130`):** Exit Last Working Day (LWD) automatically adjusts for holidays/weekly offs using Phase 2's Shift → Location → Company rule (next/previous working day preview).
5. **5-Gate Exit & Legal Hold (`FR-060`, `FR-066`, `BES-28`):** FnF settlement cannot finalise until all 5 gates (including `FR-134` No-Dues and Phase 7 Asset recovery) are cleared. Legal-hold flag blocks record purge (`BES-28`).
6. **Exit Interview Privacy (`FR-1000`, `FR-129`):** Exit interview theme reports are permission-gated; sensitive termination reasons are redacted for unauthorized viewers.

---

## 5. End-to-End Workflows

1. **Offer → BGV → Joiner:** Offer generated with band benchmark → Candidate accepts (`FR-550`) → Versioned BGV consent & signed callback (`FR-552`) → Manual IT handoff task created → Candidate converts to Employee on joining date.
2. **Resignation → 5-Gate Exit → FnF & Ex-Employee Portal:** Employee submits resignation → LWD adjusted (`FR-130`) → 5 gates cleared (including Phase 7 Asset return) → Access revoked (`FR-131`, `FR-150`) → Maker-Checker FnF settled (`FR-060`) → Ex-employee portal access granted.

---

## 6. Permissions & RBAC Matrix

| Role | Offer & BGV | Joining / IT Tasks | Exit Gates | Exit Interview Themes & FnF |
|---|---|---|---|---|
| **Candidate / Ex-Employee** | View/Accept Offer, Give BGV Consent | View own checklist | Submit resignation | View own FnF & Ex-Employee docs |
| **Manager** | View offer summary | Manager tasks | Sign off Manager gate | No access to redacted themes |
| **IT / Asset Admin** | None | Manual IT provisioning (R1) | Sign off IT/Access & Asset gates | None |
| **HRBP / Finance** | Full Offer & BGV | Full lifecycle sync | Sign off HR & No-Dues gates | Permissioned themes & Maker-Checker FnF |

---

## 7. UI States & Accessibility

- **States:** Offer validity countdown (no auto-lapse), BGV signature-verified badge, manual IT handoff indicator, LWD next/previous working-day preview, 5-gate progress stepper, and **R1.1 (`OD-38`) / R2 (`FR-554..565`) / Backlog (`FR-1001..1010`)** gated indicators.
- **Accessibility:** WCAG 2.1 AA, accessible stepper & modal dialogs.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `offers` (`id`, `tenant_id`, `application_id`, `ctc_json`, `link_expires_at`, `second_approver_id`, `status`)
- `bgv_checks` (`id`, `tenant_id`, `candidate_id`, `consent_version`, `callback_verified`, `status`)
- `exit_cases` (`id`, `tenant_id`, `employee_id`, `requested_lwd`, `adjusted_lwd`, `gates_json`, `legal_hold`, `status`)
- `fnf_settlements` (`id`, `tenant_id`, `exit_id`, `gross_amount`, `recoveries_amount`, `maker_id`, `checker_id`, `dispute_notes`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `GET/POST /api/v1/onboarding/offers`, `POST .../bgv-callback` | Offer lifecycle & signed BGV callback | `FR-550`–`FR-553`, `FR-111` |
| `POST /api/v1/onboarding/convert-employee` | Convert onboarded candidate to Employee | `FR-047`, `FR-131` |
| `GET/POST /api/v1/offboarding/exits`, `POST .../gates/:gate` | Exit case, LWD preview & 5-gate clearance | `FR-059`, `FR-130`, `FR-134` |
| `POST /api/v1/offboarding/exits/:id/fnf` | Maker-Checker FnF settlement & dispute | `FR-060`, `CPS-01/10` |
| `GET /api/v1/offboarding/exit-interview-themes` | Permissioned exit interview theme analytics | `FR-1000` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Consumes Phase 2 holiday calendar (`FR-130`), Phase 5 selected candidates, and Phase 4/7 benefit & asset recovery statuses.
- **Current Prototype vs. Production Gaps:** `OnboardingScreen.tsx`, `LifecycleScreen.tsx`, `OffboardingScreen.tsx`, and `/api/v1/onboarding/...` & `/api/v1/offboarding/...` exist (with `phase6.test.mjs` passing); missing live SpringVerify HMAC callbacks, `FR-052` PDF generator (`SEP-G-12`), real M365/Google/Slack revocation connectors, and `FR-134` No-Dues payroll linkage.
- **Acceptance Criteria:**
  - **R1:** Offer links never lapse due to inactivity before `link_expires_at`; BGV callbacks verify signatures + consent version; LWD adjusts via shared calendar; all 5 exit gates + legal-hold guard enforced before FnF/purge.
  - **R1.1 / R2 / Backlog:** `FR-047/049/113/116` gated to R1.1; `FR-110/554–565` gated to R2; `FR-1001–1010` gated to Backlog.
