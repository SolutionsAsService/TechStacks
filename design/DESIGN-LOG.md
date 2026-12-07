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

## Panel Reports (summaries; full verdicts in `design/panel/crit_*.md`)
Evidence files: `design/panel/evidence-R1.md`, `evidence-R2.md`; screenshots `design/panel/shots/`. Seats were run as independent sub-agents; none saw another seat's file.

**R1 (8 seats): 7 OBJECT, 1 PASS.**
- Krug (usability): OBJECT, minor. Tagline is happy talk; stat-strip units need decoding; "Explore" was a menu.
- Debord (provocateur): OBJECT. "Everything/anything" overstates a 205-technology core; "Architecture of the week" claimed a cadence that does not exist; no provenance line; a stack card's chips contradicted its prose.
- Shklovsky (provocateur): OBJECT. Stat strip is the SaaS pattern; history labels overprint; the strange material (typed, evidenced edges) is buried.
- Holmes (inclusion): OBJECT. History labels cut mid-word; first screen assumes "stack/relationship"; the "0 failures" claim covered a sample only.
- Mace (inclusion): PASS. Tab stops all have a visible indicator; 44px controls; reduced motion honoured. Asked for a forced-colors rule.
- Cairo (evidence): OBJECT. A sentence claimed optional links are never shown as dependencies (5 DEPENDS_ON edges are optional); landing graph drew 55 of 205 with the fraction only in an aria-label; "17 relationship types" vs 16 in use; no visible limits note.
- Tufte (evidence): OBJECT. Equal halos with five marks each against counts of 11 to 26 (lie factor 0.42); marks outside their halos; timeline without ticks, overprinted labels.
- Eco (semiotic): OBJECT. Monogram homonyms (AL, AC); the hero graph carries no key; "Kinship" is the author's own heading.

**Resolved after R1:** count-line replaces the tagline; the sub-line links a new About page (scope, who wrote it, confidence definitions with counts, 16 types in use, known limits); stat strip and header reworded ("Menu", "Featured architecture", "Lessons"); landing caption "55 of 205"; halos sized by count with marks held inside; the optional-link sentence corrected; history: 8 label lanes plus an overflow row, decade ticks, staggered period labels; "Kinship" renamed "Similarity and lineage"; `forced-colors` rule; 15px label paragraphs and 16px inputs on phones; hero and history charts hidden on phones where their marks fall under a 44px target, with lists open instead.

**R2 (3 seats, on the changes): Krug, Tufte, Debord, all OBJECT with smaller findings.**
- Krug: About pointer did not look clickable (now underlined); a graph label clipped (viewBox padded); period labels collided (3 staggered rows, darker ticks).
- Tufte: the halo radius had an offset (r = 55 + 1.07n), so 26-vs-11 showed as 1.5x not 2.4x; coincident marks. Fixed: r = 16 sqrt(n), zero baseline, marks pushed apart so none hides another; caption now says "area is proportional".
- Debord: footer still carried the slogan at equal weight; "every claim carries a source" oversold; confidence levels were self-graded; review claims unrecorded. Fixed: footer states the scope instead; wording narrowed to "every relationship and technology record"; About says the levels were assigned by the authoring agents, not independently audited; review record is linked.

No third round was run. The last panel state is OBJECT on three seats, with their findings addressed in the build; I did not re-verify them with those seats. That is an unmet DADA stop condition (the critics did not converge to PASS), disclosed here and in the report.

## Decision Records
1. **Static site, Postgres schema delivered but not run.** The owner's hosts (Shadw, Vercel) serve a committed folder with no build step or database. The Drizzle schema, migrations and seed are checked against an in-process Postgres (PGlite) with trigram and full-text search.
2. **Curated 205-technology core, not hundreds.** The prompt says accuracy over count; each record has fetched sources and an uncertain list.
3. **No logos.** Trademarks; plain coloured monograms, never the sole identifier (the name sits beside them; homonyms disclosed on About).
4. **Lessons rendered at build with `marked`, not mdsvex.** The mdsvex preprocessor did not run on `.md` through this SvelteKit version's plugin options; rendering in the data build removes the dependency (the prompt named MDsveX; this is a deviation).
5. **Phone: decorative or hidden charts, lists carry the links.** Marks scaled below 44px cannot meet the Mobile Floor; hiding them is honest, and the same links exist as lists and chips.
6. **Graph is an illustration, labelled as such.** Five marks per category; halo area follows the count; the chips carry the full numbers.
7. **Content provenance is on the surface.** About states that model agents wrote the data from fetched sources and that confidence levels are self-assigned.
8. **Relationship strength is encoded two ways** (colour + dash on the map; text in the list, inspector and evidence rows) so it never rests on colour alone.

