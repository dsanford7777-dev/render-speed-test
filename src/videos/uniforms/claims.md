# AI ranked college football uniforms, then we covered the logos: where each line comes from

Run `experiments/runs/uniforms-1` ($0.51), read from `summary-rescored.json`; method, photo handling and limits: `experiments/cfp/README-uniforms.md`.
Rounds: `names` (no pictures), `blind` (covered photos A to L), `guess` (which school is each), `named` (covered photos plus names).
Each AI's try 1 is the official answer; tries 2 and 3 are used only in lines 5 and 8. Points: 12 for a first place down to 1.
Order of places below: Claude, GPT, Grok, Gemini.

0. Points by name: Penn State 28, fifth. Points from the covered photos: Penn State 5, last. GPT: lines 7 and 8.
1. The field: most all-time wins, top division, through Nov 22, 2026. The photos also have conference patches and maker marks covered and faces blurred.
2. Penn State `names` 10, 4, 8, 2; `blind` 12, 12, 11, 12. Gemini `names-1`: "Minimalist perfection: plain white helmet with navy stripe, unadorned navy jersey, white pants." Gemini `blind-1` last place: "leaves it looking overly bare next to more cohesive designs."
3. LSU `names` 11, 12, 9, 8; `blind` 2, 1, 3, 4. GPT `blind-1`: "White, gold, and purple create a vivid classic palette". On points LSU and Ohio State tie for first (42 each).
4. Notre Dame `names` 2, 3, 1, 3; `blind` 10, 9, 10, 3. Grok `blind-1`: "Gold helmet, navy jersey, gold pants; strong but busy."
5. Gemini put Michigan first in all three tries of `names`, `blind` and `named` (9 of 9). Gemini `blind-1`: "a self-contained graphic silhouette that needs no logo to command attention" (the winged helmet).
6. `guess` try 1: Gemini 12 of 12; Claude 11 (Oklahoma as Arkansas); GPT 11 and Grok 11 (both Nebraska as Wisconsin).
7. `named` against `blind`, try 1. Gemini: Michigan, Ohio State, Notre Dame both times. GPT: LSU 1 to 10, Notre Dame 9 to 2, Penn State 12 to 5.
8. Total places the 12 teams moved between two lists, tries 1, 2, 3 (72 is the most possible).
   GPT: name list to photos-plus-names 10, 22, 18; photos to photos-plus-names 50, 48, 54. So it goes back to the name list each time.
   Gemini: name list to photos-plus-names 32, 42, 40; photos to photos-plus-names 12, 8, 0. So it stays with the photos each time.
9. The fans' side is our framing, not a quote. GPT `blind-1` on Penn State: "Plain navy and white are tidy, but minimal visible striping leaves the combination comparatively generic." GPT `named-1`: "Plain navy-and-white minimalism, including the blank helmet, makes the uniform unusually pure and memorable." Same photo both times.
10. Next: the NFL receivers episode, planned for the day after.

Scoring note (in the description): Claude answered with bare letters ("C" for "Uniform C") in the photo rounds, which the run's own
checker turned down each time. Those answers were counted afterwards from the saved replies, first reply each. Nothing was asked again,
and no answer that the run had accepted was changed.
