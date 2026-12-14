# Sqalible HRMS — Phase 7 Implementation Plan
## Performance, Engagement & Workforce Operations

**Document Version:** 1.0  
**Date:** 12 December 2026  
**Basis & Precedence (X-171):** Latest Owner Decisions (up to X-252) → v3.0 BRD (business intent) → v3.0 FRD (acceptance, approved 25 Nov 2026, OD-35) → Master Implementation Plan → Delivery & Go-Live Tracker v4 → Old-vs-New Delta Matrix. Tenant isolation is never overridden.  
**Status:** For Review & Approval Only (No Development Started)

---

## 1. Executive Summary & Cross-Check Findings

Phase 7 governs ongoing workforce performance, culture, capability, time, project execution, and employee support in Sqalible HRMS: **7.1 Performance Management** (Module H), **7.2 Engagement & Rewards** (Module L), **7.3 Skills, Careers & Learning** (Module M), **7.4 Time, Attendance & Leave** (Module G), **7.5 Timesheets, Projects & Resource Planning** (Module V–W + `FR-191`), and **7.6 Helpdesk & Employee Cases** (Module N of N–U).

### 1.1 Cross-Document Reconciliation & Conflicts Found
Cross-checking the BRD, PRD, FRD v3.0, Master Implementation Plan, and both spreadsheets surfaced the following authoritative reconciliations:

1. **R1 vs. R1.1 / R2 Release Conflicts (Old-vs-New R54, R62, R63):**
   - `FR-075` (360 AI Summary), `FR-164` (AI 1:1 Assistant), and `FR-187` (AI Goal Cascading) are listed as **R1** in the Tracker/Index, but their FRD Part A details mark them **R2 (`planned`)**. Keep behind AI feature switches until release alignment is confirmed.
   - `FR-161` (Skill Analytics & Gap Heatmap) is **R1** in Index/Tracker, but **R2 (`planned`)** in FRD Part A detail.
   - `FR-163` (Learning Connector, Compliance Training & AI) is **R1** in Index/Tracker, but **OD-37** splits it: **Training Record = R1.1**, **External LMS Connector & AI Recommendations = R2**. Native LMS authoring, content hosting, SCORM/xAPI players, and internal course catalogues are **permanently out of scope (OD-37)**.
2. **Module Boundary Alignment:**
   - `FR-191` (Project & Activity Timesheets with Attendance Interlock) is tracked under Module **G** in the Tracker, but specified under **7.5.1 Timesheets** in Phase 7. Both are cross-referenced.
   - `FR-1402` (Succession Planning) and `FR-1403` (Learning Paths) are in Module **V–W** in the Tracker, but placed in **7.1.5** and **7.3.3** respectively.
   - `FR-194` (EOR Readiness), `FR-202` (Future Performance Frameworks), and `FR-1400/1401` (EOR Invoicing/Contracts) are **Future / Out of Scope**.
3. **Hard Architectural & Compliance Guardrails:**
   - **D-12 Decoupling:** Kudos (`FR-171`), Badges (`FR-850`), Rewards (`FR-185`), and Course Feedback (`FR-855`) **never** affect appraisal ratings, engagement scores, or compensation.
   - **OD-27 & OD-28 Location Privacy:** Always-on/off-duty GPS tracking is **forbidden** (`OD-28`). Punch GPS retention defaults to **90 days** (`30–365` configurable per company, `OD-27`).
   - **Mobile GA 14 Jan 2027:** Module **G** (`FR-158, 189, 152, 157, 604, 605`) and **7.5.1** (`FR-191, 1350`) directly underpin Mobile Phase 1 GA (`FR-201`).
4. **Preservation of Working Functionality:**
   - **19 FRs** across Phase 7 are already **BUILT** (`FR-070, 140, 650–652` in H; `FR-155, 600–602, 604–610` in G; `FR-204, 1351` in V–W; `FR-950, 952` in N). All schema/logic updates require automated regression coverage first (PRD A4 Guardrail 1).

---

## 2. Module & Submodule Counts & Hierarchy

### 2.1 Phase 7 Summary Counts