## Anchor Ledger
- Krug (five-second test, trunk test): landing and an inner page tested; reworded labels.
- Cairo / Tufte (traceable figures, lie factor): halo radius recomputed from counts; caption states the sampling.
- Debord (the spectacle): slogan demoted to an aim on About-linked footer text; scope claims narrowed.
- Shklovsky (estrangement): the typed, evidenced edge (requirement, confidence, evidence URL) is the project's own strange material; its visibility on the landing is still thin (carry-forward).
- Mace / Holmes (perceptible information, mismatch): redundant channels, focus rings, forced-colors, no sideways scroll.
- Eco (code shared with the reader): map legend headings glossed; key on the hero graph is the caption.

## Stop test
- Strict static build passes; 17 unit tests pass; `drizzle` schema and seed run on PGlite.
- e2e on every route (304 at 390px): one h1, no console errors, no sideways scroll; landing figure inside the first screen at 1280x800 and 375x844.
- Mobile Floor (`check_floor.py`, 12 assertions at 360, 390 and 430px) and contrast (`measure.py`, at 390 and 1280px) were run on all 304 routes: one failure, `cloud.html` (10px sideways overflow at 360px, a card that would not shrink in its grid); fixed, and every top-level page re-checked clean. The per-technology and per-lesson pages were swept before that fix and are the same templates.
- DADA stop condition NOT met: the critics did not converge to PASS (see Panel Reports).

## Double loop
- The mdsvex failure was a premise error (assuming the preprocessor ran); rendering moved to the data step.
- Several panel objections were about the claim made, not the mark: the fix was narrower words, not more decoration.
- Mobile target size and the information design agreed once the charts were treated as optional views.

## Carry-forward
- The relationship edge's requirement and confidence are visible on the map and in lists but not on the landing.
- History's period labels still crowd where periods overlap by design.
- Glossary and infrastructure records have no `uncertain` field; add one to the schema.
- First-release dates that are registry lower bounds should be re-sourced.
- Monograms are non-unique identifiers; consider a unique glyph per technology.
- Commits are unsigned (no SolutionsAsService key available).

## Compliance Check
- Owner rules: commits authored and committed as SolutionsAsService; no AI attribution in any commit, file or message.
- Never fabricated: sources are fetched; unverified items are listed; model authorship is disclosed.
- Mobile Floor held on the tested routes; hero first screen complete at 1280x800 and 375x844; palette solved by `scripts/palette.py`.

