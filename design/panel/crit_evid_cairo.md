# Critic: Evidence (Cairo), R1

- Anchor used: Cairo, How Charts Lie: a chart is a claim, so show what it covers and omits, and keep every printed number reproducible.
- Observed: I recomputed counts from data/ and src/lib/data/generated/relationships.json and read site/index.html and site/technologies/angular.html. I did not rerun the build or tests; those figures are from the evidence file.
  - The 205 technologies equal the sum of the 11 category counts (18+26+21+19+20+19+11+23+12+16+20).
  - 765 relationships, 22 stacks, 17 architectures, 11 comparisons and 22 builder layers (src/lib/architecture/layers.ts) all match.
  - Zero relationships lack an evidence URL; no duplicates or self-loops.

Findings:
F1 [claim] Landing and Angular page say "Optional integrations and common combinations are never shown as dependencies", yet 5 DEPENDS_ON edges are `optional` (angular→typescript, fastapi→uvicorn, grpc→protobuf, kafka→zookeeper, pulsar→zookeeper). Angular's page lists "TypeScript depends on optional" under "Depends on, built with, runs on". It is labelled, but the sentence is false as written.
F2 [defect] The landing graph draws 55 of 205 technologies (visible only in aria-label "A map of 55 technologies"). Sighted readers see "Languages · 18" beside 5 dots and no stated sampling. Dot count and label disagree; a visible caption "55 of 205 shown" is missing.
F3 [claim] "17 relationship types" (evidence file) is the schema's REL_TYPES count. The data uses 16; ORCHESTRATED_BY has zero edges. Say "16 in use".
F4 [premise] Confidence is verified 301, documented 275, common-practice 157, conceptual 32. Evidence URLs are 146 Wikipedia plus 200 raw.githubusercontent.com. "Verified" is not defined on the page, so a reader cannot reproduce what verified means.
F5 [claim] Known limits (lower-bound release dates, no `uncertain` field on glossary or infrastructure) are disclosed only in the evidence file. I found no About or Method page in site/. A reader cannot see them.

Verdict: OBJECT

Requested change:
F1: reword the sentence ("optional links are marked optional"), or move those 5 edges out of the Depends-on block.
F2: add a visible caption on the landing graph, "55 of 205 technologies shown".
F3: change to "16 relationship types in use" wherever 17 is printed.
F4: define each confidence level beside its badge.
F5: publish a visible limits note (lower-bound dates, unverified fields).
