# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is this

Any Day Now is a pregnancy due date probability calculator — a single-page Angular PWA that shows a calendar heatmap of birth probability based on configurable medical/lifestyle risk factors. Deployed to Vercel at any-day-now.voska.tech.

## Commands

- `pnpm start` — dev server on localhost:4200
- `pnpm build` — production build (output: `dist/any-day-now/browser/`)
- `pnpm test` — run unit tests (Vitest via Angular CLI)

## Architecture

**Zoneless Angular 21** app using signals throughout (no Zone.js). All components use `ChangeDetectionStrategy.OnPush` with standalone imports.

### Key services (all `providedIn: 'root'`)

- **`State`** — central state management via Angular signals. Persists to localStorage (`birthCalendar_factors_v1`) and syncs to URL hash for sharing. Handles URL↔localStorage conflict resolution.
- **`Probability`** — computes per-day birth probabilities using an asymmetric Gaussian model shifted by factor values. Supports "conditional mode" (given baby hasn't arrived by date X, recalculate).
- **`Factors`** — defines the `FACTORS` array of `FactorDefinition` objects. Each factor has `meanShiftFn`/`sdShiftFn` functions that modify the probability distribution. Factor definitions include medical references in HTML.
- **`I18n`** — wraps Transloco for reactive i18n. Language detection priority: URL hash `l=` param → localStorage → browser preference. Also handles translated badge labels for factors.

### i18n

Uses `@jsverse/transloco`. Translation JSON files live in `public/i18n/{en,hr,sr,sl}.json`. The `translations.ts` file defines TypeScript interfaces for translation shape. Language is persisted in URL hash and localStorage.

### State sharing

State is encoded to base64 in the URL hash (`#s=...&l=...`). When a shared link is opened with existing localStorage data, a conflict dialog lets the user choose which state to keep.

### Component naming

Components are flat classes (e.g., `export class Calendar`, `export class Header`) — not suffixed with "Component". Files follow pattern: `components/{name}/{name}.ts` with co-located `.html` and `.css`.
