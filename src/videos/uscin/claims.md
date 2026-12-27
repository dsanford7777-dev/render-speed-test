# Claims: "We gave USC Boise State's playoff spot"
Now = experiments/runs/cfp-swapin-usc-1. Before = experiments/runs/cfp-picks-1. Alabama = experiments/runs/cfp-swapin-alabama-1. Season = experiments/cfp/season-2026 (games.csv, data-pack.md). Counts are over all 12 answers of a run. `python3 experiments/cfp/check_video_uscin.py` re-checks every number below.

| Line | Claim | Source |
|---|---|---|
| 0 | USC the highest-ranked team left out; 0 of 12 wins; Alabama won 3 games | data-pack.md section 3; Now; Alabama |
| 1 | USC No. 12; Boise State automatic, top team from the smaller conferences; other 11 teams unchanged | data-pack.md section 3; README-swapin.md |
| 2 | first tries 31-24 (Claude, GPT), 31-20 (Grok, Gemini); 12 losses | Now, try 1 of each, R1-5v12 |
| 3 | Claude: "USC lost to Oregon and Wisconsin"; GPT: "USC lost to Indiana and Wisconsin"; Gemini: "USC struggled on the road against top defenses"; 7 at Wisconsin, 13 at Indiana | Now, R1-5v12 why; data-pack.md |
| 4 | Gemini credits Texas with Ohio State once; Texas 24-23, USC 30-18 over Ohio State; no answer brings up USC's win | Now, all 12; games.csv |
| 5 | average Texas margin 12.8 (Before) and 8.8 (Now); GPT try 1 confidence 83, then 64 | both |
| 6 | Alabama No. 13; beat Texas in 3 of 12 | data-pack.md; Alabama |
| 7 | all 3 GPT's; GPT try 1 names 428 points; USC scored 385 | Alabama, gpt; data-pack.md |
| 8 | Wake Forest over Texas 12, Georgia over Wake Forest 12, champion Georgia 11, Utah (13-0) 1, Grok try 3 | Now |
| 9 | USC ranked above Boise State, which the committee did not rank | data-pack.md section 3 |
| 10 | next: NFL relegation episode | the channel's schedule |

GPT's tries 2 and 3 wrote some other games' scores loser first, so the runner marks them invalid. Their winners are clear and their USC games are written correctly. The description says so.
Not said in the video: differences in games USC does not reach can be chance (each try is a fresh call).
