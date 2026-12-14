# Phase 7 Implementation Plan — Performance, Engagement, Operations, Projects & Learning

**Document Path:** `docs/implementation/Phase-07-Performance-Engagement-Operations-Learning.md`  
**Phase Scope:** 7 Module Groups (10 Comparison Rows `R54`–`R63` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`) + `Sqalible Phase 6 and 7 Requirement Specifications.md`  
**FRD Module Codes:** `H` (26 FRs), `L–M` (16 FRs), `N–U` (22 FRs), `V–W` (15 FRs)  
**BRD References:** `BR-071`–`BR-090`, `BR-115`–`BR-128`, `BR-169`–`BR-184`  
**PRD References:** Epics `E-14`, `E-17`, Journeys `J5` (Anita), `J8` (Anita & Meera), `J13` (Arjun), `J15` (Anita)  
**Owner Decisions:** `D-12` (Decoupled engagement/manager rules), `D-17` (Xoxoday Plum), `OD-37` (Training Record R1.1; External LMS & AI R2; native LMS OOS), Conflict `C3` (`FR-075, 161, 164, 187` AI/Heatmap R1 vs R2)  
**Release Boundaries:** **R1** (PMS Dashboard max 50 at-risk, Goals/OKRs, 1:1s, Review acknowledgement, PIP HR approval + private dual check-ins + exit escalation, Company social wall + kudos caps + birthday opt-in, Anonymous surveys + cohort floors, Shared rewards wallet/ledger + `FR-652` milestones, Helpdesk claim/attach/reopen, Assets requests/bulk/loss-damage, Weekly timesheets + billable export, Verified skills), **R1.1** (Training record `OD-37`, broader wallet/Xoxoday Plum), **R2** (AI PMS/1:1/heatmap conflict-gated, Badges `FR-850`, Survey templates/actions `FR-851/852`, Helpdesk notes/grievance `FR-951/953/954/956–958/960`, Asset QR/AMC/audit/licences `FR-1051/1053–1055/1057`, External LMS sync `FR-853–855/1403`), **Backlog** (`FR-654–658`, `FR-1350–1355`, `FR-1402`)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 7.1 | **Performance Management** | Role-Scoped PMS Dashboard (Max 50 At-Risk Goals), Goals/OKRs & Progress, 1:1 Private Notes (`BES-43`); AI Summary/1:1/Cascade (Conflict C3); Goal Check-in Reminders | `FR-650`, `FR-141`, `FR-118`, `FR-119` (R1); `FR-075`, `FR-164`, `FR-187` (C3 Conflict); `FR-654` (Backlog) | **R1 + C3 Gated + Backlog** |
| 7.2 | **Appraisal & PIP Management** | Published Reviews & Employee Acknowledgement Timestamp, Calibration, PIP Independent HR Approval + Private Dual Check-Ins + Exit Escalation; Reopen/Manager-Change/IDP/SLA | `FR-651`, `FR-091`, `FR-653` (R1); `FR-655`–`FR-658` (Backlog) | **R1 + Backlog** |
| 7.3 | **Employee Engagement & Rewards** | Social Wall (1 Reaction, Kudos 5/day & 3/same/30d, Birthday Opt-In, Moderation); Anonymous Surveys & eNPS (Identity/Answer Split, Cohort Floors `<3`/`<5`, No Protected-Leave Penalty); Shared Wallet/Ledger & `FR-652` Milestones; Badges/Templates/Plum Live | `FR-171`, `FR-172`, `FR-073`, `FR-185`, `FR-652` (R1); Plum/Budgets (R1.1); `FR-850`–`FR-852` (R2) | **R1 + R1.1 + R2** |
| 7.4 | **Employee Helpdesk Management** | Multi-Desk SLA Routing, Claim Concurrency, Attachments, Reopen & Outbound Events; Internal Notes, Watchers, Confidentiality, Email-to-Ticket, Macros, Grievance Cases | `FR-950`, `FR-952`, `FR-955`, `FR-959` (R1); `FR-951`, `FR-953`, `FR-954`, `FR-956`–`FR-958`, `FR-960` (R2) | **R1 + R2** |
| 7.5 | **Asset Management** | Inventory Catalogue, Asset Requests/Approval, Bulk Import, Loss/Damage Exit Recovery Link; QR, Warranty/AMC, Acknowledgement, Stock Audit, Licence Seats | `FR-1050`, `FR-1052`, `FR-1056`, `FR-148` (R1); `FR-1051`, `FR-1053`–`FR-1055`, `FR-1057` (R2) | **R1 + R2** |
| 7.6 | **Projects & Resourcing Management** | Weekly Timesheet Grid, 2-Stage Approval, Approved Billable Export (`FR-191`); Project Baselines/Change Control, Scenarios, Skill Matrix/Availability, Retro Exceptions | `FR-191`, `FR-203`, `FR-199` (R1); `FR-1350`–`FR-1355` (Backlog) | **R1 + Backlog** |
| 7.7 | **Skills, Career & Learning Management** | Verified Skill Profile & Taxonomy; Training Record (`OD-37` R1.1); Skill Heatmap (C3), Career Ladders/IDP, External LMS Sync & AI (`OD-37` R2); Talent Review/Succession (Backlog) | `FR-159`, `FR-160`, `FR-162` (R1); `FR-163` (R1.1/R2 `OD-37`); `FR-161`, `FR-077`, `FR-656`, `FR-853`–`FR-855`, `FR-1402`, `FR-1403` (R2/Backlog) | **R1 + R1.1 + R2 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee (Anita)** | `Performance → My Goals & Reviews` | OKRs, 1:1s, Reviews & PIP | Update goal progress, acknowledge published review, submit private PIP check-in |
| **Employee (Anita)** | `Engagement → Wall, Surveys & Wallet` | Social Wall, eNPS & Rewards Wallet | Post/react (1 reaction), send capped kudos, take anonymous survey, redeem wallet points |
| **Employee (Anita)** | `Helpdesk & Assets` / `Projects` / `Skills` | Tickets, Assets, Timesheets & Skills | Raise tickets, request assets, submit weekly timesheet, maintain verified skills |
| **Manager (Arjun)** | `Performance → Team PMS` | PMS Dashboard & Calibration | View max-50 at-risk goals, run 1:1s, initiate PIP (HR approves independently), stage-1 timesheet approve |
| **HRBP (Meera)** | `Engagement → Surveys & Moderation` | Cohort-Safe eNPS & Moderation | View aggregate-only eNPS above cohort floor, moderate wall, approve PIPs & milestones |
| **IT / Asset / PM** | `Helpdesk → Queue` / `Assets` / `Projects` | Claimable Desk, Stock & Billable Export | Claim tickets (optimistic lock), bulk import assets, link loss/damage to exit, export billable hours |

---

## 3. Fields, Tables, Filters & Actions

- **PMS & PIP (`FR-650`, `FR-651`, `FR-091`):** `at_risk_goals` (capped at 50), `review_published_at`, `employee_acknowledged_at`, `pip_hr_approver_id`, `pip_employee_checkin` (private), `pip_manager_checkin` (private), `exit_escalation_lwd` (future date).
- **Engagement & Wallet (`FR-171`, `FR-172`, `FR-185`, `FR-652`):** `kudos_daily_count` (≤5), `kudos_pair_30d_count` (≤3), `birthday_opt_in`, `survey_cohort_count` (`<3`/`<5` suppressed), `wallet_balance`, `reserved_points`, `milestone_dedup_key`.
- **Helpdesk & Assets (`FR-950`, `FR-952`, `FR-955`, `FR-1050`, `FR-1056`):** `ticket_claimed_by`, `version_lock`, `reopen_reason`, `asset_serial`, `loss_damage_exit_id`.
- **Timesheets (`FR-191`, `FR-1350`):** `week_start`, `project_id`, `hours_grid`, `stage1_pm_approved`, `stage2_ops_approved`, `billable_export_batch_id`.

---

## 4. Validations & Business Rules

1. **Cohort Privacy Floors (`FR-172`, `FR-073`, `D-12`):** Survey answers are stored separately from participation identity. Results below minimum cohort floor (`<3` / `<5`) and per-question small cells are **suppressed**. No protected-leave penalty and no individual manager engagement score.
2. **Kudos & Wall Caps (`FR-171`):** Max **5 kudos/day** per sender, max **3 kudos to the same colleague per 30 days**, 1 reaction per post, explicit **birthday opt-in**.
3. **Single Rewards Ledger (`FR-185`, `FR-652`):** One shared wallet/ledger with reserve/issue/release states, once-only milestone award deduplication, and exact-delta adjustments.
4. **PIP Governance (`FR-091`):** PIP requires independent HR approval, maintains separate private check-in responses for manager and employee, and enforces a future LWD when escalating to exit.
5. **OD-37 Learning Boundary:** Native LMS course authoring, content hosting, and SCORM/xAPI player are **permanently out of scope**. Training Record is **R1.1**; External LMS sync & AI recommendations are **R2**.
6. **Helpdesk Concurrency (`FR-950`, `FR-955`):** Optimistic locking prevents two agents claiming the same ticket simultaneously; reopening requires a reason.

---

## 5. End-to-End Workflows

1. **Appraisal → Acknowledgement → PIP / Exit:** Review published → Employee acknowledges (`FR-651`) → Underperformance triggers PIP → Independent HR approves (`FR-091`) → Dual private check-ins → Resolved or escalated to Phase 6 Exit (future LWD).
2. **Asset Loss/Damage → Exit Recovery:** Asset damaged/lost (`FR-1056`) → Linked to employee/exit case → Phase 6 Asset Gate & FnF recover cost.
3. **2-Stage Timesheet → Billable Export:** Employee submits weekly grid → PM approves Stage 1 → Ops approves Stage 2 → Approved billable export generated (`FR-191`).

---

## 6. Permissions & RBAC Matrix

| Role | PMS / PIP | Wall / Surveys / Wallet | Helpdesk & Assets | Timesheets & Skills |
|---|---|---|---|---|
| **Employee** | Own goals/ack/PIP check-in | Post/kudos/survey/redeem | Raise ticket, request asset | Submit grid, edit own skills |
| **Manager** | Team goals, 1:1, PIP check-in | No individual eNPS score (`D-12`) | Approve team asset request | Stage-1 approve, verify skills |
| **HRBP** | Calibrate, independent PIP approve | Moderate wall, aggregate eNPS, milestone awards | Audit | View |
| **IT / Asset / PM** | None | None | Claim tickets, manage stock/recovery | Stage-2 approve & billable export |

---

## 7. UI States & Accessibility

- **States:** Cohort-suppressed survey placeholder (`Insufficient responses to protect anonymity`), kudos cap warning, claim-conflict toast on Helpdesk, Conflict `C3` feature-gated AI/Heatmap switches, and R1.1/R2/Backlog indicators.
- **Accessibility:** WCAG 2.1 AA, keyboard-accessible weekly timesheet grid, `aria-live` claim/error notifications.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `goals`, `one_on_ones`, `appraisals` (`acknowledged_at`), `pips` (`hr_approved_by`, `exit_lwd`)
- `wall_posts`, `kudos_ledger` (`sender_id`, `recipient_id`, `created_at`), `survey_participation` (separated from `survey_responses`), `reward_wallet_txns` (`dedup_key`)
- `helpdesk_tickets` (`claimed_by`, `version`), `assets` (`serial`, `status`, `exit_recovery_id`)
- `timesheets` (`week_start`, `stage1_by`, `stage2_by`, `exported_at`), `employee_skills` (`verified_by`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `GET /api/v1/pms/dashboard`, `POST /api/v1/pms/reviews/:id/ack`, `POST /api/v1/pms/pips` | PMS dashboard (≤50), ack & PIP | `FR-650`, `FR-651`, `FR-091` |
| `POST /api/v1/engagement/kudos`, `GET /api/v1/engagement/surveys/:id/results` | Capped kudos & cohort-safe eNPS | `FR-171`, `FR-172`, `FR-073` |
| `POST /api/v1/rewards/milestones`, `POST .../redeem` | Shared wallet/ledger & dedup | `FR-185`, `FR-652` |
| `POST /api/v1/helpdesk/tickets/:id/claim`, `POST .../reopen` | Concurrency claim & reopen | `FR-950`, `FR-955` |
| `POST /api/v1/assets/requests`, `POST /api/v1/assets/bulk-import`, `POST .../loss-damage` | Asset requests, import & exit link | `FR-1050`, `FR-1052`, `FR-1056` |
| `POST /api/v1/projects/timesheets/submit`, `GET .../billable-export` | Weekly grid & billable export | `FR-191`, `FR-203` |
| `GET/POST /api/v1/skills/profile` | Verified skill profile | `FR-159`, `FR-160` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Depends on Phase 1 RBAC/approvals, Phase 2 employee master, and links Asset recovery (`FR-1056`) & PIP exit escalation (`FR-091`) to Phase 6.
- **Current Prototype vs. Production Gaps:** `PerformanceScreen.tsx`, `EngagementScreen.tsx`, `HelpdeskScreen.tsx`, `AssetsScreen.tsx`, `ProjectsScreen.tsx`, and `SkillsScreen.tsx` exist in UI; missing backend persistence for cohort-floor SQL views, Xoxoday Plum live adapter (`D-17`), and optimistic ticket claim locks.
- **Acceptance Criteria:**
  - **R1:** Surveys suppress cohorts `<3`/`<5`; kudos enforce 5/day & 3/30d caps; PIP requires independent HR approval; Helpdesk claim prevents race conditions; Asset loss/damage links to Phase 6 exit; Timesheet exports approved billable hours.
  - **R1.1 / R2 / Backlog:** Training Record (`R1.1`), Badges/Helpdesk R2/Asset QR/External LMS (`R2`), and AI PMS (`C3`) remain properly gated; native LMS authoring remains OOS.
