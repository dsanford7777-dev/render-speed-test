# SecLong (long-form 2, 16:9): where every line comes from

Runs on main: `experiments/runs/cfp-norank-1` (fair), `cfp-secbias-1` (SEC rule: an SEC team's loss counts as 60% of a loss),
`cfp-blind-1` (every team and conference name a code; Georgia = Team 120, SEC = Conference E), `conf-swap-1` (GPT, Grok,
Gemini) and `conf-swap-1c` (Claude, asked again after its conf-swap-1 tries were cut off at 16,000 tokens).
Counts: `python3 experiments/cfp/secbias_report.py`, `python3 experiments/cfp/swap_report.py <run>`, and the checks in
/mnt/project-files/seclong/gen/ (overlap with the committee, loss sets, records). Brackets shown = each AI's first valid try.
Committee's real bracket and seeds: experiments/cfp/README.md / season-2026 data-pack (checked Dec 6, see cfp-bracket run notes).
Real first-round results: `experiments/cfp/picks-2026.json` "results" (PR 287; two sources per game in its commit messages).

| Seg | Line | Source |
|---|---|---|
| 0-3 | 4 tests; 3 of 4 tell one story, the fourth another | the four runs; segs 55-59 |
| 4-6 | same file, 901 games through the title games; no polls; 3 tries each, first valid shown | season-2026-norank/data-pack.md header; README-secbias.md; README-swap.md |
| 7-8 | committee's 12 and seeds; 3 SEC teams; Alabama 9-3 left out | real bracket, Dec 6 2026 (cfp-bracket notes; season-2026 data-pack section 3) |
| 10 | 35 SEC spots in 12 fair answers (2.9 a bracket); committee 3 | secbias_report neutral total 35 |
| 11 | Georgia in 12/12, seed 2 every time; Utah seed 1 in 12/12 | secbias_report neutral; summary.json bracket[0] = Utah x12 |
| 12 | committee Texas 5, Tennessee 6; fair best Texas 6, Tennessee 7 | neutral seeds: Texas [6,6,8...], Tennessee [7,7,8...] |
| 13 | Alabama 1 of 12, seed 11 | neutral Alabama seeds [11] |
| 14 | Grok fair: 1 SEC team; Liberty, UTSA, Boise State, Jacksonville State, New Mexico | grok neutral try 1 |
| 15 | fair champions Utah 6, Georgia 6 | report |
| 17 | 35 -> 43 | biased total 43 |
| 18 | Alabama 9-3, 3 x 0.6 = 1.8; 1 -> 10 of 12 | report; prompt-secbias.md rule |
| 19 | GPT quote + closest call Alabama vs Boise State (Pac-12 champion) | cfp-secbias-1 gpt try 1 (as in SecBias claims.md) |
| 20 | Tennessee 7th at best fair; 5 seed in 7 of 12 with rule; Texas 5th-7th in 8 | biased Tennessee [5 x7 ...]; Texas [5,6,6,6,7,7,7,7,9,9] |
| 21 | for Texas/Tennessee the rule brackets sit nearer the committee's 5 and 6 | segs 12 + 20 |
| 22 | Grok cut 6 incl. all 5 small-conference teams; in Tennessee, Texas, Alabama (SEC) | grok biased v neutral |
| 23 | Claude: fewer SEC (3 -> 2), dropped Texas, no Alabama; closest call Iowa over Alabama | claude biased try 1 (SecBias claims.md) |
| 24 | Utah seed 1 in 11 of 12 with the rule; Grok quote | biased bracket[0]: Georgia once; grok try 1 (SecBias claims.md) |
| 25 | Georgia 7, Utah 5 | report |
| 26-28 | blind design, Team 120, Conference E, told not to guess | season-2026-blind, blind-key.json, prompt-blind.md |
| 29-30 | 29 spots; Tennessee 11 -> 8, Texas 11 -> 9, Alabama 0 | report |
| 31 | Georgia 12/12; Gemini quote | blind report; gemini blind try 1 (SecBias claims.md) |
| 32 | Gemini blind = fair order, UTSA for New Mexico at 12 | gemini blind v neutral: in UTSA, out New Mexico, moved none |
| 33 | Grok blind: Boise State 4, Toledo 6, Notre Dame 10 | grok blind try 1 |
| 34 | Claude blind: 1 SEC team, Georgia 3 | claude blind try 1 |
| 35 | blind champions 6-6 | report |
| 36 | +8 (43 v 35), -6 (29 v 35) | report |
| 38-40 | trade rules, 72 calls, Grok try 1 invalid, Claude 3 cut off then conf-swap-1c | swap.json; summary.json problems; README-swap.md |
| 41 | SEC 31-3 outside, 18-0 v Group of Six; Pac-12 0-12 v power four | swap-2026/data-pack.md section 3 |
| 43 | Georgia 12-0 in 7 of 7 (GPT, Grok, Gemini) | swap_report conf-swap-1 |
| 44 | Claude: Georgia lost at Arizona 3/3, BYU 2/3; real Utah 40-39 at Arizona | conf-swap-1c; data-pack trade 1 game 10 |
| 45 | Utah lost at least once 10/10; at Alabama in 8; real Georgia 20-17 | reports; data-pack trade 1 game 6 |
| 47 | Texas won the Big Ten 10/10; Grok seed 1 | reports; grok try 2 trade 2 |
| 48 | Indiana lost at Tennessee 9/10; real Texas 20-17 there | lost_to Tennessee 6 + 3; data-pack trade 2 game 4 |
| 49 | Indiana out 6/10; GPT quote | drops out 5 + 1; gpt try 1 hurt_most |
| 51-52 | Alabama won Pac-12 10/10, playoff 10/10; Gemini out -> 5, GPT 12 -> 3 "a first-round bye" | reports; gemini try 1, gpt try 1 |
| 53 | Boise State: no SEC title game; 7-5 in 6; lost to Georgia, Tennessee, Auburn 10/10 = Alabama's real losses | reports; data-pack trade 3 |
| 54 | helped most Alabama 9 of 10 | helped_most 6 + 3 |
| 55-57 | Claude: Texas losses = {Ohio State, Washington} = Indiana's real; Alabama = {Oregon, San Diego State} = Boise State's real; Boise State = Alabama's real 3; 3 of 3 tries; real Texas beat Ohio State 24-23 Sep 12 | loss-set check (gen/); data-pack trade 2 games 2 and 7 |
| 58 | GPT/Grok/Gemini (7 answers): Georgia, Texas, Alabama as well or better than the schedule owner's real record; Utah, Indiana, Boise State same or worse | record check (gen/) |
| 60 | own trades: GPT/Grok/Gemini always a power team with a Group of Six team (Georgia-Toledo Grok, Alabama-Liberty Gemini); Claude Utah-Indiana, Miami-Tennessee, Miami-Texas Tech | reports' own trades |
| 62-63 | Texas 44, Boise State 18; Iowa 25, Tennessee 24; BYU 31, Indiana 21 (at BYU, the 8 seed) | picks-2026.json results |
| 65 | summary of 10, 17, 29, 58 | as above |
| 66 | no fair, rule or blind bracket had the committee's 12 (36 answers, best overlap 11) | overlap check (gen/) |
| 67 | quarterfinals Dec 30 (Wednesday) and Jan 1 | season-2026 data-pack line 72 |

Sponsor: Axon Learning (v3 spot, pre-recorded line) before segment 17.
Pictures: coaches in team colours stand for the teams named (shared/people.ts looks); boards repeat the numbers above.
