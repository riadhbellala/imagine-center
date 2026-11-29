@AGENTS.md

# Imagine Center — project rules

**Before building or editing any UI, read DESIGN.md and follow it strictly. Load the antislop /
frontend-design skills if installed.** (No `antislop` skill is installed here; its equivalent
is `design-taste-frontend`. Where a skill's house rules conflict with DESIGN.md — pill nav,
two-tone headlines, tile gradients, the brand loop — DESIGN.md wins.)

**Before every UI step, re-open the relevant images in `./ref`** (see DESIGN.md §0).
`./ref` is reference-only: never import it, never move it into `/public`, never copy its text,
logos, brand names or images into the app.

Tokens live in `src/app/globals.css`. Components use tokens only — no raw hex values.

## Code rules

- Server Components by default; `"use client"` only on the smallest interactive component.
- One component per file, named exports, PascalCase component files, kebab-case routes.
  No barrel files in `features/`.
- Explicit prop interfaces, no `any`. Pages stay thin: fetch from `lib/data`, compose feature
  sections.
- Styling via tokens + Tailwind only; `cn()` for conditionals; `cva` for variants (Button, Tile,
  Badge, Pill).
- Logical properties only. Semantic HTML, labels, aria where needed, visible focus.
- `next/image` for images; links through the i18n navigation helpers (`@/i18n/navigation`),
  never `next/link` directly.

## Project conventions

- No hardcoded UI strings: every label comes from `src/messages/{fr,ar}.json` (namespaces
  `common`, `nav`, `home`, `placementTest`, `dashboard`, `portal`). Add keys to **both** files.
- The locale is read from the `[locale]` root segment via `next/root-params`
  (`src/i18n/request.ts`), so pages stay statically prerenderable with `cacheComponents`.
- `components/ui/` is shadcn only, already restyled to the tokens. shadcn `accent` is a hover
  surface (`surface-inset`); Imagine Blue is `primary` / `brand`.
- Custom utilities (`text-h1`, `rounded-card`, `shadow-soft`, `duration-ui` …) are registered in
  `src/lib/utils/cn.ts` so tailwind-merge does not drop them. Register any new custom ones there.
- Only the radii and shadows in DESIGN.md exist: Tailwind's default `rounded-md`, `shadow-sm`, etc.
  are removed from the theme and render nothing.
- Scripts: `npm run dev`, `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build`.
