# StackAtlas design log (DADA run, 2026-12-02)

Brief (the owner's words): "Read this [design/master-prompt.md in SolutionsAsService/TechStacks] and build project push main use dada."

## Traversal Plan
- **Mode: Adaptive.** A public developer reference read by students, working engineers and teachers; the master prompt names the audience and a professional "engineering instrument" feel, so the advanced pole (a graph-first, diagram-native reference) must stay acceptable (every graph has a list, every page works without WebGL, 44px targets).
- **Run type: Full.** The repository held only the master prompt; this is a from-scratch build. R0 premortem: not applicable (no artifact to inherit); the first panel round is R1 on the built site.
- **Frozen by the master prompt (not by DADA):** the stack (SvelteKit 5, TypeScript, Tailwind 4, Bits UI, Lucide, Cytoscape.js, D3, Dagre, ELK.js, Drizzle/PostgreSQL, Zod, MDsveX, Vitest, Playwright), the base palette (#090D13 ground to #67B5FF accent) and the eleven category colour names, Geist type, the routes, the content rules ("never fabricate", sources and dates on every claim). Deviations are recorded as decisions below.
- **Palette source:** the master prompt fixes the surfaces and names the eleven category hue families. Their values are solved by `scripts/palette.py`: every pair dE76 >= 30 (solved 45.7), every hue >= 4.5:1 on the ground (#090D13) and on the panel (#141D28) (solved 5.34 and 4.67), each family kept within a window of its named hue, and an icon plus a label on every category so meaning never rests on hue alone. The prompt's muted text (#65758A) is 4.1:1 on the ground, so small muted text uses a lifted value (#7F8EA3, 5.3:1): recorded deviation.
- **Hosting constraint:** the owner's hosts (Shadw, Vercel) serve a committed static folder with no build step and no database. So StackAtlas ships as a fully prerendered static site (`site/`, SvelteKit adapter-static) generated from the validated data in `data/`; PostgreSQL + Drizzle are delivered as the authoritative schema, a migration, a seed generated from the same data, and a check that loads both into an in-process PostgreSQL (PGlite). A live database deployment is the same data behind the same schema; it is not running on the static host, and the README says so.
- **Tooling inventory:** sub-agent tool (used: 14 data authors and, later, the panel); Playwright/Chromium (screenshots, e2e, measurements); `check_floor.py` and `measure.py` (Mobile Floor, contrast); `pick_panel.py`; no graph or diagram tool for the anchor graph (tracked in this file); vitest for the pure engines.
- **Panel (`pick_panel.py --mode adaptive --run-type full --data-graphic`):** Debord, Shklovsky (Provocateur); Holmes, Mace (Inclusion); Cairo, Tufte (Evidence; Tufte is the data-graphic instrumentation seat); Krug (Usability); Eco (Semiotic, rotation seat). Dotted pairs: Debord-Krug, Shklovsky-Krug.
- **Seed:** Stance Adaptive (MAYA). Rules: Krug five-second and trunk tests; Cairo/Tufte traceable figures (a graph mark is a record in the data); Mace perceptible information and 44px. Breaker: Shklovsky estrangement as applied to a reference site: the site's own map is the first screen, not a hero slogan over a stock picture. Counterpoint (dotted): Krug against Shklovsky and Debord.
- **Content contract:** `data/BRIEF.md`, `data/BRIEF2.md`. Every technology, relationship, stack, architecture, comparison, glossary term and milestone carries a fetched source and an `uncertain` list; versions are included only where read from a registry or release page.

### Frontier (living)
| Candidate | Status |
|---|---|
| Technology map (Cytoscape, seven modes, typed evidenced edges, progressive expansion, list view) | M2 |
| Landing: the clustered ecosystem graph as the first-screen figure, counted doors for every section | M1 |
| Stack builder (22 layers, evidence-driven validation and recommendations, ELK layout, SVG/PNG export, save/share/compare) | M3 |
| Encyclopedia pages (23-point template, evidenced relationships, ego graph) | M4 |
| Stacks, architectures, infrastructure, comparisons, history, glossary, learning | M5 |
| Data: 205 registry technologies authored by 11 agents; stacks 22, architectures 17, infra 6 diagrams + topics, comparisons 11, glossary ~100, history, 22 lessons | in progress |
| Logos: none shipped (trademarks); monograms instead | DECIDED |
| Prompt's dataset targets (hundreds of entries): reduced to a curated 205-technology core | DECIDED (prompt: accuracy over count) |
