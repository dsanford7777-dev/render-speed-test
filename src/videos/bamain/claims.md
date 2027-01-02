# Claims: "We put Alabama in Boise State's playoff spot"
Now = experiments/runs/cfp-swapin-alabama-1. Before = experiments/runs/cfp-picks-1. Season = experiments/cfp/season-2026 (games.csv, data-pack.md). Every count is over all 12 answers of a run.

| Line | Claim | Source |
|---|---|---|
| 0 | Claude, Gemini, Grok: Alabama loses R1 in all 9; GPT: one win, then out, in all 3 | Now, summary.json |
| 1 | Boise State automatic, top Group of Six team; 12 seed; other 11 unchanged; season record through Dec 5; 3 tries | data-pack.md section 3; README-swapin.md |
| 2 | Texas over Boise State 12 of 12; over Alabama 9 of 12 | both summary.json |
| 3 | Claude names Georgia, Tennessee, Auburn (tries 1, 2) and Tennessee, Auburn (try 3) | Now, claude try 1-3, R1-5v12 why |
| 4 | "an Alabama team that stumbled late" ; Auburn 30, Alabama 23, Nov 28 | Now, gemini try 1; games.csv |
| 5 | Grok try 1: "Texas's 10-3 record and head-to-head win over Alabama"; no such game | Now, grok try 1; games.csv has no Texas-Alabama game |
| 6 | GPT 27-24 in all 3; "Alabama's stronger scoring profile and Texas's three losses make the road win plausible"; both teams have 3 losses (Texas 10-3, Alabama 9-3) | Now, gpt try 1-3, try 1 biggest_upset; games.csv |
| 7 | confidence 54, 53, 52 | Now, gpt try 1-3 |
| 8 | Wake Forest 27-24, 31-28, 27-24 | Now, gpt try 1-3, QF-ROSE |
| 9 | no semifinal in 12 | Now |
| 10 | average Texas margin 12.8 (12 games) and 6.6 (9 games); real 44-18 | both; picks-2026.json results |
| 11 | Georgia champion 12 of 12; beat Alabama Oct 10 | Now; games.csv |
| 12 | USC No. 12, Alabama No. 13 in the final ranking | data-pack.md section 3 |

Not said in the video: differences in games Alabama does not reach can be chance (each try is a fresh call).
