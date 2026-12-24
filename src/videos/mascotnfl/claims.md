# 4 AIs pick the NFL's dumbest mascot: where each line comes from

Run: `experiments/runs/mascots-nfl-1`, all 28 teams that have a mascot (`own` = own rulebook, no photos; `swap` = another AI's
rulebook, no photos; `photo` = own rulebook with photos; `bonus` = the question about teams without one). Every AI's try 1 is the
official answer; tries 2 and 3 are used only in line 10. "Points": 28 for a first place down to 1, four AIs added up.

0. `own-1` points: Miami 109 (Las Vegas 105). `photo-1` points: Kansas City 109 (Miami 99). "Hips": all four mention the wide hips.
1. Rulebooks: four categories of 0 to 10. Grok "Joke Freshness: How worn-out, generic, or one-note"; Gemini "Intimidation Failure".
2. `own-1`: Miami first for Claude (27), second for GPT, Grok and Gemini. Claude: "Dolphin with legs is a self-contradictory species". Seven feet tall: data pack.
3. `own-1` GPT: Pittsburgh first (35). About 70,000 name entries in 2007: data pack and its two sources.
4. `own-1` Grok and Gemini: Las Vegas first (22, level with Miami in Grok's list, its own order decides; 25). From the children's cartoon NFL Rush Zone. Gemini: "making it look like a clumsy, manufactured gimmick."
5. `swap-1`: Claude with Gemini's rulebook Miami first; GPT with Claude's Miami first; Gemini with Grok's New Orleans first (26). Grok's own swap answer (GPT's rulebook) gave most mascots 36 to 40 and is not used.
6. `photo-1`: Kansas City first for Claude (25, was second) and Gemini (27, was third). Gemini: "He looks less like an NFL mascot and more like someone's uncle wandering into a tailgate in his pajamas."
7. Grok: `own-1` Kansas City 26th, `photo-1` third (21). "The hips and party pants overwhelm any wolf or Chiefs idea."
8. Grok `photo-1` first Washington (24): "A livestock pep rally somehow joined the military." GPT `photo-1` first Atlanta (23, level with Kansas City, its own order decides; 21st without photos): "an unusually bewildered, shaggy look."
9. Gemini `photo-1`: "Nothing says 'mythological Titan' quite like a giant, vacant-eyed raccoon." "Giving a dolphin human legs and giant plush mittens is a biological crime."
10. All valid photo answers (10 of 12; GPT's second and Grok's third were not valid): average place points Kansas City 25.7, Miami 25.6.
11. `photo-1` points: Detroit 16, the fewest of 28.
12. K. C. Wolf is named for the Wolfpack fan group (data pack). Gemini `photo-1`, case against: "giving it a genuine local connection."
13. `bonus-1`: Claude, GPT and Gemini "smarter", Grok "dumber" (try 1; later tries varied). Packers, Giants, Jets and Chargers have no mascot.

Photos: `src/videos/mascotfb/photos.ts` (credits on screen and in the description).
