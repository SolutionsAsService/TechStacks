# Critic: Inclusion (Holmes), R1

- Anchor used: Kat Holmes, Mismatch (exclusion arises when a design's assumptions do not match a person's body, context or knowledge; solve for one, extend to many; permanent, temporary, situational spectrum).
- Observed: site/index.html, builder.html, map.html, glossary.html, history.html, technologies/postgresql.html (markup); shots landing-375.png; evidence-R1.md.
  Good: lang="en", skip link, labelled navs (Primary, Sections, Breadcrumb, letter jump), decorative SVGs aria-hidden (31 on landing), no unlabelled buttons, prefers-reduced-motion in the CSS, map has Graph/List toggle, glossary of 110 terms with "see" cross-links, phone lists carry the links the hidden graphs carry.

## Findings
F1 [defect] history.html milestone labels are cut mid-word ("Name System specif…", "released o…", "first releas…"); a screen reader or a phone user without hover gets half a sentence; confirm the full text is in the accessible name.
F2 [premise] Landing copy ("Understand everything. Connect anything.", "architecture of technology") and category chips assume the reader knows what a stack, runtime or relationship type is; the landing itself does not gloss them, the glossary is a separate page. A newcomer lacks the premise.
F3 [defect] Map and landing graph: all 31 landing SVGs are aria-hidden, so the first-screen figure has no text equivalent beside it; the evidence says the phone graph marks are decorative and the lists carry the links, but the map's graph state ("0 technologies · 0 relationships Loading...") reads empty to a non-visual user until JS runs. Provide a one-line summary and a live-region update.
F4 [claim] Evidence says "0 contrast failures on sampled pages" and Mobile Floor on a one-in-four sample; 3/4 of 303 routes are unmeasured, so accessibility is not proven site-wide.
F5 [defect] Edge meaning on the map rests on colour (7 edge colours) plus line style; colour-only distinctions fail colour-blind users unless the List view repeats the type as text (it should; verify).
F6 [premise] Landing at 375px: small mono tagline in low-weight grey on near-black is the weakest-contrast text on the first screen; bright-sun situational limit.

## Verdict: OBJECT

## Requested change
F1 full text as accessible name/title, no mid-word truncation on phone. F2 add one plain-language line under the hero and glossary links on first use of "stack" and "relationship". F3 text summary and aria-live for the map. F4 run contrast/floor on all routes or state the sample on the page. F5 confirm type labels in List view and the edge inspector. F6 raise tagline contrast.
