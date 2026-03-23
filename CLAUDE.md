# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is this

**Any Day Now** is a pregnancy due date probability calculator — a single-page Angular PWA that shows a calendar heatmap and timeline chart of birth probability based on configurable medical/lifestyle risk factors. Deployed to Vercel at any-day-now.voska.tech.

## Commands

- `pnpm start` — dev server on localhost:4200
- `pnpm build` — production build (output: `dist/any-day-now/browser/`)
- `pnpm test` — run unit tests (Vitest via Angular CLI)

## Architecture

**Zoneless Angular 21** app using signals throughout (no Zone.js). All components use `ChangeDetectionStrategy.OnPush` with standalone imports.

### Key services (all `providedIn: 'root'`)

- **`State`** — central state management via Angular signals. Stores EDD, factor values, factor enabled/disabled state, conditional mode, cutoff date, and conflict state. Persists to localStorage (`birthCalendar_factors_v1`) and syncs to URL hash for sharing. Handles URL↔localStorage conflict resolution via `StateSnapshot`/`StateConflict`.
- **`Probability`** — computes per-day birth probabilities using an asymmetric Gaussian model shifted by factor values. Supports "conditional mode" (given baby hasn't arrived by date X, recalculate). Exposes `ProbStats` with peak day, expected day, 50% window, and shift days.
- **`Factors`** — defines the `FACTORS` array of `FactorDefinition` objects. Each factor has `meanShiftFn`/`sdShiftFn` functions that modify the probability distribution. Factors can be sliders or toggles, support `dependsOn` for conditional visibility, and include medical references in HTML `detail` field. Factors are individually toggleable (enabled/disabled).
- **`I18n`** — wraps Transloco for reactive i18n. Language detection priority: URL hash `l=` param → localStorage → browser preference. Also handles translated badge labels for factors.
- **`Toast`** — lightweight toast notification using tippy.js, anchored to a specific element. Used by share button for copy-to-clipboard feedback.
- **`Onboarding`** — injectable Shepherd.js guided tour (7 steps). Saves/restores user state snapshot during tour, persists completion to localStorage, and recovers from mid-tour page reloads via sessionStorage.

### Components

- **`App`** — root shell; manages view mode signal (`calendar` | `timeline`), SW update banner, tour trigger on first EDD selection.
- **`Header`** — app title with language picker.
- **`EmptyState`** — initial state with date picker for selecting EDD.
- **`FactorsPanel`** — collapsible panel listing all risk factors, each rendered by `FactorItem`.
- **`FactorItem`** — individual factor with slider/toggle control, badge, and expandable detail/references.
- **`CollapsiblePanel`** — generic expand/collapse wrapper with animated content.
- **`StatsBar`** — displays computed stats: most likely date, 50% window, shift from EDD.
- **`ConditionalToggle`** — enables conditional probability mode ("baby hasn't arrived yet") with date picker for cutoff date.
- **`Calendar`** — grid of `MonthCalendar` components spanning the probability window (~3 months around EDD).
- **`MonthCalendar`** — single month grid with colored `DayCell` components.
- **`DayCell`** — individual day cell with probability-based color tier and tooltip.
- **`Timeline`** — SVG probability curve chart with week markers, interactive hover tooltip, and EDD/conditional markers.
- **`ViewToggle`** — switches between `calendar` and `timeline` views.
- **`Legend`** — color scale legend for probability tiers.
- **`Explainer`** — collapsible explanation of how the probability model works.
- **`ShareButton`** — copies shareable URL (with encoded state) to clipboard.
- **`Wellbeing`** — locale-aware mental health/wellbeing resource links.
- **`StateConflictDialog`** — modal shown when a shared link conflicts with existing localStorage state; lets user choose which to keep.
- **`DatePicker`** — native date input wrapper with label and accessibility.
- **`LanguagePicker`** — dropdown to switch between available languages.

### i18n

Uses `@jsverse/transloco`. Translation JSON files live in `public/i18n/{en,hr,sr,sl}.json`. The `translations.ts` file defines TypeScript interfaces for translation shape. Language is persisted in URL hash and localStorage. Bosnian (`bs`) maps to Croatian (`hr`).

### State sharing

State is encoded to base64 in the URL hash (`#s=...&l=...`). When a shared link is opened with existing localStorage data, a conflict dialog lets the user choose which state to keep.

### Onboarding tour

Uses Shepherd.js with @floating-ui/dom for positioning. 7-step guided tour triggered on first EDD selection. The tour temporarily resets app state to demonstrate features (factor changes, timeline view, conditional mode), then restores the user's original state. Tour completion persisted to localStorage; mid-tour snapshots persisted to sessionStorage for crash recovery. Shepherd CSS is imported in global styles to ensure correct cascade order in production.

### Component naming

Components are flat classes (e.g., `export class Calendar`, `export class Header`) — not suffixed with "Component". Files follow pattern: `components/{name}/{name}.ts` with co-located `.html` and `.css`.

### Key dependencies

- **shepherd.js** — guided onboarding tour
- **tippy.js** — toast notifications
- **@floating-ui/dom** — tour popover positioning
- **@vercel/analytics** — production analytics
- **@angular/service-worker** — PWA with auto-update detection