## Expansion (2026-12-02, second pass)
Owner brief: "expand it" (StackAtlas, graded A-class by the owner), add it to the Coding Roadmap and the personal portfolio.
- **Technologies 205 to 267 (+62).** Three registry groups L, M and N, taken from the slugs the first-pass authors reported as missing (RHEL, AlmaLinux, CentOS Stream, AppArmor, Zsh, Nix, WSL, Helm, Kustomize, Istio, Linkerd, Cilium, OPA, SOPS, Cosign, Keepalived, Alertmanager, Tempo, Gitea, Tomcat, JWT, SAML; tRPC, Prisma, Zod, Pinia, SQLAlchemy, Pydantic, Starlette, Alembic, Quarkus, Micronaut, GraalVM, Hibernate, WordPress, Jekyll, Hugo, Netlify, Memcached, Tokio, SQLx, Serde; Raft, AMQP, Hadoop, Spark, llama.cpp, ONNX Runtime, Hugging Face Transformers, KServe, NumPy, Scala, WebAssembly, JSON-RPC, CosmWasm, Polkadot, Tendermint, Kubo, IBC, solc, BitTorrent, MLflow Tracking). Written by three agents under the same brief (fetched sources, an `uncertain` list per record, lineage kept apart from compatibility and similarity).
- **Relationships 765 to 1064 (+299).** Global validation passes (no duplicate edges, no optional-as-required, INTEGRATES_WITH never required).
- **Lessons 22 to 30 (+8):** api-design, caching, message-queues, testing-strategies, observability-in-practice, web-security-basics, infrastructure-as-code, service-meshes-and-gateways.
- **Comparisons 11 to 17 (+6):** postgresql-vs-mysql, http-vs-grpc (renamed from the slug rest-vs-graphql, because the registry has no REST or GraphQL entry and the file compares HTTP with gRPC), redis-vs-memcached, istio-vs-linkerd, ansible-vs-terraform, jenkins-vs-github-actions.
- **Measured at the final state:** `npx tsx scripts/validate-relationships.ts` ok (267 technologies, 1064 relationships); `npm test` 17 passed; the Drizzle seed (4061 statements) and trigram and full-text queries run on PGlite; the strict static build passes; the browser pass checks 380 routes at 390 px (one h1, no console errors, no sideways scroll), the landing figure bottom edge at 471 px (1280x800) and 736 px (375x844).
- **Not re-run on this pass:** the DADA panel and the full-site Mobile Floor sweep. The 62 new technology pages and 8 lessons use the templates the earlier full sweep passed (every route, final build before this pass), and the e2e re-run above covers overflow on all 380 routes; contrast, tap targets and the other Floor rows were not re-measured on the new pages. The earlier panel verdicts still stand for the design, which this pass did not change except the footer sentence (now count-free).
- **Honesty carried forward:** the new records have the same limits as the first pass (AI-authored from fetched sources; several first-release dates are lower bounds; some versions left empty; code snippets not run). Each record lists them under `uncertain`.

