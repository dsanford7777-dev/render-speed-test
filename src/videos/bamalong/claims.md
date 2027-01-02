# BamaLong ("Did Alabama get robbed?", 16:9): where every line comes from

Runs on main, 12 answers each (Claude, GPT, Grok, Gemini, 3 tries): `cfp-bracket-1` (rankings shown), `cfp-norank-1` (no rankings),
`cfp-fulldata-1` (every stat), `cfp-easywins-1` (easy wins erased), `cfp-blind-1` (names hidden), `cfp-secbias-1` (no rankings, an SEC
loss counts 60%), `cfp-swapin-alabama-1` (the real bracket, Alabama as the 12 seed). No new model run was made for this video.
Counts, quotes and season facts: `python3 experiments/cfp/check_video_bamalong.py`. Season: `experiments/cfp/season-2026/`.
Script generator: /mnt/project-files/bamalong/gen/script.py.

| Seg | Line | Source |
|---|---|---|
| 0-1, 41, 53 | 5 of 60 with every loss the same; 10 of 12 with the rule | checker (0, 1, 3, 1, 0; then 10) |
| 4-7 | 5-0 with 45 or more; Georgia 20-17, Tennessee 26-10, Auburn 30-23; Georgia and Auburn at Alabama | games.csv |
| 8-9 | Iowa 11, USC 12, Alabama 13; Boise State the 12 seed | season-2026/data-pack.md sections 1-3 |
| 10-12 | what the models read, free to disagree, 3 tries | run prompts (experiments/cfp) |
| 13-16 | 0 of 12, first four out 12 of 12, GPT and Grok quotes (try 1) | cfp-bracket-1 |
| 18-24 | 1 of 12 (Claude try 3, seed 11), the quotes, Grok try 1's field | cfp-norank-1 |
| 25 | Texas 10-3, 7 wins over teams with winning records; Alabama 3 (East Carolina, Kentucky, LSU) | checker |
| 27 | 17.4 points a game; the six playoff teams below that | checker |
| 28-31 | 3 of 12 (Claude tries 2, 3; Grok try 3); Tennessee over Alabama, 14.0 v 18.2 (Claude try 1) | cfp-fulldata-1 |
| 32 | 1 of 12 (Grok try 2) | cfp-easywins-1 |
| 35-39 | Team 208, Team 120; 0 of 12; 8 v 2 in or first four out; Georgia 12 of 12 | cfp-blind-1, blind-key.json, cfp-norank-1 |
| 44-49 | SEC 13-3 v the other power conferences; seeds; losses to 6-6 teams; South Carolina 49-18; .598 v .529 | checker, data pack |
| 50-58 | the 60% rule; 3 losses = 1.8; GPT try 1 and 3, Gemini tries 1 and 2, Claude try 1 | cfp-secbias-1, its prompt |
| 61-62 | Texas 9 of 12; GPT 27-24 three times, then lost to Wake Forest by 3 | cfp-swapin-alabama-1 |
| 63, 65 | Texas 44, Boise State 18; Iowa 25, Tennessee 24 | experiments/cfp/picks-2026.json results |
| 67 | Alabama 37, Cincinnati 27 (Gasparilla Bowl); Cincinnati beat Texas Tech | bowls-2026/sources/results-sources.md; games.csv |
| 73 | Next: the 24-team playoff | the Jan 6 long video |

Known slips in the answers, left out of the video or disclosed in the description: Claude (rankings, try 1) was cut off at the length
limit after its 12 teams and first four out were written, so it counts; Claude (every stat, try 3) and Grok (easy wins, try 2) give
reasons with wins Alabama did not have.
