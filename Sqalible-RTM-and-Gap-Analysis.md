# Sqalible HRMS — Source Index, Conflict & Gap Analysis & Requirement Traceability Matrix (RTM)

**Prepared:** 12 December 2026  
**Baseline:** Approved FRD v3.0 (OD-35, 25 Nov 2026), 27 Nov 2026 Audit, 28 Nov 2026 Market Update (`X-228`), Decision Log up to `X-252`, `Sqalible_HRMS_Implementation_Plan.md`  
**Precedence Rule (`X-171`):** Latest Owner Decisions → v3.0 BRD (business intent) → v3.0 FRD (acceptance criteria). Tenant isolation is never overridden.  
**Status:** Architecture, Gap Analysis & RTM Deliverable (No new implementation started in this step).

---

## 1. Authoritative Source Index

| Category | Document / Artifact | Path | Role & Authority |
|---|---|---|---|
| **Master Plans** | `Sqalible_HRMS_Implementation_Plan.md` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\Sqalible_HRMS_Implementation_Plan.md` | Batch 0–4 execution order, 73 comparison rows, 462-FR audited register, gates |
| | `Sqalible HRMS Implementation Plan.md` | `c:\Users\kombee\Downloads\Sqalible HRMS Implementation Plan.md` | Master 21-module architecture, design tokens, workflows, Appendix A/B/C |
| | `Phase_06_Implementation_Plan.md` | `c:\Users\kombee\Downloads\Phase_06_Implementation_Plan.md` | Phase 6 (Modules F, B, O) work packages & release split |
| **BRD v3.0** | `00_INDEX.md` – `05_NFR_RISKS_KPIS_ACCEPTANCE.md` | `c:\Users\kombee\Downloads\requirements (1)\requirements\v3\BRD\` | Business requirements (`BR-001`–`BR-205`), roles, processes, KPIs, 18 go-live gates |
| **PRD v3.0** | `00_INDEX.md` – `04_UX_RELEASE_METRICS.md` | `c:\Users\kombee\Downloads\requirements (1)\requirements\v3\PRD\` | Personas, journeys (`J1`–`J15`), packaging (`Standard/Pro/Enterprise`), guardrails |
| **FRD v3.0** | `MOD_A1.md` – `MOD_X.md`, `P1`, `P3A`, `P3B`, `P4`, `P5`, `GLOSSARY.md` | `c:\Users\kombee\Downloads\requirements (1)\requirements\v3\FRD\` | 21 modules, 462 audited FRs, 632 total index blocks, `NFR-150`–`NFR-199` |
| | `Sqalible Phase 6 and 7 Requirement Specifications.md` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\Sqalible Phase 6 and 7 Requirement Specifications.md` | Consolidated Phase 6 (6.1–6.4) & Phase 7 (7.1–7.6) FRD Part A + Part B annex |
| **Decisions** | `17_DECISION_LOG.md` | `c:\Users\kombee\Downloads\requirements (1)\requirements\decisions\17_DECISION_LOG.md` | Owner decisions (`D-01`..`D-21`, `OD-01`..`OD-42`, `X-171`..`X-252`) |
| **Spreadsheets** | `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\Sqalible_All_Modules_Major_Old_vs_New (1).xlsx` | 10 phases, 53 module groups, 73 v2.2→v3.0 deltas |
| | `Sqalible_Complete_Product_Delivery_GoLive_Tracker_v4_Market_Scope (1) 1 (1).xlsx` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\Sqalible_Complete_Product_Delivery_GoLive_Tracker_v4_Market_Scope (1) 1 (1).xlsx` | 22-tab delivery tracker (462 FRs, BE/FE/UI/QA/Mobile/DevOps, 18 gates, 33 decisions) |
| **Design & Brand** | `Brand Guidelines.pdf` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\Brand Guidelines.pdf` | Poppins typography, 8px grid, 1.75px outline icons, buttons, badges, alerts, AI UI |
| | `design 2.md` | `c:\Users\kombee\Downloads\requirements (1)\__MACOSX\design 2.md` | `#009197` primary (`X-233`), AA contrast rule (600+ for text), typography scale |
| **Figma** | `Horilla-HRMS` (`fileKey: XNixZTwIutxoXLg4gZNuGg`, page `6239:349184`) | Cataloged in `scratch/figma_catalog.json` | 519 frames across 62 screen/component groups |
| **Existing Repo** | Frontend (`src/`) + Backend (`server/`) | `c:\Users\kombee\Downloads\Kamyabali-Saturday-Session -12-12-2026-\` | React 19 + TS + Vite 6 + Tailwind v4 + Node.js `/api/v1` + `sqalible-db.json` |

---

## 2. Identified Conflicts, Ambiguities & Release Boundaries

| # | Area | Conflicting / Ambiguous Sources | Authoritative Resolution (`X-171`) |
|---|---|---|---|
| **C1** | **FR Total Scope** | Audited module register = **462 FRs** (48 Built, 263 Partial, 151 Not Built); FRD index = **632 blocks** | 462 is the module FR set; 632 includes cross-cutting P1/P3/P4/P5 blocks (`NFR-150..199`, etc.). Track both. |
| **C2** | **Onboarding Automation Split** | Older plan had `FR-047, FR-049, FR-113, FR-116, FR-110` in R1 | Per `OD-38`: `FR-047, 049, 113, 116` = **R1.1**; `FR-110, 554–565` = **R2**. R1 uses manual IT handoffs. |
| **C3** | **Performance AI & Heatmap Release** | Index/Tracker lists `FR-075, FR-161, FR-164, FR-187` as **R1**; FRD Part A detail marks them **R2 (`planned`)** | Do not silently promote; keep behind AI/feature switches until owner reconciles R1 vs R2. |
| **C4** | **Learning Scope (`FR-163`)** | Index lists **R1**; `OD-37` splits **Training Record = R1.1**, **External LMS Connector & AI = R2** | Native LMS authoring, content hosting, SCORM/xAPI player & internal catalogue are **permanently out of scope**. |
| **C5** | **AU/NZ Native Payroll** | Product Overview lists AU/NZ under **R1.1**; Owner Decision `X-228` (28 Nov 2026) moves native AU/NZ payroll to **R1** | Follow `X-228` (R1 scope), gated behind `FR-192` 5-part market readiness evidence. |
| **C6** | **Brand Colour & Contrast** | `Brand Guidelines.pdf` OCR vs visual swatch vs `design 2.md` (`#009197`); white on `#009197` = `3.82:1` (fails AA) | Primary brand = `#009197` (`X-233`); normal-text primary buttons/links use `#00767B` (`5.42:1` AA) or `600/700` (`#037d86`/`#05646f`). |
| **C7** | **API Latency Target** | `OD-42` targets **≤ 500 ms** p95; `NFR-175` sets **≤ 2.0 s** ceiling | Plan/alert at 500 ms; fail build/load gate above 2.0 s. |
| **C8** | **Mobile Companions & Partner Frames** | Mobile GA is **14 Jan 2027** (`FR-201`), but Mobile FRD v1.2 & Partner Figma (`P-xx`, `K-xx`) are external to the zip; `FR-225–228` tagged R1 Not Built | Confirm Mobile `M-01..M-56` GA cut-off & obtain Partner Figma frames before PP-1 UI. |
| **C9** | **Module Grouping Differences** | `Phase 6–7 Spec` puts `FR-191` in `7.5.1` and `FR-148/1050–1057` in `6.3`; Tracker puts `FR-191` in `G` and Assets in `N–U` | Preserve FRD IDs (`FR-xxx`) as canonical; map cleanly in both UI navigation and RTM. |

