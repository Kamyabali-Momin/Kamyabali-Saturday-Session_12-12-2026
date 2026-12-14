# Sqalible HRMS — Phase 6 Implementation Plan
## Onboarding, Employee Lifecycle & Offboarding

**Document Version:** 1.0  
**Date:** 12 December 2026  
**Basis & Precedence (X-171):** Latest Owner Decisions (up to X-252) → v3.0 BRD (business intent) → v3.0 FRD (acceptance, approved 25 Nov 2026, OD-35) → Master Implementation Plan → Delivery & Go-Live Tracker v4 → Old-vs-New Delta Matrix. Tenant isolation is never overridden.  
**Status:** For Review & Approval Only (No Development Started)

---

## 1. Executive Summary & Cross-Check Findings

Phase 6 governs the full employee transition lifecycle in Sqalible HRMS: taking a selected candidate from offer negotiation through Day One and probation confirmation (**6.1 Onboarding**), maintaining their authoritative organisation, mobility, policy, and employee-relations records (**6.2 Employee Lifecycle**), managing physical/software assets from receipt to exit recovery (**6.3 Asset Management**), and executing governed voluntary/involuntary separations through five clearance gates, final settlement, and ex-employee data rights (**6.4 Offboarding & Exit**).

### 1.1 Cross-Document Reconciliation & Conflicts Found
Cross-checking the BRD, PRD, FRD v3.0, Master Implementation Plan, and both spreadsheets surfaced the following authoritative reconciliations that engineering and product must honour:

1. **IT Provisioning & Joining Automation Split (OD-38 / Old-vs-New R49, R51):**
   - `FR-047` (Automated IT Account Provisioning), `FR-049` (Day One Orientation & Announcement), `FR-113` (Resignation Verification), and `FR-116` (Multi-Check BGV Checklist) are **R1.1** (deferred from R1).
   - `FR-110` (HR Compensation Call Self-Scheduling) and `FR-554`–`FR-565` are **R2**.
   - In R1, exit access revocation (`FR-058`, `FR-131`) remains governed with manual IT tasks for non-API systems, and onboarding uses manual IT handoffs without promising automated provisioning.
2. **Module B Scope Alignment (Phase 6.2 Spec vs. Tracker):**
   - The Phase 6.2 spec details **9 FRs** across 4 submodules (`FR-188, FR-362, FR-135, FR-356, FR-354, FR-133, FR-175, FR-360, FR-359`).
   - The Master Plan & Tracker list **20 FRs** in Module B (9 R1, 11 R2). The remaining 11 FRs (`FR-154, FR-176, FR-177, FR-350, FR-351, FR-352, FR-353, FR-355, FR-357, FR-358, FR-361`) are accounted for in §2 and §5.2 so zero Module B requirements are lost.
3. **Asset Management Placement (`FR-148`, `FR-1050`–`FR-1057`):**
   - In the Tracker, Asset Management (`U`) is combined with Helpdesk (`N`) under `N-U` (22 FRs total). In the Phase 6–7 Spec, Asset Management (**9 FRs**) is scoped to **Phase 6.3** because exit asset recovery (`FR-057`, `FR-1056`) is a hard R1 dependency for Offboarding Gate 2.
4. **Offer Inactivity & BGV Consent Rules (`FR-553`, `FR-551`, `FR-552`):**
   - Offers never lapse from portal inactivity (`FR-553` BUILT); only `FR-111` link expiry ends an offer.
   - BGV consent must be unbundled from offer acceptance (`FR-044`), versioned (`FR-552`), and US checks require stand-alone FCRA disclosure + pre-adverse/adverse notices (`FR-116`, `FR-563`).
5. **Preservation of Working Functionality:**
   - **18 FRs** across Phase 6 are already **BUILT** in backend/tracker (e.g., `FR-048, FR-050, FR-056, FR-057, FR-059, FR-064, FR-109, FR-154, FR-176, FR-550–FR-553, FR-1000, FR-1050`). No schema or workflow changes may break these without automated regression coverage (PRD A4 Guardrail 1).

---

## 2. Module & Submodule Counts & Hierarchy

### 2.1 Phase 6 Summary Counts

| Phase Section | FRD Module | Submodules | Total FRs (Spec) | R1 | R1.1 | R2 | Backlog | Built | Partial | Not Built |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **6.1 Onboarding, Pre-boarding & Probation** | **F** | 9 | 36 | 19 | 4 | 13 | 0 | 6 | 23 | 7 |
| **6.2 Employee Lifecycle** | **B** *(Spec subset)* | 4 | 9 *(20 in Tracker)* | 6 *(9)* | 0 | 3 *(11)* | 0 | 0 *(2)* | 7 *(7)* | 2 *(11)* |
| **6.3 Asset Management** | **U** *(of N–U)* | 3 | 9 | 4 | 0 | 5 | 0 | 1 | 3 | 5 |
| **6.4 Offboarding & Exit** | **O** | 7 | 30 | 20 | 0 | 0 | 10 | 4 | 15 | 11 |
| **Phase 6 Total (Spec Scope)** | **F, B, U, O** | **23** | **84** | **49** | **4** | **21** | **10** | **11** | **48** | **25** |

