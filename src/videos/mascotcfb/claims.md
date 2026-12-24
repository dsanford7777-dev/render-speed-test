# All four AIs picked the same dumbest mascot: where each line comes from

Runs: `experiments/runs/mascots-college-1` (rulebooks, then 127 mascots without photos) and `mascots-college-2` (12 finalists:
`own` = own rulebook, no photos; `swap` = another AI's rulebook, no photos; `photo` = own rulebook with photos). All answers valid.
Every AI's try 1 is the official answer; tries 2 and 3 are used only in line 7. "Points": 12 for a first place down to 1.

0. `own-1`: Claude 29 and Gemini 37 have Stanford first; GPT 30 and Grok 33 have Western Kentucky first. `photo-1`: Stanford first for all four (31, 33, 35, 37).
1. Rulebooks: `mascots-college-1/*/rulebook*`. Four categories of 0 to 10. Gemini "Intimidation Failure"; GPT "Unintended silliness". Shortlist = each AI's top five; Purdue (Grok's sixth) took the place of Ole Miss, whose shark no longer appears on the sidelines (README-mascots.md).
2. `own-1` Claude: "A generic red blob that is not any animal, hard to portray or cheer for."
3. `own-1` GPT, Iowa State third: "A cardinal is clear, but a bird has little connection to a cyclone."
4. `swap-1` Claude with Gemini's rulebook, Wake Forest first (32): "Frail elderly deacon in tails is a pathetic symbol of athletic dominance." `swap-1` Gemini with Grok's rulebook, Wake Forest twelfth (8): "A church deacon in a top hat and tails is sophisticated and accurately represents the nickname."
5. Grok: `mascots-college-1` try 1 Stanford first (33); `own-1` tenth (15); `photo-1` first (35), "It looks less like a mascot than a craft project that escaped the band."
6. `photo-1` reactions. Claude "It looks like a tree that wandered off a parade float and got lost mid-sprint." Gemini "It looks like a tropical piñata gained sentience and decided to crash a football game." GPT "It looks like a collapsing tropical costume rather than a recognizable tree mascot."
7. `photo-2`, `photo-3`: Claude, GPT and Gemini Stanford first in both. Grok Indiana (33), then Western Kentucky (27, level with Indiana; Grok's own order decides).
8. `photo-1` Gemini, Syracuse second (35): "Nothing strikes fear into an opponent quite like a cheerful piece of citrus fruit." GPT, Syracuse eleventh (6): "The fruit identity, orange name, and facial features align cleanly despite a slightly awkward silhouette."
9. `photo-1` GPT, Purdue fourth: "The oversized plastic head and oddly human styling turn the boilermaker into accidental nightmare comedy."
10. Photo round points: Toledo 10, the fewest of the twelve.
11. Stanford has no official mascot; the Tree belongs to the band and is redesigned by each new student (list.tsv, Wikipedia "Stanford Tree"). `photo-1` Gemini, case against: "an intentional, self-aware joke by the marching band".
12. Next: the NFL episode (run `mascots-nfl-1`), planned for the day after.

Photos: `src/videos/mascotfb/photos.ts` (credits on screen and in the description).