---

## 3. Existing Repository Inventory vs. Production Implementation Gaps

### 3.1 What Exists in This Workspace Today
- **Frontend (`src/`):** React 19 + TypeScript + Vite 6 + Tailwind v4 with `Brand Guidelines` / `X-233` tokens (`tokens.css`), `AppShell.tsx` (matching uploaded Figma sidebar), `Primitives.tsx`, `HrmsStore.tsx`, `LoginScreen.tsx`, `OverviewScreen.tsx`, `ChecklistScreen.tsx`, `AuditScreen.tsx`, and 14 domain screens covering all 21 module groups (`A1`–`X`).
- **Backend (`server/`):** Lightweight Node.js REST server (`server/index.mjs` on `:4000`, proxied at `/api/v1`) with JSON file persistence (`sqalible-db.json`), RFC 9457 `problem+json` errors, and 8 passing API integration tests (`api.test.mjs` + `phase6.test.mjs`).

### 3.2 Critical Gaps Between Current Workspace & Full Production Readiness (`Sqalible_HRMS_Implementation_Plan.md`)
1. **Stack & Database Gap:** Production target in `Sqalible_HRMS_Implementation_Plan.md` / Master Plan is **Django/Python + PostgreSQL with Row-Level Security (RLS)** (`platform_core`, `employee`, `attendance`, `payroll`, `recruitment`, `report`, `notifications`, `sqalible_api`). The current workspace is a **React + Node.js JSON-persisted prototype** — PostgreSQL RLS, Alembic/Django migrations, Celery/Beat background schedulers, and Redis caching are not present here.
2. **Real Third-Party Integrations (Simulated/Stubbed Locally):**
   - **Identity/SSO:** SAML, OIDC, SCIM, LDAP (`FR-150`, `FR-181`)
   - **BGV & E-Sign:** SpringVerify + 2nd India/US vendor, FCRA adverse-action notices (`FR-116`), qualified Mode 2 e-sign (`FR-136`)
   - **Biometrics & Devices:** Server-side 1:1 facial vector matching (`SEP-G-22`), hardware polling for ZKTeco/Matrix/Dahua (`FR-600`), offline device-key rotation (`BES-98/100/101`)
   - **Payroll Statutory Engines:** India TDS/Form 16/24Q/PF/ESI (`FR-195`), AU/NZ/UAE/US engines + `FR-192` 50-payslip legal sign-off
   - **Comms & ERP:** DLT SMS/WhatsApp (`FR-180`), Xoxoday Plum (`FR-185`, `D-17`), Zoho/QBO/Xero/Tally XML (`FR-170`), M365/Google/Slack/Zoom provisioning & revocation (`FR-047`, `FR-058`, `FR-131`)
