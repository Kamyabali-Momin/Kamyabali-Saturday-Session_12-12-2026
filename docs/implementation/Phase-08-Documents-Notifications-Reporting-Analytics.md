# Phase 8 Implementation Plan — Document Management, Notification Centre & Reporting/Analytics

**Document Path:** `docs/implementation/Phase-08-Documents-Notifications-Reporting-Analytics.md`  
**Phase Scope:** 3 Module Groups (3 Comparison Rows `R64`–`R66` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `B/F` (`FR-175`, `FR-136`), `P` (`FR-1100`, `FR-190`), `R` (`FR-1200`–`FR-1205`), `A2` (`FR-326`, `FR-316`)  
**BRD References:** `BR-121`–`BR-128`, `BR-196`–`BR-205`  
**PRD References:** Epics `E-11`, `E-18`, Personas: Employee, Manager, HRBP, Finance, Tenant Admin  
**Release Boundaries:** **R1** (Document repository + versions + e-sign + step-up reveal/export, Personal notification inbox + read/unread/clear + deep link only, Allowlisted governed reports/datasets/fields/aggregations), **Backlog** (`FR-1200`–`FR-1203`, `FR-1205` multi-measure cross-tab, cell drilldown, saved folders/widgets, EEO-1)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 8.1 | **Document Management** | Versioned Employee Document Repository, Shared E-Sign Flow, Step-Up Protected Sensitive Reveals & Personal/Pay Exports | `FR-175`, `FR-136`, `FR-326`, `FR-316` | **R1** |
| 8.2 | **Employee Notification Centre** | Personal Inbox (Read/Unread/Clear/Bulk Actions), Linked Source Deep-Links, Notification Preferences (No Direct Sensitive Approval) | `FR-1100`, `FR-190` | **R1** |
| 8.3 | **Reporting & Analytics** | Allowlisted Governed Catalogue (Datasets, Fields & Aggregations with Release Gates); Multi-Measure Cross-Tab, Cell Drilldown, Saved Folders/Widgets & EEO-1 | `FR-1204`, `RPT-20` (R1); `FR-1200`–`FR-1203`, `FR-1205` (Backlog) | **R1 + Backlog** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee** | `My Profile → Documents` | Personal Document Vault | View versioned docs, e-sign pending docs, export personal/pay docs via 5-min step-up |
| **All Users** | `Topbar → Notifications` | Personal Notification Centre | Read/unread/clear/bulk-mark notifications, click deep-link to signed-in source item |
| **HRBP / Finance / Admin** | `Analytics → Governed Reports` | Governed Report Catalogue | Run allowlisted role/dept reports, view restricted field/aggregation notices |
| **HR / Analytics Admin** *(Backlog)* | `Analytics → Advanced Builder` | Cross-Tab & Saved Widgets *(Gated)* | Multi-measure cross-tab, cell drilldown, EEO-1 (`FR-1200..1203/1205` Backlog) |

---

## 3. Fields, Tables, Filters & Actions

- **Document Vault (`FR-175`, `FR-136`, `FR-326`):** `doc_id`, `employee_id`, `category`, `version_no`, `is_sensitive`, `esign_status`, `masked_preview`. Actions: Upload Version, Reveal (5-min step-up), Export Bundle (`FR-316`).
- **Notification Inbox (`FR-1100`, `FR-190`):** `notif_id`, `channel`, `title`, `source_route`, `is_read`, `created_at`. Actions: Mark Read/Unread, Bulk Clear, Open Source Item.
- **Governed Reports (`FR-1204`, `RPT-20`):** `dataset_key`, `allowed_fields[]`, `allowed_aggregations[]`, `role_scope`, `department_scope`.

---

## 4. Validations & Business Rules

1. **Step-Up for Sensitive Docs & Pay Exports (`FR-326`, `FR-316`):** Viewing unmasked sensitive documents or exporting personal/pay document bundles requires a fresh 5-minute operation-scoped step-up challenge.
2. **Notification Deep-Link Only (`FR-190`, `FR-1100`):** Notifications never embed one-click approve/reject controls; they link strictly to the signed-in source record.
3. **Allowlisted Reporting & Cohort Protection (`FR-1204`, `RPT-20`):** Users can only query datasets, fields, and aggregations explicitly allowlisted for their role and department scope. Restricted fields fail closed (`403`).
4. **Backlog Analytics Gating (`FR-1200`–`FR-1203`, `FR-1205`):** Multi-measure cross-tabs, cell drilldowns, saved folders/widgets, and EEO-1 remain gated as Backlog.

---

## 5. End-to-End Workflows

1. **Sensitive Document Export:** Employee/HR requests pay/personal document export → Step-up challenge (`FR-326`) → Audit log entry recorded → Signed download bundle generated (`FR-316`).
2. **Notification → Signed-In Action:** Approval/task notification arrives in Inbox (`FR-1100`) → User clicks item → Opens signed-in Phase 1/3/5/6/7 screen → User acts inside governed UI.
3. **Governed Report Execution:** HRBP selects allowlisted dataset → Backend validates role/dept scope & field allowlist (`FR-1204`) → Renders table/chart + CSV export.

---

## 6. Permissions & RBAC Matrix

| Role | Document Vault | Notification Centre | Governed Reports | Advanced Builder (Backlog) |
|---|---|---|---|---|
| **Employee** | Own docs (step-up for sensitive/pay) | Own inbox & preferences | None | None |
| **Manager** | Non-sensitive team docs | Own inbox | Team-scoped allowlisted reports | None |
| **HRBP / Admin** | Full company docs (step-up for sensitive) | Own inbox | Full allowlisted catalogue | Gated (Backlog) |

---

## 7. UI States & Accessibility

- **States:** Masked document lock overlay (`Verify identity to view`), empty notification inbox, restricted field/aggregation notice in report catalogue, and Backlog gate on Advanced Builder (`FR-1200..1203/1205`).
- **Accessibility:** WCAG 2.1 AA, `aria-live` unread notification count badge, keyboard-accessible bulk selection.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `employee_documents` & `document_versions` (`id`, `tenant_id`, `employee_id`, `version`, `is_sensitive`, `storage_uri`, `esign_ref`)
- `notifications` (`id`, `tenant_id`, `user_id`, `source_route`, `is_read`, `cleared_at`)
- `report_definitions` (`id`, `tenant_id`, `dataset_key`, `allowlisted_fields`, `allowlisted_aggs`, `role_scope`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `GET/POST /api/v1/documents`, `POST .../reveal`, `POST .../export` | Versioned docs & step-up reveal/export | `FR-175`, `FR-136`, `FR-326`, `FR-316` |
| `GET /api/v1/notifications`, `POST .../bulk-read`, `POST .../clear` | Personal notification inbox | `FR-1100`, `FR-190` |
| `GET /api/v1/reports/catalogue`, `POST /api/v1/reports/:key/run` | Allowlisted governed reports | `FR-1204`, `RPT-20` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Consumes Phase 1 step-up (`FR-326`) & RBAC, and surfaces notifications/documents/reports across Phases 2–7.
- **Current Prototype vs. Production Gaps:** `WorkflowAnalyticsScreen.tsx` covers basic workflow/analytics UI; missing dedicated personal Notification Centre bulk API, step-up gated document export bundle, and SQL-enforced allowlisted dataset catalogue.
- **Acceptance Criteria:**
  - **R1:** Sensitive document reveals/exports fail without fresh 5-min step-up; notification inbox contains no direct approve/reject actions; governed reports enforce field/role allowlists.
  - **Backlog:** `FR-1200`–`FR-1203` and `FR-1205` remain gated.
