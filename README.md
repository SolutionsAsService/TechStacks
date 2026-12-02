# StackAtlas

An interactive map of how software technologies connect: a sourced encyclopedia, typed and evidenced relationships, stacks, architecture patterns, a stack builder, comparisons, infrastructure explorers, a historical atlas, a glossary and lessons. Built from `design/master-prompt.md`. Live at <https://techstacks.shadw.app>.

## What is real, and what is not

- **Every entry is sourced and dated.** Technologies, relationships, stacks, architectures, comparisons, glossary terms and milestones each carry the URLs they were read from and an `uncertain` list for what could not be verified. Versions appear only where they were read from a registry or release page, with the date; otherwise the page says "current version not verified". Nothing is invented: no benchmarks, no adoption figures, no compatibility claims.
- **A relationship states how it is evidenced.** `required`, `optional`, `common-combination`, `convention`, `historical`, `conceptual`, plus a confidence level and a source. An optional integration is never drawn as a dependency (the validator and the unit tests enforce it).
- **The data set is a curated core, not an encyclopedia of everything.** The master prompt's counts are targets; its own rule is accuracy over volume. The registry (`src/lib/data/registry.ts`) lists the technologies that have records; absent technologies are listed in `data/` authors' notes as wishes, not pages.
- **No logos.** Logos are trademarks; each technology has a monogram in its category colour.
- **The deployed site is static.** The hosts this runs on (Shadw, Vercel static) serve a committed folder with no build step and no database. So `site/` is a fully prerendered SvelteKit build generated from the validated JSON in `data/`. PostgreSQL and Drizzle are delivered as the authoritative schema (`src/lib/server/db/schema.ts`), the migrations in `drizzle/`, a seed generated from the same data, and a check (`npm run check:sql`) that loads both into an in-process PostgreSQL (PGlite) and runs trigram and full-text queries. A live deployment is the same data behind the same schema; it is not running on the static host.
- **Saved views, saved architectures and share links are stored in your browser** (localStorage and the URL), not in an account.

## Stack

SvelteKit 3 and Svelte 5 (runes) · TypeScript · Vite · Tailwind CSS 4 · Bits UI · Lucide · Cytoscape.js (the technology map) · D3 (timeline, zoom, scales; force layout for the landing figure) · Dagre (lineage layouts) · ELK.js (architecture diagrams and the builder's auto layout) · Drizzle ORM and PostgreSQL schema · Zod (every content file) · MDsveX (lessons) · MiniSearch (client search) · Vitest · Playwright.

## Commands

```
npm install
npm run validate     # every record against its schema and the slug registry; relationship rules
npm run data         # validate and generate src/lib/data/generated, static/data (graph, search), diagram layouts
npm test             # vitest: graph queries and the architecture engine
npm run seed:sql && npm run check:sql   # PostgreSQL schema + seed in PGlite
npm run build        # data + vite build -> site/ (committed: the host has no build step)
node tests/serve.mjs # serve site/ on :4180 (clean URLs)
npm run e2e          # every route at phone width, the map, the builder, search, the landing first screen
```

## Layout

- `data/technologies/<group>.json`, `data/relationships/<group>.json`, `data/stacks/`, `data/architectures/`, `data/infrastructure/`, `data/comparisons/`, `data/glossary/`, `data/history.json`, `src/content/learn/*.md`; `data/BRIEF.md` and `data/BRIEF2.md` are the authoring contracts.
- `src/lib/graphs/` (graph queries and the Cytoscape view), `src/lib/architecture/` (the builder's engine: validation, recommendations, layout, export), `src/lib/components/`, `src/routes/`.
- `design/DESIGN-LOG.md` is the DADA run log, with panel reports in `design/panel/`.

## Credit

All work is credited to SolutionsAsService.
