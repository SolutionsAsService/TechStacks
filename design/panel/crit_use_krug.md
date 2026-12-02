Critic: Usability (Krug), R1

Anchor used: Steve Krug, Don't Make Me Think: the five-second test (what is this, what do I do next) and "get rid of half the words, then half of what's left" (happy talk).

Observed: design/panel/shots/landing-1280.png, landing-375.png, tech-375.png, plus evidence-R1.md.
- Landing 1280: the h1 "Explore the Architecture of Technology." sits beside a graph. The two buttons, "Explore Technology Map" (filled) and "Discover Technology Stacks", sit under the h1 and are visible at once. Eleven category chips with counts look clickable. A stats strip of seven links sits at the bottom of the first screen. The nav is persistent and names its sections.
- Landing 375: h1, two buttons and chips are all in the first screen. The nav is behind a hamburger. The graph is a thumbnail, and the evidence says its marks are decorative on a phone.
- Tech page 375: breadcrumb, name, category, one-line definition, then "What it is". The trunk test passes. The page says what it is, where I am, and what it is.

Findings:
F1 [defect] The mono tagline "UNDERSTAND EVERYTHING. CONNECT ANYTHING. BUILD ANYTHING." above the h1 is happy talk. It is small and low contrast, and it repeats the h1 and sub-line; it adds nothing.
F2 [claim] The five-second test mostly passes: "reference to technology, click the map or stacks". But "Architecture of Technology" is abstract. Only the sub-line ("languages... frameworks... OS") says what is inside, and the scale (205 technologies) appears only in a stats strip that carries no "205" in the headline area.
F3 [defect] The stats strip labels are inconsistent. "Stack builder 22 layers" and "Technology map 765 relationships" use units I must decode. The words "Explore" (top-left button) and "Learning" are ambiguous: "Explore" is a menu, not a destination, and it sits next to the logo.
F4 [claim] On the phone the graph is a decorative picture that looks interactive; evidence says its marks fall under the tap size. Visitors will tap it and nothing will happen. The chips below do the real work.
F5 [premise] The two equal-weight buttons plus 11 chips plus 7 stats links plus nav give about 25 links in the first screen; the primary action still wins, thanks to the fill colour.

Verdict: OBJECT (minor; the page works, but the first screen carries needless words and an unclear affordance)

Requested change:
F1: delete the tagline, or replace it with a plain "205 technologies, 765 relationships, 11 categories".
F2: put the count in the sub-line.
F3: rename "layers" and "Learning" in plain terms ("Learn"), and label the menu button "Menu".
F4: on phones, make the graph non-link-looking (dim, with no cursor/affordance), or make it open the map on tap.
F5: none.
