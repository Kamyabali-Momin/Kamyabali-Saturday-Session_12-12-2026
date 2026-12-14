# Sqalible HRMS — Enterprise Design System Specification

**Status:** Authoritative Design System (Resolved & Codified)  
**Sources Reconciled:** `Brand Guidelines.pdf`, `design 2.md`, `X-233`, `NFR-173` (WCAG 2.1 AA), `src/styles/tokens.css`, Figma `Horilla-HRMS` (`6239:349184`)

---

## 1. Resolved Design Specification Conflicts

| # | Conflict | Resolution |
|---|---|---|
| **DC-1** | **Brand Teal `#009197` vs. WCAG 2.1 AA Contrast:** White (`#FFFFFF`) on `#009197` is `3.82:1` (fails AA `4.5:1` for normal text). | Keep `--brand-primary: #009197` for brand marks, active sidebar indicator bars, progress fills, and large headings/icons. All normal-text primary buttons, active tab text, and links use `--action-bg: #00767B` (`5.42:1` with `#FFFFFF`) or `--brand-600: #037d86` / `--brand-700: #05646f`. |
| **DC-2** | **Semantic Warning Yellow (`design 2.md` `#f9a825` vs `tokens.css` `#8A5300`):** `#f9a825` on white is `2.05:1` (fails AA). | Standardise on AA-verified pairs in `tokens.css`: Success `#17703F` / `#E8F5EE`, Warning `#8A5300` / `#FFF4E0`, Danger `#B42318` / `#FDECEA`, Info `#1D5FBF` / `#EAF1FC`. |
| **DC-3** | **Typography Scale Consistency:** `design 2.md` §06 specifies `32 / 24 / 20 / 18 / 16 / 14 / 12` px; some screens used ad-hoc `15px`/`22px` sizes. | Codify `--text-h1` (`32px`) through `--text-caption` (`12px`) in `tokens.css` with `Poppins` + `Noto Sans` + `Noto Sans Arabic` and `.tabular-nums` for all numeric/currency/date columns. |
| **DC-4** | **Sidebar & Shell Layout:** Figma `Horilla-HRMS` & uploaded sidebar reference vs generic card-heavy dashboards. | Preserve the clean `#FFFFFF` sticky sidebar (`260px` / `68px` collapsed), `#00767B` active pill, `60px` sticky topbar with dynamic breadcrumbs, `#F6F8F9` canvas, and `1440px` max-width content container. Avoid decorative gradients and excessive KPI cards. |

---

## 2. Core Tokens (`src/styles/tokens.css`)

- **Typography:** `--font-sans: "Poppins", "Noto Sans", "Noto Sans Arabic", sans-serif`
  - `H1`: `32px / 40px` (`--text-h1`, `600`)
  - `H2`: `24px / 32px` (`--text-h2`, `600`)
  - `H3`: `20px / 28px` (`--text-h3`, `600`)
  - `H4`: `18px / 26px` (`--text-h4`, `600`)
  - `Body 1`: `16px / 24px` (`--text-body-1`, `400`)
  - `Body 2` (default): `14px / 20px` (`--text-body-2`, `400`)
  - `Caption`: `12px / 16px` (`--text-caption`, `500`)
- **Spacing & Grid:** `4px` base unit, `8px` rhythm (`--space-1: 4px` to `--space-12: 48px`), `16px`–`24px` container padding, `16px` grid gap, `--container-max: 1440px`, `--sidebar-width: 260px`, `--header-height: 60px`.
- **Icons:** `lucide-react` at `1.75px` stroke width (`strokeWidth={1.75}`).
- **Elevation & Radii:** `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`; subtle border-first surfaces (`1px solid var(--border)` + `--shadow-1`).

---

## 3. Reusable Component Library (`src/components/ui/Primitives.tsx`)

| Category | Components | Purpose |
|---|---|---|
| **Layout & Navigation** | `PageHeader`, `Breadcrumbs`, `SectionPanel`, `Tabs` | Standardised page hierarchy, breadcrumbs, bordered surfaces, accessible `role="tablist"` |
| **Forms & Filters** | `FormField`, `TextInput`, `SelectInput`, `TextareaInput`, `FilterBar` | `40px` controls, required markers, inline `aria-invalid` validation errors, search + filter slots |
| **Data Display** | `DataTable`, `KpiCard`, `StatusBadge`, `AIBadge`, `SensitiveField`, `ProgressBar` | Enterprise tables (`tabular-nums`), masked step-up reveals, AI advisory badge |
| **Overlays** | `Modal`, `Drawer` | Accessible `role="dialog"` / `aria-modal="true"`, Escape & backdrop dismiss, sticky footer |
| **System & Auth States** | `AlertBanner`, `StatePanel` | Loading skeletons, Empty states, RFC 9457 Error banners, Permission Denied (`403`), and Release-Gate (`R1.1`/`R2`/`Backlog`) states |
| **Actions** | `Button` (`primary`, `secondary`, `ghost`, `danger`, `ai`) | AA-compliant `#00767B` primary fill, `40px` (`md`) / `34px` (`sm`) min-height |
