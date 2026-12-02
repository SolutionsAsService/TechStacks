# Critic: Evidence (Tufte), R1

- Anchor used: Tufte, The Visual Display of Quantitative Information: lie factor (effect shown / effect in data) and data-ink ratio.
- Observed: landing hero graph (src/lib/components/HeroGraph.svelte:15, site/index.html, shots/landing-1280.png); history timeline (shots/history-1280.png). Recomputed: category chips sum to 205, matching the evidence file; 765, 22 and 45 also match.

## Findings
- F1 [defect] All 11 halos are r=74 and every category has exactly 5 marks (counted in the SVG), while printed counts run 11 (Security) to 26 (Frontend). Effect on the page 1.0, in the data 2.4; 55 of 205 technologies shown with no "sample" statement.
- F2 [defect] Marks fall outside their own halos (Backend and Frontend marks inside other halos in the shot), so enclosure contradicts colour and label.
- F3 [defect] History timeline: labels overprint in the 1991-96 and 2004-10 clusters; the linear year axis has no ticks, so gaps and spans cannot be read.
- F4 [claim] The chip row with numerals is the honest encoding; the hero graph adds decoration, not data.
- F5 [premise] On phones the graphic is hidden, so it should not be presented as a data view.

## Verdict: OBJECT

## Requested change
- F1: size halo area and mark count by category count, or label "5 of N shown" and caption it an illustration.
- F2: keep each category's marks inside its halo.
- F3: add year ticks; dodge or thin labels so none overprint.
- F4, F5: none beyond the above.