3. **Backend-Only & Cross-Cutting Gaps:**
   - **Security/Privacy:** Envelope encryption (`FR-325` per-tenant KMS), malware scanner fail-closed (`FR-026`), AES-256 PDF payslip generation (`OD-31`), DPDP/GDPR/CCPA automated DSAR export & legal-hold purge (`FR-066`, `BES-28`), and real cross-tenant leak test suite (`NFR-152`).
   - **Frontend Missing States & Tests:** Several screens in the current prototype use in-memory `HrmsStore` state rather than `/api/v1` persistence, and Playwright E2E / WCAG 2.1 AA automated accessibility + RTL visual regression suites are not yet configured.

---

## 4. Requirement Traceability Matrix (RTM — All 21 Modules, 462 FRs, BRD & NFRs)

### 4.1 Module-Level RTM (`A1`–`X`)

| Mod | Module Name | Master Release Split (R1 / R1.1 / R2 / Bklg / Fut / OOS) | Historical Audit (B / P / N) | Current Workspace Screen & API | Key Gaps to Production Closeout |
|---|---|---|---|---|---|
| **A1** | Platform Foundation & Tenancy (27 FRs) | 19 R1 · 8 Bklg | 0 B · 22 P · 5 N | `PlatformSecurityScreen.tsx` + `/api/v1/platform/api-keys` | Tenant signup wizard (`FR-002`), plan-module API gating (`BES-92`), custom domain TLS (`FR-303`), purge (`FR-302`) |
| **A2** | Security, Governance & Architecture (22 FRs) | 16 R1 · 6 Bklg | 2 B · 16 P · 4 N | `PlatformSecurityScreen.tsx`, `AuditScreen.tsx`, `LoginScreen.tsx` | PostgreSQL RLS, per-tenant KMS (`FR-325`), SSO/SCIM/LDAP (`FR-150/181`), SIEM (`FR-328`), step-up 5m token (`FR-326`) |
| **B** | Organisation & Core HR (20 FRs) | 9 R1 · 11 R2 | 2 B · 7 P · 11 N | `LifecycleScreen.tsx` | BU/loc/grade headcount match (`BES-82`), immediate session kill (`FR-360`), queued HR mail outcomes (`FR-359`), R2 `FR-350–362` |
| **C** | Hiring Requisition & Approval (31 FRs) | 16 R1 · 15 Bklg | 0 B · 19 P · 12 N | `HiringScreen.tsx` + `/api/v1/hiring/requisitions` | Append-only DB guard (`FR-402`), rev/resubmit snapshots (`FR-401`), location holiday SLA (`FR-017`), country burden rate (`FR-095`) |
| **D** | Sourcing & AI Screening (28 FRs) | 18 R1 · 2 R1.1 · 6 R2 · 1 Bklg · 1 Merged | 1 B · 21 P · 6 N | `HiringScreen.tsx` | Malware scan (`FR-026`), OCR threshold (`FR-028`), bias drift (`FR-029`), voice CTC suppression (`FR-030`), R1.1 `FR-451/454` |
| **E** | Interviews & Selection (31 FRs) | 20 R1 · 4 R1.1 · 6 R2 · 1 Merged | 2 B · 24 P · 5 N | `HiringScreen.tsx` | +1 level redirect check (`FR-101/509`), 72h self-schedule (`FR-035`), Teams/Meet/Zoom OAuth (`FR-132/137`), R1.1 `FR-500–502/507` |
| **F** | Offer, Pre-boarding, Onboarding & Probation (36 FRs) | 19 R1 · 4 R1.1 · 13 R2 | 6 B · 23 P · 7 N | `OnboardingScreen.tsx` + `/api/v1/onboarding/...` | `FR-111` per-type expiry & OTP, `FR-045` 2nd approver, `FR-051` answer privacy tests, `FR-052` PDF (`SEP-G-12`), R1.1 `FR-047/049/113/116` |
| **G** | Time, Attendance, Shifts & Leave (24 FRs) | 19 R1 · 3 R1.1 · 1 R2 · 1 Bklg | 11 B · 9 P · 4 N | `AttendanceScreen.tsx` | Server-side face verdict (`SEP-G-22`), offline key/locked-period (`BES-98/100/101`), 3-strike rule (`FR-158`), FE ledger (`FR-157`), R1.1 `FR-614–616` |
| **H** | Performance Management & PIP (26 FRs) | 20 R1* · 6 Bklg *(see Conflict C3)* | 5 B · 12 P · 9 N | `PerformanceScreen.tsx` | Unify form engine (`FR-118`), C-09 goal ratings (`FR-119`), 1:1 private route (`BES-43`), PIP sign-off/ack (`FR-091`), gate `FR-075/164/186/187` |
| **I** | Compensation & Benefits (37 FRs) | 18 R1 · 19 Bklg | 3 B · 15 P · 19 N | `CompPayrollExpensesScreen.tsx` | Bulk grid columns (`FR-125`), Finance salary-drawer block (`FR-128`), payslip premium deduction test (`FR-146`), 19 Backlog items |
| **J** | Payroll & Statutory (16 FRs) | 9 R1 · 7 Bklg | 1 B · 8 P · 7 N | `CompPayrollExpensesScreen.tsx` + `/api/v1/payroll/...` | Country pack notice (`FR-088`), India TDS/Form 16/qualified sign (`FR-195`), AU/NZ engines (`X-228`), NACHA query budget (`DEF-J-23`) |
| **K** | Expenses & Travel (14 FRs) | 7 R1 · 7 Bklg | 1 B · 7 P · 6 N | `CompPayrollExpensesScreen.tsx` + `/api/v1/expenses/...` | Dept Head breach step (`DEF-K-13`), OCR low-confidence highlight (`FR-168`), Tally/NetSuite/SAP tests (`FR-170`), Backlog `FR-800–806` |
| **L–M** | Engagement, Rewards, Skills & Learning (16 FRs) | 10 R1* · 6 R2 *(see Conflicts C3/C4)* | 0 B · 9 P · 7 N | `EngagementScreen.tsx`, `SkillsScreen.tsx` | Moderation/opt-in (`FR-171`), score explanation (`FR-073`), Xoxoday Plum (`D-17`), 12m expiry (`FR-185`), `FR-163` R1.1/R2 split |
| **N–U** | Helpdesk & Asset Management (22 FRs) | 10 R1 · 12 R2 | 3 B · 7 P · 12 N | `HelpdeskScreen.tsx`, `AssetsScreen.tsx` | `FR-071` PIN gate + AI audit fail-closed, `FR-174` ageing/routing, `FR-955` reopen reason, `FR-148/1056` states & HR recovery approval |
| **O** | Exit & Offboarding (30 FRs) | 20 R1 · 10 Bklg | 4 B · 15 P · 11 N | `OffboardingScreen.tsx` + `/api/v1/offboarding/...` | `FR-134` No-Dues (Not Built), `FR-060` `CPS-01/CPS-10`, `FR-094` draft backfill, `FR-129` reason redaction, `FR-066` legal-hold (`BES-28`) |
| **P** | Workflow, Approvals & Notifications (9 FRs) | 6 R1 · 3 Bklg | 0 B · 6 P · 3 N | `WorkflowAnalyticsScreen.tsx` | Multi-level manager chain tests (`FR-183`), full channel/language matrix (`FR-190`), WhatsApp candidate reminders (`BES-49`) |
| **Q** | AI Intelligence Layer (14 FRs) | 12 R1 · 2 Bklg | 0 B · 13 P · 1 N | `AiIntelligenceScreen.tsx` | Role-scope Ask HR matrix (`FR-068`), no-policy refusal (`FR-069`), sick-leave opt-in (`FR-074`), FR-076→FR-203 wiring |
| **R–S** | Analytics, Public API & MCP (16 FRs) | 7 R1 · 9 Bklg | 3 B · 4 P · 9 N | `WorkflowAnalyticsScreen.tsx` | Role/dept report sharing (`RPT-20`), MCP confirmation token (`FR-179`), Developer portal key rotation E2E (`FR-198`) |
| **T** | Mobile Backend Contracts (6 FRs) | 6 R1 | 1 B · 1 P · 4 N | `MobilePartnerScreen.tsx` | Mobile GA **14 Jan 2027** contracts (`FR-201`), plus `FR-225–228` (R1 Not Built — build or flag off) |
| **V–W** | Timesheets, Projects & Resourcing (15 FRs) | 5 R1 · 6 Bklg · 2 Fut · 2 OOS | 4 B · 7 P · 4 N | `ProjectsScreen.tsx` | Time-phased forecast & PM alerts (`FR-203`), per-team bench & ageing (`FR-199`), partial hour adjust (`FR-191`) |
| **X** | Recruitment Partner Portal (25 FRs) | 20 PP-1 (R1.1) · 1 R2 · 4 Fut | 0 B · 10 P · 15 N | `MobilePartnerScreen.tsx` | Separate PP-1 front end (`FR-205`), partner registration/MFA (`FR-206/207`), release/180d dup/fees/warranty (`FR-208–224`) |

### 4.2 Cross-Cutting BRD & NFR Traceability Summary
- **BRD (`BR-001`–`BR-205`):** Covered across Modules `A1`–`X`, 18 Go-Live Gates (`PRODUCT GO-LIVE GATES`), and `BR-203` KPIs.
- **NFRs (`NFR-150`–`NFR-199`):** Security (`NFR-150..162` MFA, RLS, KMS, Vault, Audit, Pen-test), Privacy/Statutory (`NFR-163..172` GDPR, DPDP, CCPA, India Labour Codes, EU Pay Transparency, EU AI Act), Accessibility (`NFR-173` WCAG 2.1 AA), Performance/SLAs (`NFR-175..187` LCP ≤2.5s, API p95 ≤500ms/2.0s, 99.9% uptime, RPO ≤15m, RTO ≤4h), Reliability/Edge Cases (`NFR-188..199` RFC 9457, idempotency, circuit breaking, upload scanning).