*(Note: Including the 11 additional Module B foundation/directory FRs from the Master Plan/Tracker brings the full F+B+U+O inventory to **95 FRs**.)*

### 2.2 Complete Hierarchy & FR Mapping

- **6.1 Onboarding, Pre-boarding and Probation (Module F — 9 Submodules, 36 FRs)**
  - `6.1.1` Candidate links and portal wording: `FR-111` (R1, Partial), `FR-112` (R1, Partial)
  - `6.1.2` Salary negotiation and compensation ledger: `FR-108` (R1, Partial), `FR-109` (R1, Built), `FR-110` (R2, Partial), `FR-550` (R1, Built)
  - `6.1.3` Offer management and e-signature: `FR-043` (R1, Partial), `FR-044` (R1, Partial), `FR-136` (R1, Partial), `FR-553` (R1, Built), `FR-554` (R2, Partial), `FR-555` (R2, Not Built)
  - `6.1.4` Resignation and background verification: `FR-113` (R1.1, Partial), `FR-045` (R1, Partial), `FR-116` (R1.1, Partial), `FR-551` (R1, Built), `FR-552` (R1, Built)
  - `6.1.5` Pre-joining preparation and data capture: `FR-046` (R1, Partial), `FR-048` (R1, Built), `FR-114` (R1, Partial), `FR-556` (R2, Partial), `FR-559` (R2, Partial), `FR-560` (R2, Not Built), `FR-563` (R2, Partial), `FR-564` (R2, Not Built), `FR-565` (R2, Not Built)
  - `6.1.6` IT provisioning and readiness: `FR-047` (R1.1, Partial), `FR-117` (R1, Partial)
  - `6.1.7` Day One and onboarding tasks: `FR-049` (R1.1, Partial), `FR-557` (R2, Partial), `FR-558` (R2, Not Built), `FR-562` (R2, Not Built)
  - `6.1.8` Recruitment-to-joining progress tracker: `FR-050` (R1, Built)
  - `6.1.9` Probation monitoring and outcome: `FR-051` (R1, Partial), `FR-052` (R1, Partial), `FR-561` (R2, Partial)

- **6.2 Employee Lifecycle (Module B — 4 Submodules, 9 Spec FRs / 20 Tracker FRs)**
  - `6.2.1` Transfers, promotions, rehire and reorganisation: `FR-188` (R1, Partial), `FR-362` (R2, Not Built)
  - `6.2.2` Profile changes, history and employment settings: `FR-135` (R1, Partial), `FR-356` (R2, Not Built), `FR-354` (R2, Not Built)
  - `6.2.3` Policy acknowledgement and core HR records: `FR-133` (R1, Partial), `FR-175` (R1, Partial)
  - `6.2.4` Employee relations and communication: `FR-360` (R1, Partial), `FR-359` (R1, Partial)
  - *Additional Module B FRs in Tracker (Foundation / R2):* `FR-154` (R1, Built), `FR-176` (R1, Built), `FR-177` (R1, Partial), `FR-350` (R2, Not Built), `FR-351` (R2, Not Built), `FR-352` (R2, Not Built), `FR-353` (R2, Not Built), `FR-355` (R2, Not Built), `FR-357` (R2, Not Built), `FR-358` (R2, Not Built), `FR-361` (R2, Partial)

- **6.3 Asset Management (Module U of N–U — 3 Submodules, 9 FRs)**
  - `6.3.1` Asset register and lifecycle: `FR-148` (R1, Partial), `FR-1051` (R2, Not Built), `FR-1052` (R1, Partial), `FR-1053` (R2, Not Built), `FR-1057` (R2, Not Built)
  - `6.3.2` Asset requests, allocation and audit: `FR-1050` (R1, Built), `FR-1054` (R2, Not Built), `FR-1055` (R2, Not Built)
  - `6.3.3` Loss and damage recovery: `FR-1056` (R1, Partial)

