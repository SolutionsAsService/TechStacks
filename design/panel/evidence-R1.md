# StackAtlas, R1 evidence (2026-12-02)

Artifact: the built static site in `site/` (303 HTML routes), served locally. Screenshots in `design/panel/shots/` (landing 1280x800 and 375x812, map, encyclopedia page, builder, history, stack, architecture, comparison, phone views).

## What it is
A reference to software technology: 205 curated technologies in 11 categories, 765 typed relationships (17 relationship types; each carries a requirement level, a confidence level and an evidence URL), 22 stacks, 17 architectures, 6 infrastructure diagrams + 14 topics, 11 comparisons, 110 glossary terms, 45 history milestones + 53 lineage edges, 22 lessons, a technology map (Cytoscape, 7 modes), a stack builder (validation and recommendations come only from recorded relationships), global search.
The master prompt asked for hundreds of entries; the build is a curated core and says so (accuracy over count). No logos (trademarks): monograms.

## Measured
- Strict static build passes; 17 unit tests pass; Drizzle schema + seed run in an in-process Postgres (PGlite) with trigram and full-text search.
- e2e: 303 routes at 390px with one h1, no console errors, no sideways scroll; landing figure bottom edge 449px at 1280x800 and 702px at 375x844 (inside the first screen); map expands; builder exports a standalone SVG; search works.
- Mobile Floor (`check_floor.py`): 12/12 at 360/390/430px on a one-in-four sample of all routes. Contrast preset (`measure.py`): 0 failures at 390px on the sampled pages.
- On a phone the landing graph marks, the history charts and the technology-page ego graph are decorative or hidden (they scale below a 44px tap size); the lists and chips that carry the same links remain. This is a deliberate trade.

## Known limits (disclosed)
- Content was authored by 14 model agents from fetched sources; each record lists what it could not verify. Several first-release dates are lower bounds (earliest registry tag). The glossary and infrastructure schemas have no `uncertain` field.
- No Postgres runs in production: the host serves static files; the schema is delivered and checked.
- Commits are unsigned.