| Phase Section | FRD Module | Submodules | Total FRs (Spec) | R1 | R1.1 | R2 | Backlog | Built | Partial | Not Built |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **7.1 Performance Management** | **H** (+`FR-1402`) | 7 | 27 | 20 | 0 | 0 | 7 | 5 | 12 | 10 |
| **7.2 Engagement & Rewards** | **L** (of L–M) | 3 | 7 | 4 | 0 | 3 | 0 | 0 | 4 | 3 |
| **7.3 Skills, Careers & Learning** | **M** (of L–M, +`FR-1403`) | 3 | 10 | 6 | 0 | 3 | 1 | 0 | 5 | 5 |
| **7.4 Time, Attendance & Leave** | **G** (excl. `FR-191`) | 4 | 23 | 18 | 3 | 1 | 1 | 11 | 8 | 4 |
| **7.5 Timesheets, Projects & Resourcing** | **V–W** (+`FR-191`) | 3 | 10 | 6 | 0 | 0 | 4 | 2 | 7 | 1 |
| **7.6 Helpdesk & Employee Cases** | **N** (of N–U) | 3 | 13 | 6 | 0 | 7 | 0 | 2 | 4 | 7 |
| **Phase 7 Total (Spec Scope)** | **H, L–M, G, V–W, N** | **23** | **90** | **60** | **3** | **14** | **13** | **20** | **40** | **30** |

### 2.2 Complete Hierarchy & FR Mapping

- **7.1 Performance Management (Module H + `FR-1402` — 7 Submodules, 27 FRs)**
  - `7.1.1` Forms, templates and rating scales: `FR-118` (R1, Partial), `FR-120` (R1, Partial), `FR-140` (R1, Built), `FR-186` (R1*, Not Built)
  - `7.1.2` Goals and OKRs: `FR-070` (R1, Built), `FR-141` (R1, Partial), `FR-187` (R1/R2*, Not Built), `FR-654` (Backlog, Not Built)
  - `7.1.3` Appraisal cycles and reviews: `FR-089` (R1, Partial), `FR-119` (R1, Partial), `FR-650` (R1, Built), `FR-651` (R1, Built), `FR-653` (Backlog, Not Built), `FR-655` (Backlog, Not Built), `FR-657` (Backlog, Not Built), `FR-658` (Backlog, Not Built)
  - `7.1.4` Feedback, 360 and one-to-ones: `FR-142` (R1, Partial), `FR-075` (R1/R2*, Not Built), `FR-138` (R1, Partial), `FR-164` (R1/R2*, Not Built)
  - `7.1.5` Calibration, insights and succession: `FR-143` (R1, Partial), `FR-145` (R1, Partial), `FR-1402` (Backlog, Partial)
  - `7.1.6` Promotion and performance rewards: `FR-144` (R1, Partial), `FR-652` (R1, Built)
  - `7.1.7` Improvement and development plans: `FR-091` (R1, Partial), `FR-656` (Backlog, Not Built)

- **7.2 Engagement and Rewards (Module L of L–M — 3 Submodules, 7 FRs)**
  - `7.2.1` Social wall and recognition: `FR-171` (R1, Partial), `FR-850` (R2, Not Built)
  - `7.2.2` Surveys and engagement: `FR-172` (R1, Partial), `FR-073` (R1, Partial), `FR-851` (R2, Not Built), `FR-852` (R2, Not Built)
  - `7.2.3` Rewards and redemption: `FR-185` (R1, Partial)

- **7.3 Skills, Careers and Learning (Module M of L–M + `FR-1403` — 3 Submodules, 10 FRs)**
  - `7.3.1` Skills: `FR-159` (R1, Partial), `FR-160` (R1, Partial), `FR-161` (R1/R2*, Not Built)
  - `7.3.2` Career paths and internal mobility: `FR-077` (R1, Partial), `FR-162` (R1, Partial)
  - `7.3.3` Learning and certification: `FR-163` (R1/R1.1/R2*, Partial), `FR-853` (R2, Not Built), `FR-854` (R2, Not Built), `FR-855` (R2, Not Built), `FR-1403` (Backlog, Not Built)

- **7.4 Time, Attendance and Leave (Module G excl. `FR-191` — 4 Submodules, 23 FRs)**
  - `7.4.1` Attendance capture and devices: `FR-158` (R1, Partial), `FR-189` (R1, Partial), `FR-600` (R1, Built), `FR-608` (R1, Built)
  - `7.4.2` Shifts, rosters and work types: `FR-152` (R1, Partial), `FR-610` (R1, Built), `FR-611` (R1, Partial)
  - `7.4.3` Exceptions, overtime and monthly lock: `FR-604` (R1, Built), `FR-607` (R1, Built), `FR-601` (R1, Built), `FR-609` (R1, Built), `FR-616` (R1.1, Not Built)
  - `7.4.4` Leave and holidays: `FR-153` (R1, Partial), `FR-155` (R1, Built), `FR-156` (R1, Partial), `FR-157` (R1, Partial), `FR-602` (R1, Built), `FR-605` (R1, Built), `FR-606` (R1, Built), `FR-612` (Backlog, Partial), `FR-613` (R2, Not Built), `FR-614` (R1.1, Not Built), `FR-615` (R1.1, Not Built)