- **6.4 Offboarding and Exit (Module O — 7 Submodules, 30 FRs)**
  - `6.4.1` Exit initiation, notice and last working day: `FR-053` (R1, Partial), `FR-054` (R1, Partial), `FR-129` (R1, Partial), `FR-130` (R1, Partial), `FR-1003` (Backlog, Not Built), `FR-1004` (Backlog, Partial), `FR-1005` (Backlog, Not Built)
  - `6.4.2` Retention and backfill: `FR-055` (R1, Partial), `FR-094` (R1, Partial)
  - `6.4.3` Clearance gates (handover, assets, access, no-dues): `FR-056` (R1, Built), `FR-057` (R1, Built), `FR-058` (R1, Partial), `FR-131` (R1, Partial), `FR-134` (R1, Not Built), `FR-1002` (Backlog, Not Built)
  - `6.4.4` Exit interview and attrition reasons: `FR-059` (R1, Partial), `FR-1000` (R1, Built), `FR-1001` (Backlog, Partial), `FR-1006` (Backlog, Not Built)
  - `6.4.5` Final settlement and disputes: `FR-060` (R1, Partial), `FR-061` (R1, Partial), `FR-1007` (Backlog, Not Built), `FR-1008` (Backlog, Not Built), `FR-1009` (Backlog, Not Built)
  - `6.4.6` Exit documents, communication and governance: `FR-062` (R1, Partial), `FR-063` (R1, Partial), `FR-064` (R1, Built), `FR-1010` (Backlog, Not Built)
  - `6.4.7` Ex-employee portal and data deletion: `FR-065` (R1, Partial), `FR-066` (R1, Partial)

---

## 3. Brand Guidelines, Design Tokens & UI/UX Standards

All Phase 6 web screens and candidate/ex-employee portals must strictly use shared primitives (`src/components/ui`) and CSS tokens (`src/styles/tokens.css` / `src/app/globals.css`)—no raw hex values or ad-hoc pixel spacing.

### 3.1 Colour Tokens & WCAG AA Contrast Rule (X-233 & `design 2.md`)
- **Primary Brand Teal:** `--brand-primary: #009197` (Light) / `#3FC1C6` (Dark). Retired `#00a0b3` must be completely removed.
- **AA Contrast Guardrail:** White text on `#009197` is `3.82:1` (fails AA `4.5:1` for normal text). Therefore, `#009197` is used for icons, focus rings, large headings (`≥ 18.66px` bold), and progress bars, while **all filled primary buttons and links** use `--action-bg: #00767B` (`5.42:1`, or `600 #037d86` / `700 #05646f` from `design 2.md`).
- **Secondary / Tertiary / Semantic Tokens:**
  - `--secondary`: `#17324D` (Navy emphasis) / `#FF9800`–`#E65100` (chart/badge accents)
  - `--ai-accent`: `#6941C6` (Light) / `#B69CF6` (Dark) — strictly for AI badges (`FR-096`), AI draft offers/letters, and AI probation risk cards.
  - `--success`: `#17703F` on `#E8F5EE` (Approved, Accepted, Cleared, Confirmed)
  - `--warning`: `#8A5300` on `#FFF4E0` (Pending, HR Review Needed, Hold, Expiring Link)
  - `--danger`: `#B42318` on `#FDECEA` (Rejected, Failed, Revoked, Lapsed, Breached)
  - `--info`: `#1D5FBF` on `#EAF1FC` (In Progress, Sent, Under Review)
  - Neutrals: `--canvas: #F6F8F9`, `--surface: #FFFFFF`, `--text: #17232B`, `--text-muted: #4F5E68`, `--border: #D5DEE2`, `--border-control: #74858F`.

### 3.2 Typography, Spacing, Layout & Iconography
- **Typeface:** **Poppins** (Brand Guidelines §02) with **Noto Sans** fallback for the 13 supported languages (including Arabic RTL, Devanagari, Gujarati, Tamil, SC/TC).
  - Scale: `H1` 32/40 Bold · `H2` 24/32 SemiBold · `H3` 20/28 SemiBold · `H4` 18/26 Medium · `Body 1` 16/24 Regular (portals/mobile web) · `Body 2` 14/20 Regular (desktop tables/forms) · `Caption` 12/16 Regular. Tabular numerals (`tabular-nums`) on all salary, CTC, FnF, depreciation, and day-count cells.
