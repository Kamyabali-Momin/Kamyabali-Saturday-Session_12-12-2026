# Phase 3 Implementation Plan — Workforce Time, Attendance, Leave & Scheduling

**Document Path:** `docs/implementation/Phase-03-Time-Attendance-Leave-Scheduling.md`  
**Phase Scope:** 3 Module Groups (5 Comparison Rows `R27`–`R31` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `G` (24 FRs), `T` (`FR-225`)  
**BRD References:** `BR-071`–`BR-090`, `BR-146`–`BR-155`  
**PRD References:** Epics `E-14`, `E-15`, Journeys `J5`, `J6` (Anita, Store/Plant Associate), `J13`, `J14` (Arjun & Meera)  
**Release Boundaries:** **R1** (Device polling, Punch adjudication, Bulk log import, Monthly lock, OT settlement, WFH/On-duty regularisation, 90d GPS retention, Server-side face verdict + alternate path, Discretionary leave, Multi-level cancel, Year-end carry-forward/lapse, Peer shift swap, Rotating work-type), **R1.1** (`FR-614`, `FR-615`, `FR-616` country defaults), **R2** (Negative leave balances), **Backlog** (On-behalf leave), **Post-R1** (Always-on field tracking)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 3.1 | **Attendance Management — Devices & Locks** | Multi-Vendor Device Polling & Sync Health, Punch Adjudication Queue, Bulk Clock-Log Import, Monthly Lock & Unpaid Absence Payroll Handoff | `FR-600`, `FR-607`, `FR-608`, `FR-609` | **R1** |
| 3.2 | **Attendance Management — Overtime & Regularisation** | Overtime Hour Account & Settlement (Pay vs Time-Off), WFH & On-Duty Regularisation, Country Statutory OT Defaults | `FR-601`, `FR-604` (R1); `FR-616` (R1.1) | **R1 + R1.1** |
| 3.3 | **Attendance Management — GPS & Biometric Privacy** | Punch GPS (90-Day Default Retention, No Off-Duty Tracking), Consent & Server-Side Face Verdict, Alternate Non-Biometric Path, Field Tracking | `FR-158`, `FR-189` (R1); `FR-225` (R1 / Field tracking post-R1) | **R1 (No always-on tracking)** |
| 3.4 | **Leave Management** | Leave Ledger & Accrual, Discretionary Allocation/Reversal, Multi-Level Cancellation, Year-End Carry-Forward/Lapse; Country Defaults, Negative Leave, On-Behalf Leave | `FR-602`, `FR-605`, `FR-606`, `FR-612`, `FR-613` (R1); `FR-614`, `FR-615` (R1.1/R2/Backlog) | **R1 + R1.1 + R2 + Backlog** |
| 3.5 | **Workforce Scheduling** | Visual Shift Rosters, Peer Shift Exchange (Acceptance + Manager Approval), Rotating Work-Type Requests, Effective Calendar Precedence | `FR-152`, `FR-154`, `FR-610`, `FR-611` | **R1** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee (Anita)** | `Attendance → Clock & Regularise` | Clock-In/Out & Regularisation | Web/mobile punch with consent, alternate non-biometric fallback, WFH/on-duty request, OT settlement choice |
| **Employee (Anita)** | `Leave → My Leave` | Leave Balances & Applications | Apply leave, multi-level cancel, view carry-forward/lapse rules |
| **Employee (Anita)** | `Attendance → Shift & Work Type` | Peer Shift Swap & Work-Type | Propose peer shift swap, request rotating work-type |
| **Manager (Arjun)** | `Attendance → Team Queue` | Regularisation, Swap & Leave Approvals | Approve/reject regularisations, peer swaps (after peer accepts), leave & cancellations |
| **HR / Payroll Ops** | `Attendance → Devices & Monthly Lock` | Device Health, Exceptions & Lock | Monitor ZKTeco/Matrix/Dahua sync, adjudicate exceptions, bulk import logs, lock month for Payroll |
| **HR Admin** | `Leave → Allocations & Year-End` | Discretionary & Year-End Batch | Grant/reverse discretionary leave, preview & run year-end carry-forward/lapse |

---

## 3. Fields, Tables, Filters & Actions

- **Punch & Exception Queue (`FR-600`, `FR-607`, `FR-608`, `FR-158`, `FR-189`):**
  - *Fields:* `employee_id`, `punch_time`, `source` (`biometric` | `web` | `mobile` | `import`), `face_verdict` (`match` | `fail` | `bypass_alt`), `gps_lat_lng`, `gps_expires_at` (+90d), `exception_reason`.
  - *Actions:* Clock In/Out, Use Alternate Path, Adjudicate Exception, Bulk Import CSV, Lock Month.
- **Overtime & Regularisation (`FR-601`, `FR-604`):**
  - *Fields:* `ot_hours`, `settlement_choice` (`pay` | `comp_off`), `reg_type` (`wfh` | `on_duty` | `missed_punch`), `conflict_flag`.
- **Leave Ledger (`FR-602`, `FR-605`, `FR-606`, `FR-612`, `FR-613`):**
  - *Fields:* `leave_type`, `opening_bal`, `accrued`, `discretionary_delta`, `used`, `pending`, `closing_bal`, `carry_forward_cap`, `lapse_amount`.
  - *Actions:* Apply Leave, Cancel (triggers multi-level if already approved), Allocate/Reverse Discretionary, Run Year-End Preview.
- **Shift Swap (`FR-610`, `FR-611`):**
  - *Fields:* `requester_id`, `peer_id`, `shift_date`, `peer_accepted_at`, `manager_approved_at`, `overlap_warning`.

---

## 4. Validations & Business Rules

1. **90-Day GPS Retention & Zero Off-Duty Tracking (`FR-158`, `FR-189`):** Punch GPS coordinates default to **90-day retention** and auto-purge thereafter. Off-duty / always-on background tracking is strictly prohibited in R1.
2. **Server-Side Face Verdict & Non-Biometric Fallback (`SEP-G-22`, `FR-158`):** Biometric face verification must be evaluated server-side; failed/declined biometric users must have an audited **alternate non-biometric clock-in path** and 3-strike policy enforcement.
3. **Monthly Attendance Lock (`FR-609`):** Locking a period freezes attendance/leave edits for that month and emits an immutable **Unpaid Absence (LOP)** handoff to Phase 4 Payroll.
4. **Peer Shift Swap Two-Step (`FR-610`):** A peer exchange requires (a) peer acceptance and (b) manager approval, with overlap/rest-period conflict warnings.
5. **Calendar Precedence (`FR-152`, `FR-154`):** Reads Phase 2's Shift → Location → Company hierarchy for holiday/weekly-off checks.
6. **Release Gates:** Statutory country OT/leave defaults (`FR-614`, `FR-615`, `FR-616`) are **R1.1**; negative leave is **R2**; on-behalf leave is **Backlog**.

---

## 5. End-to-End Workflows

1. **Monthly Attendance-to-Payroll Lock:** Devices poll (`FR-600`) → Exceptions adjudicated (`FR-607`) → WFH/OT approved (`FR-601/604`) → HR previews LOP & OT hours → HR locks month (`FR-609`) → Payroll run consumes locked snapshot.
2. **Multi-Level Leave Cancellation:** Employee cancels approved leave → Approval chain reverses → Balance restored to ledger (`FR-605`).
3. **Peer Shift Swap:** Employee A requests swap with Employee B → B accepts → Overlap check runs → Manager approves → Effective roster updates (`FR-610`).

---

## 6. Permissions & RBAC Matrix

| Role | Clock / Regularise | Device / Bulk Import / Lock | Leave Apply / Cancel | Discretionary / Year-End | Shift Roster / Swap |
|---|---|---|---|---|---|
| **Employee** | Own (with consent) | None | Own | View own ledger | Propose / Accept peer swap |
| **Manager** | Approve team | View team exceptions | Approve team | None | Approve team swaps |
| **HR / Payroll** | Override/Adjudicate | Full devices, import & lock | Override/Cancel | Full allocate & year-end | Full roster |

---

## 7. UI States & Accessibility

- **States:** Device sync health (`Healthy` / `Delayed` / `Offline`), failed-punch reason + alternate path CTA, overlap conflict alert on swaps, locked-period read-only badge, R1.1/R2/Backlog gated switches for negative/on-behalf leave.
- **Accessibility:** WCAG 2.1 AA, keyboard-accessible roster grid and date pickers.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `attendance_devices` (`id`, `tenant_id`, `vendor`, `last_sync_at`, `status`)
- `attendance_punches` (`id`, `tenant_id`, `employee_id`, `punched_at`, `source`, `face_verdict`, `gps_point`, `gps_expires_at`)
- `attendance_monthly_locks` (`id`, `tenant_id`, `company_id`, `month`, `locked_by`, `locked_at`, `lop_snapshot_json`)
- `overtime_accounts` (`id`, `tenant_id`, `employee_id`, `hours`, `settlement_type`, `status`)
- `leave_ledger_entries` (`id`, `tenant_id`, `employee_id`, `leave_type_id`, `delta`, `entry_type`, `fiscal_year`)
- `shift_swaps` (`id`, `tenant_id`, `requester_id`, `peer_id`, `target_date`, `peer_status`, `manager_status`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `POST /api/v1/attendance/punch`, `POST .../import` | Record punch (GPS 90d / face verdict) & bulk import | `FR-158`, `FR-600`, `FR-608` |
| `POST /api/v1/attendance/regularisations`, `POST .../overtime/settle` | WFH/on-duty & OT pay/comp-off settlement | `FR-601`, `FR-604` |
| `POST /api/v1/attendance/monthly-lock` | Lock month & emit LOP snapshot to Payroll | `FR-609` |
| `POST /api/v1/leave/apply`, `POST .../cancel`, `POST .../discretionary`, `POST .../year-end` | Full leave lifecycle | `FR-602`, `FR-605`, `FR-606`, `FR-612`, `FR-613` |
| `POST /api/v1/shifts/swaps`, `POST .../swaps/:id/peer-respond` | Peer shift exchange & rotating work-type | `FR-610`, `FR-611` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Consumes Phase 2 holiday/weekly-off precedence (`FR-154`) and Phase 1 approvals (`FR-183`). Feeds locked LOP & OT hours to Phase 4 Payroll.
- **Current Prototype vs. Production Gaps:** `AttendanceScreen.tsx` covers basic attendance UI; missing ZKTeco/Matrix/Dahua polling workers, server-side facial vector matching (`SEP-G-22`), 90-day GPS auto-purge job, and locked-period payroll handoff persistence.
- **Acceptance Criteria:**
  - **R1:** Punch GPS purges at 90 days; non-biometric fallback works end-to-end; monthly lock blocks edits and produces exact LOP/OT handoff; peer swap requires both peer and manager approval.
  - **R1.1 / R2 / Backlog:** Country defaults (`FR-614..616`), negative leave, on-behalf leave, and continuous field tracking remain gated.