- **7.5 Timesheets, Projects and Resource Planning (Module V–W + `FR-191` — 3 Submodules, 10 FRs)**
  - `7.5.1` Timesheets and timesheet-to-pay: `FR-191` (R1, Partial), `FR-1350` (R1, Partial), `FR-1351` (R1, Built), `FR-204` (R1, Built), `FR-1355` (Backlog, Partial)
  - `7.5.2` Project health and cost: `FR-203` (R1, Partial), `FR-1352` (Backlog, Partial)
  - `7.5.3` Resource planning and utilisation: `FR-199` (R1, Partial), `FR-1353` (Backlog, Partial), `FR-1354` (Backlog, Not Built)

- **7.6 Helpdesk and Employee Cases (Module N of N–U — 3 Submodules, 13 FRs)**
  - `7.6.1` Tickets and requests: `FR-950` (R1, Built), `FR-952` (R1, Built), `FR-955` (R1, Partial), `FR-959` (R1, Partial), `FR-951` (R2, Not Built), `FR-953` (R2, Not Built), `FR-954` (R2, Not Built), `FR-956` (R2, Not Built), `FR-958` (R2, Not Built)
  - `7.6.2` Desks, catalogue, SLA, routing and AI triage: `FR-174` (R1, Partial), `FR-071` (R1, Partial), `FR-957` (R2, Not Built)
  - `7.6.3` Grievance and POSH cases: `FR-960` (R2, Not Built)

---

## 3. Brand Guidelines, Design Tokens & UI/UX Standards

All Phase 7 web screens must strictly consume shared primitives (`src/components/ui`) and CSS tokens (`src/styles/tokens.css` / `src/app/globals.css`).

- **Colours & AA Contrast (`X-233`, `design 2.md`):**
  - `--brand-primary: #009197` (Light) / `#3FC1C6` (Dark) for icons, focus rings, large headings, and progress bars; `--action-bg: #00767B` (`5.42:1` AA) for all filled primary buttons/links. Retire `#00a0b3`.
  - `--ai-accent: #6941C6` (Light) / `#B69CF6` (Dark) — strictly for AI badges (`FR-096`), AI OKR drafting, AI 1:1 prep cards, AI helpdesk deflection, and AI project risk cards.
  - Semantic status badges (icon + text + tint): `--success` (`#17703F` on `#E8F5EE`), `--warning` (`#8A5300` on `#FFF4E0`), `--danger` (`#B42318` on `#FDECEA`), `--info` (`#1D5FBF` on `#EAF1FC`).
- **Typography & Grid:** **Poppins** (`H1` 32/40 Bold → `Caption` 12/16 Regular) with **Noto Sans** fallback for 13 languages + RTL. `tabular-nums` on all ratings, OKR %, wallet points, leave balances, attendance hours, and project burn figures. **8px grid** (4px base), `≥ 44px` touch targets, `1.75px` rounded-cap outline icons, tables stacking into cards below `768px`, keyboard alternatives for drag-and-drop (9-box calibration, roster board).
- **Mandatory Screen States:** Skeleton, Empty (with CTA), Error (retry + request ID), Permission Denied (neutral `404` for cross-tenant/scope), and Success.

---

## 4. Phase 7 Implementation Plan by Module