- **Spacing & Grid:** 8px vertical rhythm on a 4px base (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`), radii `4px` (chips/inputs), `8px` (cards/buttons), `12px` (dialogs), `full` (status pills). Touch targets `≥ 44px`; desktop shell `248px` sidebar (`64px` collapsed), `56px` top bar, max content `1440px`; tables stack into cards below `768px`.
- **Iconography:** Minimal outline set, `1.75px` stroke, rounded caps (`Brand Guidelines.pdf` §06).
- **Mandatory Screen States:** Every screen must implement **Skeleton**, **Empty (with CTA)**, **Error (with retry + request ID)**, **Permission Denied (neutral "not found" for cross-tenant/scope)**, and **Success**, plus **LTR/RTL mirroring** and **keyboard/screen-reader WCAG 2.1 AA**.

---

## 4. Phase 6 Implementation Plan by Module

### 4.1 Module 6.1 — Onboarding, Pre-boarding and Probation (Module F)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Candidate Pre-Negotiation Portal** (`/portal/pre-negotiation/:token`) | Token-gated wizard, OTP challenge, celebratory banner (`FR-112`), country-filtered doc slots (`FR-109`), bank-submit-only form (`FR-114`), friendly expiry/invalid state (`FR-111`) | `FR-109, FR-111, FR-112, FR-114` |
| **HR Salary Negotiation Workspace** | Split view: Benchmark panel (Band Min/Mid/Max, Internal Parity ≥5 cohort rule, AI range) + immutable round ledger + Lock & Exception routing modal | `FR-108, FR-550` |
| **Offer Management & E-Sign Drawer** | AI offer drafter (`--ai-accent` badge), allowlisted placeholders, attachment pack, 7-day validity timeline, e-sign envelope (`Mode 1`/`Mode 2`) | `FR-043, FR-044, FR-136, FR-553, FR-554, FR-555` |
| **Resignation & BGV Verification Console** | Candidate resignation status form (`FR-113`), BGV checklist per check/employer, direct employer 7-day no-login form, HR Review Needed / second-approver override modal | `FR-113, FR-045, FR-116, FR-551, FR-552` |
| **Pre-Joining & Readiness Board** | Pre-boarding checklist (`FR-559`), AI prep topics (`FR-046`), IT provisioning console (`Start Onboard` gated on BGV, `FR-047`), single readiness step (`FR-117`), welcome kit (`FR-560`) | `FR-046, FR-047, FR-048, FR-114, FR-117, FR-559, FR-560` |
| **Day One & Progress Tracker** | Computed milestone timeline (`FR-050`), Day One arrival confirmation (`FR-049`), buddy assignment (`FR-558`), statutory India/US forms (`FR-564, FR-565`) | `FR-049, FR-050, FR-556, FR-557, FR-558, FR-562, FR-564, FR-565` |
| **Probation Monitoring & Outcome** | Employee/Manager check-in forms (server-stripped raw answers), HR-only AI risk panel, Confirm / Extend / Exit decision drawer | `FR-051, FR-052, FR-561` |

#### B. End-to-End Workflows & State Machines
1. **Selection → Offer → Acceptance:** `Final Selected` → Pre-negotiation docs (`FR-109`) → Negotiation ledger (`FR-108`) → Lock CTC (if > band max: HR Manager ≤10%, + CXO >10%, 1d reminder / 2d backup escalation) → Offer `Not Sent` → `Sent` (never lapses from inactivity, `FR-553`) → `Accepted` (timestamp + IP, immutable) / `Declined` (revokes links, prompts 2nd choice) / `Lapsed` (requires approved extension).
2. **BGV Gate & Provisioning:** `Accepted` → Unbundled BGV consent (`FR-044`, versioned `FR-552`) → Resignation verification (`FR-113` releases current-employer hold) → BGV (`Pending` → `Pending Resignation Confirmation` → `Sent` → `Completed` / `HR Review Needed` / `No Response` / `HR Override` with 2nd approver for Failed/Flagged) → `Start Onboard` (`FR-047` R1.1, idempotent per tool category) → Day One conversion on arrival (`FR-049` R1.1).
3. **Probation:** `Probation` → Scheduled check-ins (Day 15/30/60/90) → `Extended` (repeatable, capped at country-pack max) → `Confirmed` (triggers appraisal eligibility) or `Exited` (atomic transaction opening `FR-053` exit case).

#### C. Permissions & Validations
- **Access Rules:** Candidate sees only own portal; interviewers/peers never see negotiation (`FR-108`); BGV results restricted to dedicated `can_view_bgv_results` permission (default HR Manager only); raw probation answers stripped server-side so employee and manager never see each other's answers (`FR-051`).
- **Key Validations:** Link cap ≤30 days from issue, OTP on sensitive portal visits (`FR-111`); salary-history suppressed where prohibited by law (`FR-109`); bank details write-only for candidate (`FR-114 AC4`); file uploads ≤10 MB PDF/JPG/PNG + malware scan (`FR-026`); HMAC timestamp+body ≤5 min & 60/min rate limit on BGV callbacks (`FR-551`).

#### D. APIs & Background Jobs
- **Endpoints (`/api/v1/onboarding/` & `/api/v1/recruitment/`):**
  - `POST /candidate-links/{id}/extend|regenerate|revoke`
  - `GET/POST /negotiation/{candidate_id}/rounds`, `POST /negotiation/{candidate_id}/lock`
  - `POST /offers/{id}/prepare|send|accept|decline|hr-accept`
  - `POST /bgv/{id}/dispatch|override|vendor-callback`, `POST /resignation-verification/{token}`
  - `POST /provisioning/{candidate_id}/start-onboard`, `POST /probation/{employee_id}/check-ins|decide`
- **Jobs:** Daily link-expiry sweep, offer lapse reminders (48h/24h), resignation reminders, BGV day-3 reminder / day-5 escalation, pre-joining email sequence, Day-One 00:00 TZ task creator, probation 48h/72h check-in reminders, 180-day non-joiner erasure (`FR-563` R2).

#### E. Implementation Gaps ("Still to Build")
- **R1 Launch-Critical Gaps:**
  - `FR-111`: Per-link-type defaults (72h/7d/DOJ+7d), OTP on sensitive visits, 2-extension counter + HR Manager 3rd-extension rule, candidate "Request a new link" CTA + distinct "no longer valid" copy.
  - `FR-112`: 13-language prompt editor, desktop/mobile preview, RTL test coverage.
  - `FR-108`: Hide internal parity when cohort < 5; audit trail on exception approvals.
  - `FR-043 / FR-044 / FR-136`: 48h offer reminder; HR-entered signed-offer upload + candidate notice; Mode 1/2 mapping per doc type + OTP session for Mode 1.
  - `FR-045`: Second approver for Failed/Flagged/HR Review Needed override; HR-set fresher flag; direct-reply discrepancy → `HR Review Needed`; tenant-configurable 3d/5d chase windows.
  - `FR-114 / FR-117`: Conditional gender field (unlinked from EEO); single readiness step (RBAC, dept, cost centre, shift, leave, calendar) + role-specific additional uploads.
  - `FR-051 / FR-052`: Behaviour tests for partial analysis, 48h/72h reminders, server-side answer privacy; PDF confirmation letter (`SEP-G-12`).
- **R1.1 Gaps:** `FR-047` (External Access entry for non-API tools), `FR-049` (social wall welcome card, policy ack gate, 30-day check-in), `FR-113` (WhatsApp/SMS, 7-day pre-DOJ reconfirm, 5-day Not Initiated SLA → dropout risk), `FR-116` (10 configurable check types, country packages, 2nd India/US vendor adapter, FCRA pre-adverse/adverse, `BGV Verified` stamp, dedicated BGV permission).
- **R2 Gaps:** `FR-110` (comp call booking), `FR-554`–`FR-565` (offer versioning, revise/rescind, DOJ change approval & no-show, role task templates, buddy, welcome kit, grade probation policy/auto-confirm, onboarding analytics, 180d erasure, US I-9/W-4, India PF/ESI/UAN).

---

### 4.2 Module 6.2 — Employee Lifecycle (Module B)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Employee Profile & Self-Update** | Tabbed profile (Identity, Statutory masked `****1234`, Family/Nominees, Education, Career Timeline), side-by-side diff approval drawer | `FR-135, FR-175, FR-356` |
| **Mobility & Rehire Wizard** | Type selector, read-only Impact Preview card (calendar, currency, CTC, cost centre, approvals), approval chain tracker, "Returning employee detected" rehire modal with step-up | `FR-188` |
| **Bulk Reorganisation Console** *(R2)* | Population selector, before/after preview table, single-batch submit, pre-effective rollback | `FR-362` |
| **Policy Library & Compliance** | Policy publisher (audience, version, gating toggle), department compliance matrix, employee acknowledgement gate modal | `FR-133` |
| **Disciplinary & HR Mail Console** | Disciplinary action logger (Warning/Suspension/Dismissal, login-block toggle, withdraw-with-reason), HR ad-hoc/bulk email composer with variable preview | `FR-360, FR-359` |
| **Org & Settings** *(Foundation/R2)* | Departments, BUs, cost centres, locations/calendars, custom fields, worker types, probation/notice config | `FR-154, FR-176, FR-177, FR-350–355, FR-358, FR-361` |

#### B. End-to-End Workflows & State Machines
1. **Employment Status:** `Pre-joining` → `Probation` (default on creation) → `Confirmed` / `Notice Period` / `Long Leave` / `Suspended` / `Relieved` (with exit reason code) / `Rehired`. Direct edits rejected; driven only by owning workflows.
2. **Mobility (`FR-188`):** `Draft` → `Pending approval` (releasing mgr → receiving mgr → HR → finance/exec; 4-eyes rule: nobody decides two steps) → `Approved` → `Applied` (atomic snapshot on effective date) or `Cancelled` / `Rejected` / `Reverted` (secondments only) / `Failed`.
3. **Profile Change (`FR-135`):** `Pending` → `Approved` → `Applied` (deferred if payroll run open) or `Failed` / `Rejected` (reason required).
4. **Disciplinary (`FR-360`):** `Recorded` → `In effect` (company-local time; revokes sessions immediately) → `Ended` or `Withdrawn` (never hard-deleted). Dismissal opens `FR-053` involuntary exit.

#### C. Permissions & Validations
- **Scope:** Own / Team / Company / Tenant; cross-tenant returns `404 Not Found`. Reveal/export of encrypted statutory IDs requires sensitive-data right + step-up (`FR-326`).
- **Validations:** Nominee shares per scheme ≤100%; duplicate statutory ID in tenant refused; department cycle/cross-tenant parent refused; headcount budget check fail-closed (`FR-175`); rehire of active employee refused, "Not eligible for rehire" requires `rehire` right + reason (`OD-20`).

#### D. APIs & Background Jobs
- **Endpoints (`/api/v1/employee/`):**
  - `POST /mobility/{id}/preview|submit|approve|cancel|revert`, `POST /rehire/confirm`
  - `GET/POST /profile-requests`, `POST /policies/{id}/acknowledge`
  - `POST /disciplinary`, `POST /disciplinary/{id}/withdraw`, `POST /hr-mail/send`
- **Jobs:** Scheduler for due mobility apply, hourly disciplinary login-block sync, policy acknowledgement reminders, document expiry alerts (`90/30/15/7d`), daily work-experience recalculation, chunked HR email delivery + attachment cleanup.

#### E. Implementation Gaps ("Still to Build")
- **R1 Gaps:** `FR-133` (e-sign ack), `FR-135` (direct-edit default for email/address, OTP verify on sign-in ID change, approval for edu/family), `FR-175` (pre-fill prev employment from `FR-114`, BU/location/grade headcount match `BES-82`, "no headcount plan" flag, AI current-policy-only Q&A, mobile wallet feed `CMP-36`, letter from helpdesk/e-sign), `FR-188` (audit-trail test), `FR-359` (queued batch outcome report & 90d purge), `FR-360` (manual unblock survival, employee ack/respond, `SqalibleAuditLog` on disciplinary models, immediate session revocation).
- **R2 Gaps:** `FR-362` (bulk reorg), `FR-356` (field-change history), `FR-354` (effective-dated probation/notice config), plus `FR-350–353, 355, 357, 358, 361`.

---

### 4.3 Module 6.3 — Asset Management (Module U of N–U)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Asset Register & Detail** | Paginated table (stacking on `<768px`), depreciation schedule, decimal book value, maintenance log, append-only holder history | `FR-148` |
| **Asset Requests & Allocation** | Employee request form, manager/asset-manager approval queue (no self-approval), allocation & return condition modal | `FR-1050, FR-148, FR-1054` |
| **Bulk Asset Import** | CSV/XLSX upload, validation preview with line numbers, atomic valid-row commit, duplicate tracking-ID skip | `FR-1052` |
| **Exit Clearance & Recovery** | Exit asset return checklist (Healthy / Minor damage / Major damage / Missing), policy vs. replacement-cost cap, HR approval & employee notice | `FR-1056` |
| **R2 Asset Extensions** | QR label generator/scanner (`FR-1051`), Warranty/AMC alert rules (`FR-1053`), Physical audit variance view (`FR-1055`), Software licence seats (`FR-1057`) | `FR-1051, FR-1053–1055, FR-1057` |

#### B. End-to-End Workflows & State Machines
1. **Asset Lifecycle (`FR-148`):** `Available` ↔ `In use` (allocation/return) → `Not-Available` (unserviceable return) → `Disposed` (requires 2nd approver, method, and data-wipe confirmation for devices; `In use` cannot be disposed). *Planned:* `In Repair or Maintenance`, `Returned`, `Retired` transitions.
2. **Asset Request (`FR-1050`):** `Requested` → `Approved` / `Rejected` (reason required) / `Withdrawn` (by requester) → `Fulfilled` (on allocation).
3. **Exit Recovery (`FR-1056`):** Damaged/Missing return → Recovery line (capped at replacement cost / book value; unpriced flagged for HR) → HR approval + employee notice (right to object) → Posted once to FnF (idempotency key `asset + exit_case`).

#### C. Permissions & Validations
- **Roles:** Employee (own allocations & requests), Asset Manager (company/tenant register, maintenance, requests, recovery), Tenant Admin (config). Cross-tenant IDs return `404`.
- **Validations:** Decimal money end-to-end; WDV never below salvage value; no self-approval on requests; disposal of `In use` asset refused; duplicate `asset + exit_case` recovery posting refused.

#### D. APIs & Background Jobs
- **Endpoints (`/api/v1/assets/`):** `GET/POST /assets`, `POST /assets/{id}/allocate|return|dispose|maintenance`, `POST /assets/import`, `GET/POST /asset-requests/{id}/approve|reject|withdraw`, `GET /assets/depreciation-report`.
- **Jobs:** Monthly depreciation calculation, bulk import worker, R2 warranty/AMC expiry alerts.

#### E. Implementation Gaps ("Still to Build")
- **R1 Gaps:** `FR-148` (`In Repair or Maintenance` & `Returned` states, structured disposal method, `Retired` service), `FR-1052` (asset history entry on import, malformed file / concurrent import guards), `FR-1056` (behaviour test for clearance listing/return, HR approval + single-posting idempotency before FnF).
- **R2 Gaps:** `FR-1051` (QR labels), `FR-1053` (Warranty/AMC alerts), `FR-1054` (Allocation ack), `FR-1055` (Physical audit), `FR-1057` (Software licence seat tracking & exit reclaim).

---

### 4.4 Module 6.4 — Offboarding and Exit (Module O)

#### A. Screens & UI Components
| Screen / Surface | Key UI Pattern & Components | FR Coverage |
|---|---|---|
| **Resignation & Involuntary Exit** | Employee resignation form (pre-filled LWD, reason catalogue, letter) / HR involuntary exit modal (AI draft, hidden internal reason) | `FR-053, FR-129, FR-130, FR-1001, FR-1004` |
| **Retention & Backfill Panel** | Manager Retain (counter-offer) / Not Retain (redistribution) / Decide Later (24h/48h SLA), auto-backfill draft link | `FR-055, FR-094` |
| **Five-Gate Clearance Board** | Gate 1 KT (`FR-056`), Gate 2 Assets (`FR-057, FR-1056`), Gate 3 Access Inventory & Revocation (`FR-058, FR-131`), No-Dues (`FR-134`), Gate 4 Exit Interview (`FR-059, FR-1000`) | `FR-056–059, FR-131, FR-134, FR-1000` |
| **Final Settlement & Disputes** | Payroll detailed line-item editor (gratuity, leave encashment, notice buyout/PIL, recovery) + Finance totals-only release + Dispute resolution drawer | `FR-060, FR-061, FR-1007–1009` |
| **Governance Tracker & Exit Docs** | Read-only 9-step timeline + explicit HR Close action (`FR-064`), gated doc generator + HR-only rehire suitability (`FR-062`), scoped departure notice (`FR-063`) | `FR-062, FR-063, FR-064, FR-1010` |
| **Ex-Employee Portal & DSAR** | 15-min single-use personal-email magic link, AES-256 password-protected payslip PDFs (`OD-31`), dispute submission, DSAR deletion/export (`FR-066`) | `FR-065, FR-066` |

#### B. End-to-End Workflows & State Machines
1. **Resignation:** `requested` → `approved` / `rejected` / `withdrawn` (by employee while pending). HR can reverse `approved` → `requested` with mandatory reason.
2. **LWD Cascade (`FR-130`):** Submission day = Day 1. Default keeps calendar date on non-working days; optional workspace setting adjusts to Previous or Next Working Day (366-day cap; never past fixed-term end or HR-locked date). Waiver/LWD change atomically updates settlement, asset due dates, gate deadlines, and revocation schedule.
3. **Final Settlement (`FR-060`):** `Draft` → `Pending payroll review` (Payroll Admin edits with notes) → `Ready for release` → `Released` (Finance Approver on **total only**; strict P6 maker-checker separation) or `Disputed` (blocks release until Payroll resolves; post-release disputes create linked adjustments without reopening).
4. **Access Revocation (`FR-058, FR-131`):** Involuntary = immediate + session kill; Voluntary = end of LWD. 3 retries / 4h failure → manual IT task + security alert; Gate 3 stays locked until 100% revoked or HR override with reason.

#### C. Permissions & Validations
- **Separation of Duties:** Employee cannot self-verify KT (`FR-056`); Payroll preparer can **never** release FnF (`FR-060`, even if holding release permission); Finance never sees line-item breakdown or resolves disputes (`FR-061`); reason text and rehire suitability never sent to IT or peers (`FR-129`, `FR-062`).
- **Validations:** Single pending resignation per employee (DB unique constraint); password/API-key patterns rejected in access inventory (`FR-131`); 5-gate check enforced in document generation service (`FR-062`); ex-employee portal expires in 3 years (30d warning), 15-min idle timeout, 5-min OTP before payslip download (`FR-065`); legal hold overrides DSAR erasure (`FR-066`).

#### D. APIs & Background Jobs
- **Endpoints (`/api/v1/offboarding/` & `/api/v1/portal/ex-employee/`):**
  - `POST /resignations`, `POST /resignations/{id}/approve|reject|withdraw|reverse`
  - `POST /exits/{id}/retention|lwd-waiver|kt|access-revoke|no-dues|close`
  - `POST /exits/{id}/settlement/calculate|mark-ready|release|dispute|resolve-dispute`
  - `POST /exits/{id}/documents/generate`, `POST /dsar/requests`
- **Jobs:** Retention Decide-Later escalation (24h/48h), LWD 24h access warning (`FR-058`), automated API revocation sweep, FnF SLA alerts (day 25/30/45), 3-year portal expiry sweep, 30-day DSAR erasure worker.

#### E. Implementation Gaps ("Still to Build")
- **R1 Gaps:**
  - `FR-053 / FR-129 / FR-130`: `Under Retention Review` stage; reason redaction outside HR/manager (`notification_helpers.py:339-355`); designation/pack/probation notice sources & legal minimum floor; expected vs. approved LWD; dual approval on buyout/waiver; 14d/3d notice reminders; refuse waiver after settlement release (`FR-054`).
  - `FR-094`: Create backfill as **draft** (not `submit=True`), triggers A/C, prompt-only mode, auto-cancel on withdrawal/retention, `FR-100` match attachment.
  - `FR-058 / FR-131 / FR-134`: Google Workspace, Atlassian, Zoom & IdP/SSO revocation adapters; granted date/access level/vault ref/evidence note; employee-local TZ revocation + open session kill; **Departmental No-Dues (`FR-134` — NOT BUILT in R1)**.
  - `FR-059 / FR-060 / FR-061 / FR-062 / FR-063`: Exit interview scheduling/no-show/consent/5-rating form; encashable-only leave encashment + payroll-period salary to LWD (`CPS-10`) + single settlement total (`CPS-01`); personal-email dispute resolution after portal expiry; rehire suitability reason field + doc regeneration after dispute; opt-in wider departure broadcast.
  - `FR-065 / FR-066`: Ex-employee portal access/export/correction DSAR types; ex-employee role scoping; correction requests, tenant-configurable retention, and legal-hold check on export purge (`BES-28`).
- **Backlog Gaps (10 FRs):** `FR-1001–1010` (Reason taxonomy analytics, clearance templates, absconding, retirement/contract-end rules, RIF bulk exit, attrition reports, final pay in payroll run, US final paycheck/COBRA, India gratuity/PF forms, e-sign exit letters).

---

## 5. Phased Execution, Dependencies & Acceptance Gates

### 5.1 Recommended Execution Sequence (Preserving Built Features)
1. **Gate 0 (Regression & Tokens):** Lock automated PostgreSQL regression tests on all 11 BUILT Phase 6 FRs (`FR-048, 050, 056, 057, 064, 109, 154, 176, 550–553, 1000, 1050`); migrate web tokens to `#009197` / `#00767B` + Poppins.
2. **Wave 6A — Module B Core & Mobility (`FR-175, 135, 133, 188, 359, 360`):** Close R1 launch gaps (immediate session kill on disciplinary block, `SqalibleAuditLog`, headcount no-plan flag, mobility audit).
3. **Wave 6B — Module F Onboarding R1 (`FR-111, 108, 043–045, 114, 117, 136, 051, 052`):** Close link-expiry/OTP, BGV 2nd-approver override, answer privacy tests, and PDF confirmation letter.
4. **Wave 6C — Module U Assets R1 (`FR-148, 1052, 1056`):** Close repair/returned states, import history, and HR-approved single-post exit recovery.
5. **Wave 6D — Module O Offboarding R1 (`FR-053–066, 094, 129–131, 134`):** Build `FR-134` No-Dues, close FnF `CPS-01`/`CPS-10`, reason redaction, backfill draft, and DSAR legal-hold (`BES-28`).
6. **Wave 6E — R1.1 & R2 Extensions:** Deliver `FR-047, 049, 113, 116` in R1.1, followed by R2 (`FR-110, 554–565, 350–362, 1051–1057`) and Backlog (`FR-1001–1010`).

### 5.2 Phase 6 Acceptance Criteria (Go-Live Gate)
- [ ] All 49 R1 FRs across 6.1–6.4 pass backend PostgreSQL + frontend Playwright/Vitest acceptance tests with zero P0/P1 defects.
- [ ] 100% cross-tenant leak sweep passes (`404 Not Found` on all foreign IDs, candidate tokens, and ex-employee portal routes).
- [ ] Separation of duties verified: FnF maker ≠ checker, KT no self-verify, BGV Failed/Flagged override requires 2nd approver, probation raw answers stripped server-side.
- [ ] Design & accessibility conformance: `#00767B` AA buttons, Poppins/Noto Sans, `<768px` card stacking, LTR/RTL, WCAG 2.1 AA.
- [ ] All 11 BUILT FRs pass regression without behaviour drift.
