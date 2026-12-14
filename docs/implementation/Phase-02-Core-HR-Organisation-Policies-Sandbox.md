# Phase 2 Implementation Plan — Core HR, Employee Management, Organisation, Policies & Sandbox

**Document Path:** `docs/implementation/Phase-02-Core-HR-Organisation-Policies-Sandbox.md`  
**Phase Scope:** 5 Module Groups (10 Comparison Rows `R17`–`R26` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `B` (20 FRs), `I` (`FR-751`), `J` (`FR-195`), `L–M` (`FR-185`, `FR-652`), `G` (`FR-152`, `FR-154`), `O` (`FR-130`), `A1/A2` (`FR-085`, `FR-086`, `FR-316`, `FR-326`)  
**BRD References:** `BR-046`–`BR-070`, `BR-136`–`BR-145`  
**PRD References:** Epic `E-11` (`PR-055`–`PR-057`), Journey `J2` (Meera, HR Business Partner), Personas: HRBP, Tenant Admin, Manager, Employee  
**Release Boundaries:** **R1** (Core HR, Rehire identity, Disciplinary/Suspension, Effective Calendar Precedence, Salary PIN, Policies), **R1.1** (`FR-185/652` wider rules), **R2** (`FR-175`, `FR-350`–`FR-362` bulk import, org versions, field history, erasure, automated mobility side-effects `OD-39`), **Planned/Not Needed in R1** (`FR-085` Sandbox masking)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 2.1 | **Employee Compensation & Security** | 6-Digit Salary PIN (Setup/Reveal/Reset), Bank Change Step-Up Verification, Protected Payslip Link | `FR-751`, `FR-326`, `FR-195` | **R1** |
| 2.2 | **Employee Engagement & Rewards (Profile Link)** | Shared Rewards Wallet Link, Milestone Award Deduplication & Exact-Delta Adjustment | `FR-185`, `FR-652` | **R1 (profile link); Wider rules R1.1** |
| 2.3 | **Employee Management** | Rehire Identity Match & Impact Preview, HR Ad-Hoc/Bulk Email Preview, Disciplinary Warning/Suspension/Dismissal; Directory/Org Chart & CSV/XLSX Import, Field History, Privacy Export/Erasure, Worker Types | `FR-188`, `FR-062`, `FR-065`, `FR-326`, `FR-359`, `FR-360` (R1); `FR-175`, `FR-086`, `FR-350`–`FR-352`, `FR-356`, `FR-357`, `FR-361` (R2); `OD-39` | **R1 + R2** |
| 2.4 | **Organisation & Core HR** | Office Locations & Holiday Calendars (Effective Schedule Precedence), Business Units/Cost Centres; Legal Entity Tax IDs, Grade Versions, Dotted-Line Manager, Bulk Reorg | `FR-154`, `FR-152`, `FR-130`, `FR-188` (R1); `FR-353`, `FR-355`, `FR-358`, `FR-362` (R2) | **R1 + R2** |
| 2.5 | **Policies & Acknowledgements** | Versioned Policy Publishing, Mandatory E-Sign Acknowledgement & Gating | `FR-133`, `FR-136` | **R1 Baseline** |
| 2.6 | **Tenant Setup & Sandbox** | Tenant Data Export/Import Job; Sandbox Copy & Data Masking | `FR-086`, `FR-316` (R1); `FR-085` (Planned / Not needed in R1) | **R1 Export; Sandbox Planned** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee** | `My Profile → Compensation & Bank` | Salary PIN & Bank Details | Set/reset 6-digit salary PIN, reveal own salary, update bank with 5-min step-up |
| **Employee** | `My Profile → Policies` | Policy Acknowledgements | Read versioned policies, complete mandatory e-sign acknowledgement |
| **Employee** | `My Profile → Rewards` | Rewards Wallet Link | Deep link to Phase 7 shared wallet/history (no duplicate ledger) |
| **HRBP (Meera)** | `Employees → Profiles & Mobility` | Employee Master, Rehire & Transfers | Identity match on rehire, transfer calendar preview, preserve prior contract/exit history |
| **HRBP (Meera)** | `Employees → Disciplinary & Comms` | Disciplinary Actions & HR Mail | Issue warning/suspension/dismissal, send previewed HR bulk mail with audit |
| **HRBP / Admin** | `Organisation → Locations & Calendars` | Location & Holiday Calendar Master | Configure company/location/shift calendars with effective precedence preview |
| **HRBP / Admin** | `Organisation → Policies` | Policy Version Manager | Publish versioned policies, track pending acknowledgements |
| **HRBP / Admin (R2)** | `Employees → Bulk Import` *(R2)* | Zero-Error Dry-Run Import Wizard | Malware scan, row-error report, atomic commit (`FR-350..352` gated R2) |

---

## 3. Fields, Tables, Filters & Actions

- **Salary PIN & Bank (`FR-751`, `FR-326`):** `pin_hash` (6-digit), `bank_account_masked`, `ifsc_or_routing`, `verified_at`. Actions: Set PIN, Reveal Salary, Edit Bank (triggers 5-min step-up).
- **Rehire & Mobility (`FR-188`, `FR-062`, `FR-065`):** `national_id_hash`, `prior_employee_id`, `rehire_eligibility`, `exceptional_rehire_reason`, `effective_date`, `new_location_id`, `new_shift_id`. Actions: Match Identity, Preview Calendar/LWD Impact, Confirm Rehire/Transfer.
- **Disciplinary (`FR-359`, `FR-360`):** `case_type` (`warning` | `suspension` | `dismissal`), `effective_from`, `effective_to`, `reason`, `attachments[]`. Actions: Issue Action, Lift Suspension.
- **Holiday & Weekly Off Precedence (`FR-154`, `FR-152`, `FR-130`):** `source_rule` (`shift` > `location` > `company`), `holiday_date`, `is_optional`. Preview shows winning rule without merging.

---

## 4. Validations & Business Rules

1. **Single Schedule Precedence Rule (`FR-154`, `FR-152`):** Weekly offs resolve strictly as **Effective Shift → Location → Company** (never combined/unioned). Effective transfers immediately switch the employee's holiday calendar (`FR-130`).
2. **Suspension Blocks Sign-In (`FR-360`):** During an active `suspension` period (`effective_from <= now <= effective_to`), user authentication and active sessions are blocked/terminated immediately.
3. **6-Digit Salary PIN (`FR-751`):** Viewing own salary requires the dedicated 6-digit PIN; unmasked sensitive fields or bank edits require a fresh 5-min step-up (`FR-326`).
4. **Rehire Identity & `OD-39` Boundary (`FR-188`, `OD-39`):** R1 enforces strong identity match, exceptional rehire authorisation, and preservation of prior contract/exit history; automatic arrears and mid-month pro-rating side-effects are deferred to **R2**.
5. **Single Rewards Wallet (`FR-185`, `FR-652`):** Phase 2 only links to the Phase 7 shared wallet/ledger — never creates a second points system.
6. **R2 Bulk Import Guard (`FR-350`–`FR-352`):** When enabled in R2, CSV/XLSX import enforces fail-closed malware scan (`FR-026`), zero-error dry run, and all-or-nothing atomic commit.

---

## 5. End-to-End Workflows

1. **Disciplinary Suspension:** HRBP creates suspension case (`effective_from`..`effective_to`) → Step-up verified → Employee active sessions killed immediately → Sign-in returns `403 Suspended` until `effective_to` passes or HR lifts suspension.
2. **Employee Transfer & Calendar Switch:** HRBP initiates transfer (`new_location_id`, `effective_date`) → Preview shows updated holiday calendar & LWD impact → On `effective_date`, Phase 3 Attendance/Leave & Phase 6 Exit LWD read the new location/shift calendar.
3. **Mandatory Policy Acknowledgement:** HRBP publishes Policy v2 → Employees see blocking/banner prompt → Employee reads & e-signs (`FR-136`) → Timestamped record stored (`FR-133`).

---

## 6. Permissions & RBAC Matrix

| Role | Employee Profile / Mobility | Salary PIN / Bank | Disciplinary / HR Mail | Locations / Policies | R2 Import / Erasure |
|---|---|---|---|---|---|
| **Employee** | Read own | Own PIN / Edit own bank (step-up) | View own notices | Read / Acknowledge | Request export/erasure (R2) |
| **Manager** | Read direct reports (masked) | No bank/PIN | Recommend only | Read | None |
| **HRBP** | Full create/transfer/rehire | Masked; view with step-up | Full issue/send | Full | Execute (R2) |
| **Tenant Admin** | Full | Masked | Audit | Full | Export (`FR-316`) |

---

## 7. UI States & Accessibility

- **States:** Masked salary (`••••••`) with `Reveal with PIN` button; Rehire match warning banner; R2 gated badges on Bulk Import (`FR-350..352`), Org Versioning (`FR-353..358`), Field History (`FR-356`), and Privacy Erasure (`FR-357`).
- **Accessibility:** WCAG 2.1 AA, keyboard-accessible PIN keypad/input, clear error summaries on form validation.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `employees` (`id`, `tenant_id`, `company_id`, `location_id`, `shift_id`, `status`, `salary_pin_hash`, `prior_employee_id`)
- `employee_transfers` (`id`, `tenant_id`, `employee_id`, `from_location_id`, `to_location_id`, `effective_date`)
- `disciplinary_cases` (`id`, `tenant_id`, `employee_id`, `case_type`, `effective_from`, `effective_to`, `issued_by`)
- `holiday_calendars` & `weekly_offs` (`id`, `tenant_id`, `scope_type`, `scope_id`, `dates`)
- `policies` & `policy_acknowledgements` (`id`, `tenant_id`, `version`, `employee_id`, `acknowledged_at`, `esign_ref`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `POST /api/v1/employees/salary-pin`, `POST .../reveal` | Set/verify 6-digit salary PIN | `FR-751` |
| `POST /api/v1/employees/rehire-check`, `POST .../transfers` | Identity match & transfer calendar preview | `FR-188`, `FR-062`, `FR-065` |
| `POST /api/v1/employees/:id/disciplinary` | Issue warning/suspension/dismissal + session kill | `FR-360` |
| `POST /api/v1/employees/bulk-mail` | Preview & send audited HR email | `FR-359` |
| `GET/POST /api/v1/org/calendars/effective` | Resolve Shift → Location → Company schedule | `FR-154`, `FR-152`, `FR-130` |
| `GET/POST /api/v1/policies/:id/acknowledge` | Versioned policy acknowledgement | `FR-133`, `FR-136` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Depends on Phase 1 tenancy, step-up (`FR-326`), and company scope (`FR-006`). Consumed by Phase 3 (Attendance/Leave calendars), Phase 4 (Salary PIN/Bank), and Phase 6 (Lifecycle/Exit LWD).
- **Current Prototype vs. Production Gaps:** `LifecycleScreen.tsx` covers basic lifecycle transitions; missing 6-digit salary PIN backend, session kill on suspension, Shift→Location→Company precedence engine, and R2 bulk import/erasure pipelines.
- **Acceptance Criteria:**
  - **R1:** Shift→Location→Company precedence resolves deterministically without merging; suspension immediately blocks sign-in; 6-digit PIN + step-up protect salary/bank; rehire preserves prior exit/contract history.
  - **R2:** `FR-175`, `FR-350`–`FR-362`, and `OD-39` payroll side-effects remain feature-gated; `FR-085` sandbox masking marked Planned.
