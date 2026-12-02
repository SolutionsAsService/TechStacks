# Critic: Usability (Krug), R2

- Anchor used: Don't Make Me Think (Krug): the five-second test, "billboard" first screens, and "don't make me wonder what's clickable".
- Observed: landing-1280 and landing-375 (first screen); tech-375 (trunk on an inner page); history-1280; map-1280; site/about.html text. Evidence-R2 states the changes. I could not verify its counts against the data. The 11 category chips do sum to 205.
- Findings:
  - F1 [claim] Five-second test passes: the count line, the H1 "Explore the Architecture of Technology.", the primary button "Explore Technology Map" and the category chips say what this is and what to do next. The tech-375 trunk is clear: breadcrumb, name, category, one-line definition.
  - F2 [defect] The sentence "How this was made and what it leaves out." sits inside the grey sub-paragraph. In landing-1280 and landing-375 it does not look like a link, so what is clickable is unclear. Style it as a link or make it a third button.
  - F3 [defect] On landing-1280 the "Networking" label in the graph is clipped at the bottom edge ("Netwo..."). On landing-375 the caption is cut off at the screenshot edge, which is acceptable if the page scrolls.
  - F4 [defect] On history-1280 the period labels still collide ("Contain" runs into "AI infrastructure"; "Cloud-native infrastructure" is crowded) and the decade ticks are near-invisible. The viewer has to decode it.
  - F5 [claim] Menu, Search, the stat strip ("Build your own") and the "Similarity and lineage" legend heading are plainer words. Needless words are down.
  - F6 [premise] The landing graph is illustrative only. The caption says so honestly, but it is not a navigable control, and on phone it is merely decoration above the chips.
- Verdict: OBJECT
- Requested change: F2 make the About pointer visibly clickable. F3 pad or reposition the clipped label. F4 shorten or stagger the colliding period labels and darken the ticks. F5 and F6: none.