### 4.1 Module 7.1 — Performance Management (Module H + `FR-1402`)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Form Builder & Template Library** | Drag-free reorderable form builder, field-audience visibility toggles (server-stripped), clone-on-edit lock, rating scale configurator (frozen on cycle active) | `FR-118, FR-120, FR-140` |
| **Goals & OKRs Workspace** | Alignment tree (Company → Dept → Team → Individual), weighted progress roll-up, AI OKR drafter (`--ai-accent`), weekly OKR digest, AI cascade (`R2`) | `FR-070, FR-141, FR-187, FR-654` |
| **Appraisal Cycles & Review Portal** | Cycle wizard, self/manager/360 review forms, C-09 visibility-gated employee view, review acknowledgement button, HR reopen & mid-cycle transfer modals | `FR-089, FR-119, FR-651, FR-653, FR-655, FR-657, FR-658` |
| **360 Feedback & 1:1 Meetings** | Public/private praise, anonymous 360 (min 3 cohort floor), 1:1 shared agenda + manager-private notes + carry-forward actions, AI 1:1 prep card (`R2`) | `FR-142, FR-075, FR-138, FR-164` |
| **Calibration, 9-Box & Analytics** | Calibration table (mandatory adjustment note), 9-box grid (HR-only, keyboard move), bell-curve warning, leniency index, PMS dashboard (≤50 at-risk) | `FR-143, FR-145, FR-650, FR-1402` |
| **Promotions & PIP / DAP** | Promotion nomination & multi-tier approval, bonus points (`FR-652`), PIP/DAP workspace (HR sign-off, dual check-ins, disputes, HR exit escalation) | `FR-144, FR-652, FR-091, FR-656` |

#### B. Workflows, Permissions & Validations
- **Appraisal Cycle:** `Draft` → `Open` (blocked if any eligible employee has no manager) → `Self Closed` (date-derived) → `Manager Review` → `Completed` → `Published` (blocked if calibration session open; immutable publish timestamp).
- **PIP / DAP:** `Draft` → `Active` (HR sign-off ≠ creator, employee, manager) → `Extended` / `Disputed` / `Pending HR Exit Review` → `Escalated to Exit` (`FR-053` future LWD) or `Completed`. Dual check-in halves hidden until both submit.
- **Privacy & Separation:** Calibration notes, pre-calibration ratings, 9-box/potential, and attrition risk are **never** exposed to employees or in 1:1 AI prep cards (`FR-119, FR-164`). Peer feedback suppressed below 3 respondents (`FR-119, FR-142`) and department AI themes below 5 (`FR-075`).

#### C. APIs & Gaps
- **Endpoints (`/api/v1/pms/`):** `POST /cycles/{id}/open|publish`, `POST /reviews/{id}/acknowledge`, `POST /calibration/{id}/adjust`, `POST /promotions/{id}/nominate|approve`, `POST /pip/{id}/sign-off|check-in|dispute|escalate`.
- **Key Gaps:** `FR-118` (unify engagement/PIP forms), `FR-119` (C-09 goal-level ratings in employee view), `FR-120` (per-question scale overrides), `FR-138` (manager private-notes route `BES-43`), `FR-142` (manager approval on peer nominations + reminders), `FR-144` (tenure/rating eligibility + CTC snapshot), `FR-091` (plan ack + e-sign/LMS), `FR-075/164/186/187` (R1/R2 conflict — gate behind switches).

---

### 4.2 Module 7.2 — Engagement and Rewards (Module L of L–M)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Social Wall & Celebrations** | Company-scoped feed, 1 reaction/post, core-value kudos (caps: 5/day, 3/colleague/30d), opt-in birthday list (day+month only), HR moderation queue | `FR-171, FR-850` |
| **Surveys, Pulse & eNPS** | Anonymous survey/pulse runner, suppressed cohort charts (floor ≥5 + complement suppression), eNPS trend, identified 30/60/90d lifecycle check-ins | `FR-172, FR-851, FR-852` |
| **Engagement Score & Rewards Wallet** | Team health aggregate (≥5 floor; no protected-leave penalty), Rewards Wallet (Available/Reserved/Spent, 30d expiry warning), voucher catalogue & redemption | `FR-073, FR-185` |

#### B. Workflows, Permissions & Validations
- **Surveys:** `Draft` → `Open` → `Closed`. Zero person-ID stored with anonymous answers; participation tracked separately. Lifecycle check-ins explicitly labelled "identified".
- **Rewards Redemption (`FR-185`):** `Available` → `Reserved` (`Processing`, idempotency key, 5/hr rate limit) → `Spent` (`Issued`, encrypted code) or `Available` (`Failed`). Timed-out calls stay `Processing` until 15-min reconciliation resolves. Unspent leaver points forfeit after 30 days.
- **Key Gaps:** `FR-171` (location/dept feeds, pin, hide/report queue, birthday opt-in), `FR-172` (AI sentiment themes, stay interviews), `FR-073` (employee score-explanation endpoint & switch), `FR-185` (Tier 1 rule engine, 12m expiry sweep, Xoxoday Plum adapter `D-17`, budgets/A↔B loop detector, finance/tax extracts), `FR-850–852` (R2).

