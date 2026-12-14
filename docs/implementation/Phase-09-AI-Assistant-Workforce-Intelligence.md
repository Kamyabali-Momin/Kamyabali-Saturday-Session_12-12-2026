# Phase 9 Implementation Plan — AI Assistant & Workforce Intelligence

**Document Path:** `docs/implementation/Phase-09-AI-Assistant-Workforce-Intelligence.md`  
**Phase Scope:** 2 Module Groups (2 Comparison Rows `R67`–`R68` in `Sqalible_All_Modules_Major_Old_vs_New (1).xlsx`)  
**FRD Module Codes:** `Q` (14 FRs — AI Intelligence Layer)  
**BRD References:** `BR-129`–`BR-135`, `BR-196`–`BR-205`  
**PRD References:** Epic `E-18`, Personas: Employee, HRBP, CHRO, Tenant Admin  
**Release Boundaries:** **R1** (Separate Ask HR vs Help modes, Verified employee identity + seeded current policies readiness gate, Cited answers + no-policy refusal, 30-day conversation/query retention, Common AI safety/readiness contract for Attrition/Workforce/Sourcing/Engagement with permitted aggregates & human review), **Backlog** (`FR-1150`, `FR-1151` AI subject erasure & quality feedback)

---

## 1. Modules & Submodules Hierarchy

| # | Module Group | Submodules | FR References | Release Scope |
|---|---|---|---|---|
| 9.1 | **AI Assistant & Governance** | Mode Switch (`Ask HR` vs `Help`), Verified Identity & Seeded Policy Readiness Gate, Cited Policy Answers & No-Policy Refusal, 30-Day Query/Chat Retention; AI Subject Erasure & Quality Feedback | `FR-068`, `FR-069`, `FR-067` (R1); `FR-1150`, `FR-1151` (Backlog) | **R1 + Backlog** |
| 9.2 | **AI Workforce Intelligence** | Common Safety/Readiness Contract, Attrition Risk (HR/Exec only — No Manager Access), Workforce Planning, Sourcing & Engagement Insights (Cohort-Safe Aggregates, No Protected-Leave Penalty, Human Review) | `FR-067`, `FR-073`, `FR-074`, `FR-076`, `FR-078`, `FR-096`, `FR-193` | **R1 Baseline (Readiness varies per feature)** |

---

## 2. Role-Wise Screens & Navigation

| Role | Navigation Path | Screen | Key Capabilities |
|---|---|---|---|
| **Employee** | `AI Workspace → Ask HR / Help` | Cited AI Assistant | Switch between `Ask HR` (policy-cited) and `Help` (product usage), view citations, 30d history |
| **HRBP / CHRO** | `AI Workspace → Workforce Intelligence` | Readiness-Gated Insight Cards | View attrition, workforce planning & engagement insights with readiness status & contributing signals |
| **Manager** | `AI Workspace → Ask HR / Team Insights` | Scoped Insights (No Attrition Risk) | Use Ask HR; **blocked** from individual/team attrition risk (`FR-078` / `R68`) |

---

## 3. Fields, Tables, Filters & Actions

- **AI Assistant (`FR-068`, `FR-069`, `FR-067`):** `mode` (`ask_hr` | `help`), `employee_verified`, `seeded_policies_ready`, `citations[]`, `refusal_reason` (when policy absent), `expires_at` (+30 days).
- **Workforce Intelligence Cards (`FR-067`, `FR-073`, `FR-078`, `FR-193`):** `insight_type`, `readiness_status` (`Ready` | `Insufficient Data` | `Gated`), `contributing_signals[]`, `cohort_size` (enforces floor), `human_review_required`.

---

## 4. Validations & Business Rules

1. **Ask HR vs Help Separation & No-Policy Refusal (`FR-068`, `FR-069`):** `Ask HR` requires verified employee identity and seeded current policies; if no matching policy exists, it **must refuse** rather than hallucinate.
2. **30-Day Conversation Retention (`R67`):** AI assistant queries and conversations auto-purge after **30 days**.
3. **Manager Attrition Blindness & Cohort Protection (`FR-073`, `FR-074`, `FR-078`):** Managers **never** see attrition risk scores. Engagement intelligence displays team aggregates only above cohort floor, with **no protected-leave penalty** (e.g., sick/parental leave).
4. **No Invented Scores & Human Review (`FR-067`, `FR-193`, `BR-129`):** If data readiness fails, cards display `Insufficient Data` instead of fabricated scores; all AI outputs require human review.

---

## 5. End-to-End Workflows

1. **Ask HR Query:** Employee selects `Ask HR` → System verifies employee identity + policy index readiness → RAG retrieves tenant policies → Returns cited answer OR explicit refusal (`FR-069`) → Auto-deletes after 30 days.
2. **Workforce Intelligence Review:** HRBP opens AI Intelligence → System evaluates `readiness_status` & cohort floors → Renders permitted aggregates + contributing signals → HRBP logs human review.

---

## 6. Permissions & RBAC Matrix

| Role | Ask HR / Help | Attrition Insights | Engagement Aggregates | Workforce Planning |
|---|---|---|---|---|
| **Employee** | Own scoped Ask HR / Help | None | None | None |
| **Manager** | Own + Help | **Blocked** | Above cohort floor only | Team view (if permitted) |
| **HRBP / CHRO** | Full | Permitted (with readiness) | Full aggregate | Full (with readiness) |

---

## 7. UI States & Accessibility

- **States:** Mode switcher (`Ask HR` / `Help`), `No policy found` refusal state, `Insufficient Data` readiness card (never fake numbers), 30-day retention notice, Backlog gate on `FR-1150` (erasure) & `FR-1151` (feedback).
- **Accessibility:** WCAG 2.1 AA, keyboard-navigable citation links, screen-reader announcements for streamed/completed responses.

---

## 8. Database Requirements (PostgreSQL + RLS)

- `ai_conversations` & `ai_messages` (`id`, `tenant_id`, `user_id`, `mode`, `citations_json`, `expires_at` +30d)
- `ai_insight_snapshots` (`id`, `tenant_id`, `insight_type`, `readiness_status`, `signals_json`, `cohort_size`, `reviewed_by`)

---

## 9. APIs & Contracts (`/api/v1`)

| Method & Path | Purpose | FRs |
|---|---|---|
| `POST /api/v1/ai/chat` | Mode-separated Ask HR / Help with policy citation & refusal | `FR-068`, `FR-069`, `FR-067` |
| `GET /api/v1/ai/insights` | Readiness-gated workforce intelligence (blocks manager attrition) | `FR-073`, `FR-078`, `FR-193` |

---

## 10. Dependencies, Implementation Gaps & Acceptance Criteria

- **Dependencies:** Consumes Phase 1 AI governance (`FR-011/012`), Phase 2 policies (`FR-133`), and Phase 7 engagement/skills data.
- **Current Prototype vs. Production Gaps:** `AiIntelligenceScreen.tsx` exists; missing live tenant-scoped RAG vector store, automated 30-day TTL purge job, and `FR-076→FR-203` workforce-to-projects wiring.
- **Acceptance Criteria:**
  - **R1:** Ask HR refuses when policy is missing; managers cannot access attrition risk; protected leave never penalizes scores; conversations purge at 30 days.
  - **Backlog:** `FR-1150` and `FR-1151` remain gated.
