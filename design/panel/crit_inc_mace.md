Critic: Inclusion (Mace), R1

- Anchor used: Mace et al., Principles of Universal Design, P4 Perceptible Information and P2 Flexibility in Use. Redundant channels, and an equivalent way to use what the graphic shows.
- Observed:
  - Real Tab presses on landing, /databases, /builder, /map at 1280, and landing at 375: 25 stops each, 0 with no indicator. Every stop had a 2px solid light-blue outline (`:focus-visible`, 3px offset). Interactive controls measured 44px tall (Explore 101x44, menu button 44x44).
  - Sub-24px targets: landing category labels inside the SVG graph (79x17), which duplicate the 44px chips beside them; they are absent at 375. On /map, ten "Evidence" links are 58x18 but sit inline inside sentences, about 141px apart, so the WCAG 2.5.8 inline exception applies.
  - Reduced motion: the CSS rule forces animation-duration to .001ms and iterations to 1. The 74 edge-flow animations on the landing graph are therefore effectively static.
  - Colour and second channel: the landing graph labels each category by name and count, and the map has a List mode beside Graph. Requirement and confidence are written as text ("required, verified").
- Findings:
  1. [claim] Forced colours: the CSS has no `forced-colors` rule. I could not confirm the result, because my forced-colours screenshot rendered with normal palette. The outline and the bordered chips should survive, but I did not verify this.
  2. [defect] Map graph edges (17 relationship types) appear to be told apart by colour and dash. I did not test whether the type is also available as text in the graph. The List mode and the side panel do carry it as text.
  3. [defect, minor] On the landing graph at 1280, the SVG labels are 17px tall (below 24px), so they are not strictly compliant, but the 44px chips beside them link to the same places.
  4. [premise] The evidence's "12/12 floor, 0 contrast failures" covers a one-in-four sample at 390px only, not desktop or forced colours.
- Verdict: PASS. Focus visibility, target size and spacing, and reduced motion all hold. The open items are unverified or minor.
- Requested change:
  - F1: add an `@media (forced-colors: active)` block (keep outline, set node borders to `CanvasText`) and show a screenshot of it.
  - F2: expose the edge type as text on the graph, or state that List mode is the equivalent.
  - F3: none required.
  - F4: extend the check to 1280 and to forced colours.
- Blind spot (not covered): meaning and ambition.
