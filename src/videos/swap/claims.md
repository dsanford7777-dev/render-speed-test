# Conference swap episode: where every line comes from

Runs: `experiments/runs/conf-swap-1` (GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen) and `experiments/runs/conf-swap-1c`
(Claude Haiku 5.5, asked again after its three conf-swap-1 tries were cut off at 16,000 tokens). Same prompt
(`experiments/cfp/prompt-swap.md` + `swap-2026/data-pack.md`, sha 315207f1de03de18). Counts: `python3 experiments/cfp/swap_report.py <run>`
over both runs: 10 valid answers (GPT 3, Gemini 3, Grok 1 = try 2, Claude 3). First valid tries shown: Claude 1c try 1, GPT try 1,
Grok try 2, Gemini try 1. Real results: data-pack.md section 4.

| Line | Source |
|---|---|
| 3 trades, each plays the other's 12 regular-season games, same dates and sites, no rankings, 72 calls | swap-2026/swap.json; swap.py; prompt-swap.md; README-swap.md |
| Grok's first try mixed up 2 schedules | conf-swap-1 summary.json, grok try 1 problems (trade 3 games not the other team's opponents) |
| Claude's first run hit the length limit | conf-swap-1 summary.json: claude tries 1-3, 16,000 tokens out, no JSON |
| Georgia (12-1, SEC champion) on Utah's (13-0) Big 12 schedule: 12-0 in all 7 GPT/Grok/Gemini answers | report: Georgia 12-0 x7 (conf-swap-1) |
| Claude: Georgia lost at Arizona in 3 of 3 | conf-swap-1c report: Georgia lost_to Arizona in tries 1-3 |
| Real Utah won at Arizona by 1 (40-39) | data-pack.md, Utah: Nov 14 W 40-39 away Arizona |
| Utah in the SEC lost at least once in 10 of 10; 8 at Alabama | reports: Utah records 10-2/11-1 only; lost_to Alabama 6 + 2 |
| Real Georgia won at Alabama by 3 (20-17) | data-pack.md, Alabama: Oct 10 L 17-20 home Georgia |
| Indiana (11-2, Big Ten champion) / Texas (10-3) | data-pack.md section 4 |
| Texas won the Big Ten 10 of 10; Grok made it the 1 seed | reports: Texas title game "wins it" 7 + 3; grok try 2 trade 2 bracket_after seed 1 |
| Indiana never won the SEC; 7 lost to Ohio State; out in 6 of 10 | reports: Indiana title "not in it"/"loses it" only; lost_to Ohio State 7; drops out 5 + 1 |
| Real Ohio State 19, Indiana 15 | data-pack.md, Indiana: Oct 17 L 15-19 home Ohio State |
| Alabama (9-3) on Boise State's (11-2, Pac-12 champion) schedule: won the Pac-12 10 of 10, playoff 10 of 10 | reports: Alabama "wins it" 7 + 3; every bracket_after holds Alabama |
| Gemini: outside to the 5 seed; GPT: 12th to 3rd, "a first-round bye" | gemini try 1 trade 3 (out -> 5); gpt try 1 trade 3 (12 -> 3), helped_most why "into a first-round bye" |
| Boise State never in the SEC title game; 7-5 in 6; lost to Georgia, Tennessee, Auburn in 10 of 10 | reports: title "not in it" 7 + 3; 7-5 x6; lost_to Georgia/Tennessee/Auburn 7 + 3 |
| Real Alabama lost to Georgia, Tennessee, Auburn | data-pack.md, Alabama's three L lines |
| Claude: Boise State 9-3 every time, no title game | conf-swap-1c report |
| Gained most: Alabama 9 of 10; lost most: Boise State 6 | helped_most Alabama 6 + 3; hurt_most Boise State 4 + 2 |
| Own trades: GPT/Grok/Gemini always a power team with a small-conference team (Georgia-Toledo = Grok try 2, Alabama-Liberty = Gemini try 1); Claude never; first pick Utah-Indiana | reports' own trades (Sam Houston, Toledo, Liberty, New Mexico); Claude: Utah-Indiana, Miami-Tennessee, Miami-Texas Tech |
| None of it happened; the AIs had only real results | README-swap.md |
| The real playoff starts tomorrow | published Thu Dec 17; first round Dec 18 (season-2026 data-pack.md section 3) |

Pictures: coaches in team colours stand for the teams named (shared/people.ts looks); boards repeat the numbers above.