---

### 4.3 Module 7.3 — Skills, Careers and Learning (Module M of L–M + `FR-1403`)

#### A. Screens & UI Components
- **Skills Taxonomy & Profiles:** 5-level proficiency library, manager proposal → Skills Admin approval (`FR-159`), employee self-assessment + manager/HR verification (`FR-160`), gap heatmap (`FR-161` R1/R2).
- **Career Ladders & Mobility:** Employee-only career suggestions (70% verified-skill match alert to HR, `FR-077`), dual-track ladders & 30/60/90/180d IDPs (`FR-162`).
- **Training Record & External LMS Connector:** Compliance training assignments, certificates & expiry (`FR-163, FR-853`), training requests/calendar (`FR-854`), post-training evaluation (`FR-855`), learning paths (`FR-1403`). **No native LMS UI.**
- **Key Gaps:** `FR-159` (taxonomy versioning), `FR-160` (peer endorsement, resume seeding, course-to-skill sync), `FR-161` (heatmap + single-point-of-failure alerts), `FR-077` (verified-only filter), `FR-162` (dual-track ladders & IDPs), `FR-163` (training record R1.1 + external connector R2 per `OD-37`).

---

### 4.4 Module 7.4 — Time, Attendance and Leave (Module G excl. `FR-191`)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Punch & Biometric Console** | Geo-fenced punch (100m accuracy, fail-closed), face liveness (`Unverified – Pending Review` fallback, 0-day probe retention), hardware terminal sync, bulk CSV/XLSX import | `FR-158, FR-189, FR-600, FR-608` |
| **Visual Roster & Work Types** | Weekly/monthly shift board (11h rest, 12h/day, 48h/wk, 6d consecutive checks), shift swap, rotating work types | `FR-152, FR-610, FR-611` |
| **Exceptions, Overtime & Lock** | Regularisation / On-Duty / WFH requests, punch review queue (3d HR escalation), overtime hour account, monthly attendance lock → LOP handoff | `FR-604, FR-607, FR-601, FR-609, FR-616` |
| **Leave Portal & Team Calendar** | Exact-decimal balances, pro-rata/sandwich/encashment/comp-off rules, hourly permission, optional holidays, team coverage calendar (sanitised peer view) | `FR-153, FR-155–157, FR-602, FR-605, FR-606, FR-612–615` |

#### B. Workflows, Permissions & Validations
- **Weekly Off Precedence (`FR-152, FR-154`):** Effective shift weekly offs → else location weekly offs → else company weekly offs (never combined).
- **Biometric & Offline (`FR-189`):** Written enrolment consent required (`AC9`); immediate purge on exit/consent-withdrawal/365d inactivity; signed offline queue (7d current → 30–90d planned; locked-period punches route to next-cycle adjustment).
- **Monthly Lock (`FR-609`):** Locked/paid payslips freeze period; open punch-review items block lock (`FR-607`).
- **Key Gaps:** `FR-158` (mobile OTP login, self-service OT pre/post-approval, registered WFH geofence, 3-strike launch rule), `FR-189` (server-side face match `SEP-G-22`, locked-period → regularisation `BES-98`, offline device key lifecycle `BES-100/101`, mount `FaceCapture`/`OfflineDevicesCard`), `FR-152` (open shifts, audited published roster edits), `FR-156` (blackout dates, WFH/on-duty on calendar), `FR-157` (FE balance ledger stub fix, 90d comp-off expiry), `FR-614/615/616` (R1.1 statutory defaults).

---

### 4.5 Module 7.5 — Timesheets, Projects and Resource Planning (Module V–W + `FR-191`)

#### A. Screens & UI Components
- **Weekly Timesheet Grid (`FR-191, FR-1350`):** 7-day grid + live task timer (24h cap), attendance variance interlock (≤30m normal, 31–60m warning, >60m mandatory note; 0 attendance = blocked), 2-stage sequential approval (Stage 1 PM billable → Stage 2 RM attendance consistency).
- **Billable Export & Hourly Payroll (`FR-1351, FR-204, FR-1355`):** Paged CSV export, approved-hours × rate + pack overtime multiplier → payroll earnings.
- **Project Dashboard & Resourcing (`FR-203, FR-199, FR-1352–1354`):** Budget/burn/forecast, milestone/overdue tasks, AI delivery risk, allocation % & over-allocation (>100%) warnings, bench %.
- **Key Gaps:** `FR-191` (approver partial hour adjustment + FE tests), `FR-203` (time-phased forecast, combined schedule/budget/risk score, `FR-076` AI link, PM alert), `FR-199` (per-team bench breakdown, ageing, mobile bench view), Backlog (`FR-1352–1355`).

