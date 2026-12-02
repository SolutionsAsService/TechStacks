# Critic: Evidence (Tufte), R2

- Anchor used: The Visual Display of Quantitative Information: the lie factor (size of effect shown / size of effect in the data) and the data-ink ratio; Tufte Style: show the data, direct labels, no decoration standing in for numbers.

- Observed: Landing graph (site/index.html SVG, landing-1280.png), history-1280.png, about.html, map-1280.png. Recomputed from site/index.html and about.html: category counts sum to 205; confidence 301+275+157+32 = 765; requirement levels 222+212+189+103+39 = 765. Printed figures agree.

Halo radii as built (count -> r): Security 11 -> 66, AI 12 -> 67, OS 16 -> 72, Languages 18 -> 74, Frontend 26 -> 82. That is roughly r = 55 + 1.07n, not sqrt(count). Frontend vs Security: data ratio 2.36; area ratio (82/66)^2 = 1.54; lie factor about 0.65. The effect is understated.

- Findings:
F1 [defect] Halo size does not follow count; the encoding has a large offset, so the 26-vs-11 gap shows as a 1.5x area gap. Radius would be proportional to sqrt(count), baseline zero.
F2 [claim] Caption "Circle size follows the category count" is true in direction only; the change note says "sqrt of count", which the built radii do not show.
F3 [defect] The five marks per category are fixed at five, so they carry no quantity; the caption says so ("5 most connected, 55 of 205"). Honest, but the marks are decoration. Two Languages marks sit at 498,135 and 496,135, so one hides the other and the visible count is under five.
F4 [defect] History: decade tick labels at the axis foot are clipped and overlap bold marks ("1980", "2000"); some milestone labels truncate ("Transformer architecture in.", "QUIC standardiz"). The time axis itself is linear (about 14.4 px/year), which is good.
F5 [claim] Counts in the strip, chips and About agree with the data. No defect.

- Verdict: OBJECT

- Requested change:
F1/F2: set halo area proportional to count (r = k*sqrt(n), no offset) or drop the claim from the caption.
F3: separate coincident marks; or show the five as a plain list and keep the chips as the numbers.
F4: pad the axis so the decade labels are fully visible and do not collide with marks; allow longer labels.
