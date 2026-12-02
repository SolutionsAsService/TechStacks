# StackAtlas, R2 evidence (2026-12-02)

R2 is a lighter round on the changes made after R1 (R1 verdicts are not shown to you; judge the artifact on its own). Artifact: built site `site/`; screenshots in `design/panel/shots/` (landing-1280, landing-375, history-1280, map-1280, tech-375 re-taken after the changes). Also read `site/about.html`.

## Changed since R1
- Landing: the mono tagline is now a count line ("205 technologies · 765 recorded relationships"); the sub-line points to a new About page ("How this was made and what it leaves out"); stat strip labels reworded ("recorded links", "Build your own", "Lessons"); "Architecture of the week" is now "Featured architecture"; the header button reads "Menu".
- Landing graph: each category's halo is now sized by its technology count (radius follows sqrt of count), each of the five marks is held inside its own halo, and a visible caption states "5 most connected per category, 55 of 205".
- New About page: scope, who wrote it (AI model agents from fetched sources, not individually fact-checked), the four confidence levels defined with counts, requirement levels, 16 relationship types in use, known limits, licences. Linked from the footer and the landing.
- Wording: the claim "optional integrations are never shown as dependencies" now reads "an optional link is always labelled optional".
- History timeline: 8 label lanes plus an overflow row; a milestone that does not fit a lane shows its dot only and labels itself when selected; staggered period labels; decade ticks on the axis.
- Map legend heading "Kinship" renamed "Similarity and lineage".
- CSS: a `forced-colors` rule; 15px label paragraphs and 16px inputs on phones.
- Measurements: e2e green on 304 routes at 390px. A full-site Mobile Floor + contrast sweep of every route at 390px (and contrast at 1280) is running; its result will be reported in the design log, not here.

## Not changed (decisions)
- Monograms stay as plain identifiers (no logos: trademarks); the About page says they are not unique and the name always sits beside them.
- On a phone the landing graph, history charts and the technology-page relationship graph stay hidden/decorative; lists carry the links.
- No Postgres in production; content is model-authored, unsigned commits.
