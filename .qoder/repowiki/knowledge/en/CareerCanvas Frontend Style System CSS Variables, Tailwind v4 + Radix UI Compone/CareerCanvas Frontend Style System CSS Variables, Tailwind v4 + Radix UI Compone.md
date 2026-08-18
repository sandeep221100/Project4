---
kind: frontend_style
name: 'CareerCanvas Frontend Style System: CSS Variables, Tailwind v4 + Radix UI Components'
category: frontend_style
scope:
    - '**'
source_files:
    - artifacts/job-application-master-profile/src/index.css
    - artifacts/job-application-master-profile/src/styles/theme.css
    - artifacts/job-application-master-profile/src/components/ui/button.tsx
    - artifacts/job-application-master-profile/src/lib/utils.ts
    - artifacts/job-application-master-profile/vite.config.ts
    - artifacts/job-application-master-profile/package.json
    - artifacts/homepage-draft-updated/styles.css
    - artifacts/homepage-draft-updated/template-overrides.css
    - artifacts/homepage-draft-updated/engagement-overrides.css
---

## What system/approach is used

The CareerCanvas monorepo uses a **hybrid styling approach** across its frontend artifacts:

1. **Tailwind CSS v4** (`@tailwindcss/vite` plugin) is the utility layer for the React SPA (`artifacts/job-application-master-profile`). It is imported via `@import 'tailwindcss'` in `src/index.css` and configured through Vite — no traditional `tailwind.config.js` file exists.
2. **Radix UI primitives** (`@radix-ui/react-*`) provide unstyled, accessible building blocks (dialog, tabs, select, tooltip, etc.) under `src/components/ui/`. Each component is wrapped with `class-variance-authority` (CVA) variants and `clsx`/`cn` utilities to compose class names.
3. **Custom CSS variables (design tokens)** live in `src/styles/theme.css` and define the visual identity: colors (`--color-blue`, `--color-red`, `--color-green`, `--color-gold`, `--primary`, `--secondary`), spacing/radius (`--radius-sm`, `--radius-md`, `--stroke-width`), typography (`--font-sans`, `--font-display`, `--font-mono`, `--font-size-base`), semantic surface tokens (`--background`, `--surface`, `--foreground`, `--border`, `--focus`), and brand-specific shadows (`--shadow-soft`, `--shadow-modal`).
4. **Scoped BEM-style CSS modules** in `src/styles/` (`landing.css`, `resumeImport.css`, `roleSelect.css`) are used for page-level or feature-scoped styles that sit on top of Tailwind/Radix.
5. A **static homepage draft** (`artifacts/homepage-draft-updated/`) uses plain CSS with the same design token set (`--bg-canvas`, `--stroke-main`, `--color-*`, `--stroke-width`, `--radius-*`) duplicated inline in `styles.css`, plus two override files (`template-overrides.css`, `engagement-overrides.css`) for small layout tweaks.
6. The **mockup sandbox** (`artifacts/mockup-sandbox/`) mirrors the same Radix UI component library structure as the main app, reusing the identical `components/ui/*` pattern.

## Key files and packages

- `artifacts/job-application-master-profile/src/index.css` — entry point importing Google Fonts (DM Sans, DM Mono, Space Grotesk), Tailwind v4, `tw-animate-css`, and `theme.css`.
- `artifacts/job-application-master-profile/src/styles/theme.css` — central design-token file defining all CSS custom properties, base resets, and shared component styles (buttons, cards, modals, progress bars, navigation).
- `artifacts/job-application-master-profile/src/components/ui/*.tsx` — Radix-based primitive components (button, dialog, table, toast, tabs, select, etc.) styled via CVA variants.
- `artifacts/job-application-master-profile/src/lib/utils.ts` — provides the `cn()` helper combining `clsx` and `tailwind-merge` for safe variant composition.
- `artifacts/job-application-master-profile/package.json` — declares `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, `next-themes`, and all `@radix-ui/react-*` packages.
- `artifacts/job-application-master-profile/vite.config.ts` — configures Tailwind v4 plugin, aliases (`@` → `src`, `@assets`), and build output.
- `artifacts/homepage-draft-updated/styles.css` — standalone CSS for the static landing page, mirroring the same design tokens.
- `artifacts/homepage-draft-updated/template-overrides.css` / `engagement-overrides.css` — scoped overrides for the homepage draft.

## Architecture and conventions

- **Design tokens first**: All color, radius, stroke width, and font families are declared as CSS custom properties in `:root` within `theme.css`. Application code references these tokens rather than hardcoding values.
- **Layered styling**: Base reset and tokens (`theme.css`) → Tailwind utilities (`index.css`) → component-level scoped CSS (`landing.css`, `resumeImport.css`, `roleSelect.css`) → per-component inline classes via CVA.
- **Component library pattern**: Every UI primitive lives in `src/components/ui/<name>.tsx`, built on Radix UI primitives, exposed with CVA variant APIs (`variant`, `size`), and composed using `cn(...)` from `@/lib/utils`.
- **Branded visual language**: Buttons use a "neo-brutalist" offset shadow (`box-shadow: 4px 4px 0 var(--btn-shadow, ...)`) that collapses on hover/active; borders are consistently `var(--stroke-width)` solid `var(--stroke-main)`; the background grid pattern (`linear-gradient` at 24px spacing) is applied globally.
- **Typography system**: Three fonts — `Space Grotesk` for display headings, `DM Sans` for body, `DM Mono` for labels/metadata — loaded from Google Fonts and assigned to CSS variable tokens.
- **Responsive strategy**: Mobile-first media queries (e.g., `@media(max-width:850px)`) in both the app's `theme.css` and the homepage's `styles.css`; the app also uses fluid sizing via `clamp()` for headings.
- **Static site duplication**: The homepage draft intentionally duplicates the same design token set as the app so it can render independently without the React toolchain.

## Conventions and constraints

- **Use CSS variables for all visual values** — colors, radii, stroke widths, and semantic surfaces are always referenced via `var(--*)` from `theme.css`, never hardcoded hex values in component styles.
- **All interactive components go through `src/components/ui/`** — new UI elements should be added as Radix-wrapped components with CVA variants, not ad-hoc HTML+CSS.
- **Page-level styles must be scoped** — feature/page CSS files (e.g., `landing.css`) prefix every selector with a `.landing-page` namespace to avoid leaking into the rest of the app.
- **Tailwind v4 is configured exclusively via `@import`** — there is no `tailwind.config.js`; configuration is done through CSS imports and Vite plugin options.
- **Fonts are loaded centrally** — all three typefaces are imported once in `src/index.css`; components reference them via CSS variables, not direct `font-family` declarations.
- **Accessibility baseline** — focus states are defined globally (`outline: 3px solid var(--focus)`) and Radix primitives handle ARIA; custom components must preserve focus-visible behavior.