## Expansion (2026-12-06, third pass)
Owner brief: "expand tech stcks with many more techs". Content only; the design, the templates and the deploy configuration were not changed (except the favicon link on the root redirect page).
- **Technologies 267 to 411 (+144).** Twelve registry groups O to Z, 12 slugs each: languages (Clojure, F#, OCaml, R, Julia, Perl, Lua, Dart, Groovy, Crystal, Nim, Fortran); frontend and build (Qwik, Lit, Ember, Mithril, Stimulus, Stencil, Inferno, MUI, Chakra UI, Ant Design, daisyUI, Bulma; Rspack, Parcel, Storybook); backend (Koa, hapi, Actix Web, Rocket, Fiber, Echo, Symfony, .NET, Play, Vert.x, AdonisJS, Elysia); databases (ClickHouse, DuckDB, Druid, Pinecone, Weaviate, Milvus, Chroma, CouchDB, FoundationDB, TiDB, HBase, SQL Server); build and CI (Gradle, Maven, Bazel, CMake, Vitest, Jest, Playwright, CircleCI, Renovate); cloud (Pulumi, CloudFormation, Bicep, Crossplane, Packer, Vagrant, OpenStack, Proxmox VE, DigitalOcean, Fly.io, Render, LXC); networking (GraphQL, OpenAPI, SOAP, WebRTC, SSE, Varnish, CoreDNS, OpenVPN, IPsec, FRRouting, SNMP, NFS); security (OpenSSL, GnuPG, Let's Encrypt, ACME, Nmap, OWASP ZAP, Falco, osquery, Syft, Grype, age, ModSecurity); operating systems (openSUSE, Gentoo, Slackware, Void, Linux Mint, OpenBSD, NetBSD, illumos, Haiku, Android, ChromeOS, Oracle Linux); AI and data (scikit-learn, pandas, Keras, XGBoost, Polars, Apache Arrow, LangChain, LlamaIndex, Triton Inference Server, TensorRT, DVC, Airflow); distributed (Flink, Beam, Celery, Debezium, Avro, Thrift, Dapr, Hazelcast, Ceph, Vitess, Paxos, Akka); web3 (Bitcoin, Lightning, Chainlink, The Graph, Vyper, ethers.js, viem, OpenZeppelin, Slither, Arbitrum, Optimism, NEAR).
- **Relationships 1064 to 1868 (+804).** Each group owns only its own source edges; global validation passes with no duplicate triples, no optional-as-required and no INTEGRATES_WITH marked required. Every new technology has at least 3 edges (mean 6.7).
- **Sourcing:** every new record has >=2 fetched sources dated 2026-12-06, an `uncertain` list and `versions: []` (no current version guessed). 1030 unique URLs used by the expansion were checked: 1027 returned 200; the three that did not are `meta` official/documentation URLs already noted in the relevant `uncertain` fields (ceph.io 500, linuxcontainers.org and its /lxc/ path unreachable), not source or evidence URLs. Several first-release dates are sourced lower bounds from Wikipedia infoboxes or registry publish dates, each hedged in `uncertain`.
- **Measured at the final state:** `npm run validate` ok (411 technologies, 1868 relationships); `npm run data` with no warnings; `npm test` 17 passed; the Drizzle seed (6206 statements) and trigram/full-text queries run on PGlite; the strict static build passes with 411 prerendered technology pages; an HTTP pass over the 524 sitemap routes found one h1, a favicon link and status 200 on every route.
- **Not re-run on this pass:** the DADA panel, the Playwright browser e2e (no browser binary in this environment) and the full Mobile Floor contrast/tap-target sweep. The 144 new pages use the templates the earlier full sweep passed; the HTTP route pass covers status, headings and favicon links but not browser layout measurement.
- **Honesty:** the new records are AI-authored from fetched pages; code and config snippets were not all executed; first-release dates that are registry lower bounds are marked as such. Each record carries its own `uncertain` list.

## Expansion (2026-12-07, fourth pass)
Owner brief: "expand on entries"; then "need to expand the home page as well update site forntpage make text a little betetr too". Content and the landing page only; the design system, the templates, the deploy configuration and the other routes were not changed.
- **Technologies 411 to 435 (+24).** Two registry groups, 12 slugs each: AA covers compilers and build/test tooling (LLVM, GCC, Clang, Cargo, pip, GNU Make, Ninja, Meson, pytest, Cypress, Selenium, GDB); AB covers protocols, messaging and data (SMTP, IMAP, FTP, LDAP, Kerberos, WebAuthn, ZeroMQ, ActiveMQ, dbt, Trino, Snowflake, Wireshark).
- **Relationships 1868 to 2012 (+144).** 73 AA edges and 71 AB edges; each group owns only its own source edges, every new technology has at least 5 edges, and global validation passes with no duplicate triples, no optional-as-required and no INTEGRATES_WITH marked required.
- **Comparisons 17 to 21 (+4):** gcc-vs-clang, cypress-vs-playwright, trino-vs-clickhouse, zeromq-vs-kafka. **Lessons 30 to 32 (+2):** build-systems-and-toolchains, email-and-messaging-protocols.
- **Sourcing:** every new record has 3 to 7 fetched sources dated 2026-12-07, an `uncertain` list and `versions: []`. 173 distinct URLs used by the expansion (sources, learning resources, meta URLs, evidence and further reading) were checked and all 173 returned 200. First-release lower bounds, unverified licences and current versions are each hedged under `uncertain`. Two `meta` URLs from the third pass that were unreachable were replaced with fetched official documentation (Ceph) and the fetched project README (LXC), with the reason kept in `uncertain`.
- **Landing 8 to 12 sections.** New sections: what an entry tells you (the common record shape, with a data-driven PostgreSQL example), connections typed and evidenced (five real edges showing type, requirement, confidence and source), terms and milestones (glossary terms and a spread of history milestones), and what this atlas does not claim (the no-fabrication limits). The infrastructure section now links to the six diagrams; the stacks, comparisons and lessons sections show 12, 10 and 9 items instead of 8, 5 and 6. Copy was made concrete rather than promotional: "Popular technology stacks" became "Named technology stacks" (no adoption claim), the hero states what is sourced and dated, and section leads explain what each part of the atlas actually contains. Counts are read from the data, not hard-coded, and new inline links keep the 44 px target.
- **Measured at the final state:** `npm run validate` ok (435 technologies, 2012 relationships); `npm run data` with no warnings; `npm test` 17 passed; the Drizzle seed (6538 statements) and trigram/full-text queries run on PGlite; the strict static build passes with 435 prerendered technology pages; an HTTP pass over the 554 sitemap routes found one h1, a favicon link and status 200 on every route; the built home page has one h1 and 12 h2 sections.
- **Not re-run on this pass:** the DADA panel, the Playwright browser e2e and the full Mobile Floor contrast/tap-target/overflow sweep (no browser binary in this environment). The new landing sections use the same grid, panel and button primitives the earlier full sweep passed, and their inline links use `min-h-[44px]`; the HTTP route pass covers status, headings and favicon links but not browser layout measurement.
- **Honesty:** the new records are AI-authored from fetched pages; code and configuration snippets were not all executed; first-release dates that are infobox or registry lower bounds are marked as such. Each record carries its own `uncertain` list.

## Front page: the complete index and a clean check (2026-12-07)
Owner brief: "fix all that but mostly need to actaull display all the tech on the home page and eredo text maki ti look nive".
- **Every technology on the front page.** A full-bleed "The complete index" band sits directly under the hero: all 435 names, grouped by the 11 categories, sorted alphabetically within each group, with a client-side name filter, a "Showing N of 435" live count, a clear-filter path and links to each sourced entry. The names are in the prerendered HTML (no fetch on load); the filter only narrows what is already there. The built home page is 292 KB of HTML and contains 435 distinct `/technologies/<slug>` links.
- **Text and composition.** The hero reads "Every technology, and how it connects." with the second half in the accent colour, a sourced-counts subhead and a primary button that jumps to the index. A short "How to read the atlas" opening explains what the twelve numbered sections that follow are for. Section leads were tightened (one shape for every entry; each link states type, requirement and confidence; named stacks are conventions, not adoption rankings; a shorter builder explanation). Index headings use an eyebrow, a two-size heading and a plain lede; chips keep the 44 px tap height and the same panel/hairline primitives.
- **Checks fixed, not waived.** `@types/node` and `playwright` added as dev dependencies; `npm run check` now reports 0 errors and 0 warnings (was 31 errors and 2 warnings): generated-JSON casts go through `unknown` and the hero type now includes the cluster radius and count, the relationship groups on a technology page are typed objects instead of a destructured tuple union, the two `bind:this` elements are `$state`, and the invalid `params` plugin option was removed from `vite.config.ts` (the deprecated `$lib` alias stays because the typecheck still resolves through it). `tests/e2e.mjs` takes `E2E_PORT` so a busy or browser-blocked port does not stop the sweep; `tests/serve.mjs` no longer writes headers twice when a file disappears mid-request.
- **Browser sweep run.** Chromium was installed on the D: volume (`PLAYWRIGHT_BROWSERS_PATH`) because the C: volume was full. The first complete e2e pass found three real overflow failures at 390 px (`/technologies/vertx` 28 px, `/technologies/the-graph` 205 px, `/technologies/openzeppelin` 17 px): long package paths, URLs and method chains inside prose did not wrap. `main p, main li, main dd, main dt` now inherit `overflow-wrap: anywhere` alongside inline code. The final pass reports `all passed`: 554 routes at 390 px (one h1, no console errors, no sideways scroll), the landing figure inside the first screen at 1280x800 and 375x844, the map expanding and switching to list view, the builder preset and SVG export, and search finding kubernetes.
- **Measured at the final state:** `npm run validate` ok (435 technologies, 2012 relationships); `npm run data` no warnings; `npm test` 17 passed; `npm run check` 0 errors / 0 warnings; the Drizzle seed (6538 statements) and PGlite queries run; the strict static build passes; the HTTP route pass over 554 sitemap routes finds one h1, a favicon link and status 200 everywhere; the built home page has one h1, 14 h2 sections and all 435 technology links.
- **Not re-run:** the DADA critic panel and the separate contrast/tap-target sweep. The e2e pass covers overflow and console errors on every route; the new index chips use the existing 44 px minimum.
