# Phase 4 Implementation Plan — Compensation, Benefits, Payroll & Expenses

**Document Path:** `docs/implementation/Phase-04-Compensation-Benefits-Payroll-Expenses.md`  
**Phase Scope:** 4 Module Groups (8 Comparison Rows `R32`–`R39` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `I` (37 FRs), `J` (16 FRs), `K` (14 FRs)  
**BRD References:** `BR-091`–`BR-120`, `BR-156`–`BR-168`  
**PRD References:** Epic `E-16`, Journeys `J7` (Anita & Kavita, Payroll Admin), `J12` (Kavita & Arjun)  
**Owner Decisions:** `X-228` (AU/NZ native payroll moved to **R1**), `OD-31` (AES-256 password-protected PDF payslip), `OD-36` (Pay groups after R1)  
**Release Boundaries:** **R1** (Increments & out-of-band override, Benefits enrollment + dependants + exit, India primary + AU/NZ native payroll gated by `FR-192` + Middle East + US preview/partner filing, Regular & off-cycle payroll, Loans & 6-digit PIN + protected PDF, Expenses/Travel), **R2** (Native UK/IE payroll), **Backlog** (`FR-710`–`FR-719`, `FR-720`–`FR-728`, `FR-752`–`FR-759`, `FR-800`–`FR-806`, Pay groups post-R1)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 4.1 | **Compensation & Benefits — Salary Revision** | Merit Review & Salary Bands, Out-of-Band Warn/Block & Authorised Override (SoD); Band Versions, Pay Equity, What-If, Variable Pay/Equity, Total Rewards | `FR-700`, `FR-701` (R1); `FR-710`–`FR-719` (Backlog) | **R1 + Backlog** |
| 4.2 | **Compensation & Benefits — Benefit Enrollment** | Benefit Plans, Dependant Coverage, Change/Cancel/Expiry/Exit & Day-One Notice; Open Enrollment Campaigns, Tiers, Flexible Allowance, Carrier Files | `FR-702`, `FR-703`, `FR-704` (R1); `FR-720`–`FR-728` (Backlog) | **R1 + Backlog** |
| 4.3 | **Country Payroll & Statutory Packs** | India Primary Statutory (TDS/Form 16/24Q/PF/ESI), AU & NZ Native Payroll (`X-228` gated by `FR-192`), Middle East, US Preview + Partner Filing, DE/NL/FR Partner Route; UK/IE Native | `FR-088`, `FR-192`, `FR-195` (R1, `X-228`); UK/IE Native (R2) | **R1 (`X-228` gated) + R2** |
| 4.4 | **Payroll & Statutory Compliance — Runs & Pay Groups** | Regular & Off-Cycle Batch Runs, Separate Bank Files, Maker-Checker Review; Independent Pay-Group Calendars/Locks | `FR-182`, `FR-755` (R1); Pay groups after R1 (`OD-36`) | **R1 + Post-R1 (`OD-36`)** |
| 4.5 | **Payroll & Statutory Compliance — Loans & Protection** | Loan Amortisation, Repayment & Write-Off Controls, 6-Digit Salary PIN, AES-256 Password-Protected PDF Payslip | `FR-750`, `FR-751`, `FR-195`, `OD-31` | **R1** |
| 4.6 | **Payroll & Statutory Compliance — Extensions** | Flex Benefit Declarations, Expat Split, W-4/State, Garnishments, Min-Wage Check, Salary Hold/Release | `FR-752`–`FR-754`, `FR-756`–`FR-759` | **Backlog** |
| 4.7 | **Expenses & Travel Management** | Multi-Line Claims, Policies, Travel Desk & Reimbursement; Recovery Limits, Card Matching, Per Diem/FX, Spend Budget, Bulk Decisions | `FR-168`, `FR-170`, `DEF-K-13` (R1); `FR-800`–`FR-806` (Backlog) | **R1 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee (Anita)** | `Payroll → My Payslips & Loans` | Payslips, PIN & Loan Schedule | Enter 6-digit PIN, download password-protected PDF payslip, view loan amortisation |
| **Employee (Anita)** | `Benefits → My Benefits` | Benefit Enrollment & Dependants | Enroll/change/cancel benefits, manage dependants, view day-one/exit coverage |
| **Employee (Anita)** | `Expenses → My Claims & Travel` | Expense Claims & Travel Desk | Submit multi-line claims with OCR receipt highlight, track reimbursement |
| **Manager (Arjun)** | `Compensation → Increment Review` | Team Merit & Override Requests | Propose increments; see out-of-band warnings, submit override justification |
| **Payroll Admin (Kavita)** | `Payroll → Runs & Statutory` | Regular / Off-Cycle Run & Country Packs | Consume Phase 3 LOP/OT lock, run regular/off-cycle payroll, generate bank files & statutory packs |
| **Checker / Finance** | `Payroll → Checker & ERP Export` | Maker-Checker Sign-Off & Accounting | Approve payroll batch (4-eyes), export Tally/Zoho/QBO/Xero XML, block Finance salary drawer (`FR-128`) |

---

## 3. Fields, Tables, Filters & Actions

- **Increment Review (`FR-700`, `FR-701`):** `employee_id`, `current_ctc`, `proposed_ctc`, `band_min`, `band_max`, `out_of_band_flag`, `override_reason`, `override_approver_id` (must differ from proposer).
- **Payroll Run (`FR-182`, `FR-755`, `FR-195`):** `run_type` (`regular` | `off_cycle`), `country_code` (`IN` | `AU` | `NZ` | `AE` | `US`), `market_readiness_status` (`Ready` | `Not Ready`), `attendance_lock_id`, `bank_file_ref`, `checker_id`.
- **Protected Payslip (`FR-751`, `FR-195`, `OD-31`):** `pdf_password_components_present` (Boolean — missing components block download), `pin_verified_at`.
- **Expense Claim (`FR-168`, `FR-170`, `DEF-K-13`):** `line_items[]`, `ocr_confidence`, `low_confidence_fields[]`, `policy_breach_flag`, `dept_head_approved_at`.

---

## 4. Validations & Business Rules

1. **Separation of Duties on Overrides (`FR-700`, `FR-701`):** Out-of-band increments warn or block; overrides require an authorised approver distinct from the proposer.
2. **AU/NZ R1 Gating (`X-228`, `FR-192`):** AU/NZ native payroll is R1 scope but shows **"Not Ready"** and blocks production filing until the 5-part `FR-192` market readiness & 50-payslip legal sign-off is complete.
3. **Password-Protected Payslip (`OD-31`, `FR-751`):** Payslip PDFs are AES-256 encrypted by default; if any required password component (e.g., DOB/PAN/ID) is missing on the employee record, download/email is **blocked** with a clear remediation prompt.
4. **Off-Cycle Isolation (`FR-182`, `FR-755`):** Off-cycle runs generate separate bank files and require independent checker sign-off.
5. **Expense OCR & Dept Head Breach (`FR-168`, `DEF-K-13`):** Low-confidence OCR fields are highlighted for human verification; policy-breach claims route through the Dept Head step.
6. **Finance Drawer Guard (`FR-128`):** Finance reviewers see batch totals and GL summaries without unauthorized individual salary-drawer access.

---

## 5. End-to-End Workflows

1. **Monthly Payroll Run:** Phase 3 Attendance Lock (`FR-609`) → Payroll Admin initiates Regular/Off-Cycle run → Country statutory engine calculates gross-to-net → Checker reviews & approves (4-eyes) → Separate bank file + AES-256 PDF payslips + ERP XML (`FR-170`) generated.
2. **Loan Amortisation:** Employee/HR creates loan → Repayment schedule generated → Monthly deduction flows to payroll → Early payoff or HR write-off audited (`FR-750`).
3. **Benefit Lifecycle:** Day-one notice → Employee enrolls with dependants → Mid-year change/cancel → Phase 6 Exit triggers benefit termination (`FR-702..704`).

---

## 6. Permissions & RBAC Matrix

| Role | Increments / Benefits | Payroll Run & Statutory | Loans / Payslips | Expenses & Travel |
|---|---|---|---|---|
| **Employee** | Own benefits/dependants | View own payslip (6-digit PIN) | View own loan | Submit/view own claims |
| **Manager / Dept Head** | Propose merit (no Finance override) | None | None | Approve team / policy breach |
| **Payroll Admin (Maker)** | Read benefit deductions | Create/calculate runs & bank files | Manage loans/write-off | Reimburse approved claims |
| **Finance / Checker** | Audit | Checker sign-off & ERP export (no salary drawer `FR-128`) | Audit | Audit & GL export |

---

## 7. UI States & Accessibility

- **States:** `Not Ready` country-pack badge (AU/NZ prior to `FR-192` sign-off), blocked-download modal when payslip password components are missing, OCR low-confidence amber highlight, Backlog feature-gate badges on `FR-710..728`, `FR-752..759`, `FR-800..806`, and `OD-36` pay groups.
- **Accessibility:** WCAG 2.1 AA, tabular-nums for all currency/tax columns, keyboard-navigable multi-line expense grid.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `salary_revisions` (`id`, `tenant_id`, `employee_id`, `proposed_ctc`, `out_of_band`, `override_by`, `status`)
- `benefit_enrollments` (`id`, `tenant_id`, `employee_id`, `plan_id`, `dependants_json`, `status`, `ended_at`)
- `payroll_runs` (`id`, `tenant_id`, `company_id`, `country_code`, `run_type`, `attendance_lock_id`, `maker_id`, `checker_id`, `status`)
- `payslips` (`id`, `tenant_id`, `run_id`, `employee_id`, `net_pay`, `encrypted_pdf_uri`, `password_ready`)
- `employee_loans` (`id`, `tenant_id`, `employee_id`, `principal`, `schedule_json`, `write_off_by`)
- `expense_claims` (`id`, `tenant_id`, `employee_id`, `lines_json`, `ocr_flags`, `breach_approved_by`, `status`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `POST /api/v1/comp/revisions`, `POST .../override` | Salary revision & SoD out-of-band override | `FR-700`, `FR-701` |
| `GET/POST /api/v1/benefits/enrollments` | Benefit & dependant enrollment lifecycle | `FR-702`–`FR-704` |
| `POST /api/v1/payroll/runs`, `POST .../checker-approve` | Regular/off-cycle run & 4-eyes approval | `FR-182`, `FR-195`, `FR-755` |
| `GET /api/v1/payroll/payslips/:id/download` | PIN-verified AES-256 PDF download (blocks if missing components) | `FR-751`, `OD-31` |
| `GET/POST /api/v1/payroll/loans`, `POST .../write-off` | Loan amortisation & write-off | `FR-750` |
| `GET/POST /api/v1/expenses/claims`, `POST .../export-erp` | Multi-line claims, OCR check & ERP XML export | `FR-168`, `FR-170` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Consumes Phase 2 Salary PIN/Bank (`FR-751`) and Phase 3 Monthly Attendance Lock (`FR-609`). Feeds Phase 6 Exit FnF settlement (`FR-060`).
- **Current Prototype vs. Production Gaps:** `CompPayrollExpensesScreen.tsx` + `/api/v1/payroll/...` & `/api/v1/expenses/...` exist as prototype; missing live India TDS/Form 16/24Q/PF/ESI & AU/NZ statutory engines (`FR-192`), AES-256 PDF generator (`OD-31`), and Tally/Zoho/QBO/Xero XML adapters (`FR-170`).
- **Acceptance Criteria:**
  - **R1:** Missing password components block payslip download; off-cycle runs emit separate bank files; AU/NZ stays gated until `FR-192` 50-payslip sign-off; out-of-band overrides enforce proposer ≠ approver.
  - **R2 / Backlog:** UK/IE native payroll (`R2`), `OD-36` pay groups, and `FR-710..728 / 752..759 / 800..806` remain gated.