---

### 4.6 Module 7.6 — Helpdesk and Employee Cases (Module N of N–U)

#### A. Screens & UI Components
- **Employee Portal & AI Triage (`FR-071, FR-174`):** Request catalogue, FAQ deflection (payslip answers gated on `FR-751` salary PIN), auto-suggest type/priority (85% confidence auto-apply opt-in).
- **Agent Desk & SLA Console (`FR-174, FR-950, FR-952, FR-955, FR-959`):** Multi-desk queues (HR/Payroll/Restricted desk isolation), business-hour SLA clocks on requester location calendar (75%/100%/150% escalation), concurrent-locked claim decisions, malware-scanned attachments, 7-day reopen, outbound events.
- **R2 Extensions:** Internal notes (`FR-951`), watchers (`FR-953`), confidential tickets (`FR-954`), auto-close (`FR-956`), DMARC email-to-ticket (`FR-957`), macros (`FR-958`), POSH/Grievance 90-day Internal Committee cases (`FR-960`).
- **Key Gaps:** `FR-071` (payslip PIN gate test + AI audit fail-closed), `FR-174` (location/BU routing, 50+ templates, SLA % & ageing buckets, auto-CSAT), `FR-955` (reopen reason, 7d window, `Closed` state), `FR-959` (ticket-created & SLA-breached events), R2 (`FR-951, 953, 954, 956–958, 960`).

---

## 5. Phased Execution, Dependencies & Acceptance Gates

### 5.1 Recommended Execution Sequence (Preserving Built Features)
1. **Gate 0 (Regression & Tokens):** Lock PostgreSQL regression suites on all **20 BUILT** Phase 7 FRs; enforce `#009197` / `#00767B` + Poppins tokens.
2. **Wave 7A — Mobile GA Critical Path (`Module G + FR-191/1350`):** Close `FR-158` (geofence/3-strike), `FR-189` (server face verdict, `BES-98/100/101`, mount FE capture), `FR-157` (FE balance ledger), and `FR-191` (partial adjustment) ahead of **14 Jan 2027**.
3. **Wave 7B — Helpdesk & Projects R1 (`Module N + V–W`):** Close `FR-174` (routing/ageing), `FR-071` (PIN gate), `FR-955` (reopen reason/7d), `FR-203` (AI risk link), `FR-199` (team bench).
4. **Wave 7C — Performance Management R1 (`Module H`):** Close `FR-118, 119, 120, 138, 141–145, 089, 091`; feature-gate `FR-075, 164, 186, 187` until R1/R2 release conflict is resolved.
5. **Wave 7D — Engagement, Rewards & Skills R1 (`Module L–M`):** Close `FR-171` (moderation/opt-in), `FR-172` (identified check-ins), `FR-073` (explanation switch), `FR-185` (12m expiry, Xoxoday `D-17`), `FR-159/160/077`.
6. **Wave 7E — R1.1 & R2/Backlog:** Deliver `FR-614–616` & `FR-163` training record (R1.1), then R2 (`FR-850–855, 951–960, 613`) and Backlog (`FR-653–658, 1352–1355, 1402–1403`).

### 5.2 Phase 7 Acceptance Criteria (Go-Live Gate)
- [ ] All 60 R1 FRs across 7.1–7.6 pass backend PostgreSQL + frontend tests with zero P0/P1 defects; R1/R2 conflicts (`FR-075, 161, 163, 164, 186, 187`) gated or reconciled.
- [ ] Privacy floors verified: anonymous surveys/engagement aggregates suppressed `<5` (`FR-172, 073`); 360 peer feedback `<3` (`FR-119, 142`); 360 themes `<5` (`FR-075`); zero person-ID in anonymous answers.
- [ ] D-12 & OD-28 verified: recognition/rewards never touch ratings/pay; no off-duty GPS tracking; 90-day GPS purge & biometric consent/erasure active.
- [ ] Mobile GA contract verified for `FR-158, 189, 152, 157, 191, 604, 605` before **14 Jan 2027**.
- [ ] All 20 BUILT FRs pass regression without behaviour drift; `#00767B` AA contrast, Poppins/Noto Sans, `<768px` stacking, LTR/RTL, and WCAG 2.1 AA verified.
