# BracketLong: where every claim comes from

Runs: round 1 = `experiments/runs/cfp-bracket-1` (file `experiments/cfp/season-2026/data-pack.md`, with the committee's
rankings); round 2 = `experiments/runs/cfp-norank-1` (file `experiments/cfp/season-2026-norank/data-pack.md`, no
rankings, polls or real bracket). Each AI answered 3 times per round (24 answers). Shown: each AI's first complete
answer (round 1: Claude try 2, because try 1 is cut off at the length limit; GPT, Grok, Gemini try 1. Round 2: try 1 for
all four). Counts use every answer; "complete" = the 11 valid round-1 answers (Claude try 1 has no JSON but its reply
lists all 12 seeds, so it counts in the 12-answer tallies, as in the 12-team episode).

| Seg | Claim on screen or in the voice | Source |
| --- | --- | --- |
| 1 | 3 of 4 kept Georgia at 1 (round 1) | bracket[0] in gpt t1, grok t1, gemini t1 = Georgia; claude t2 = Utah |
| 2 | Round 2: Utah seed 1 in 12 of 12 | cfp-norank-1 summary.json + all 12 try files |
| 4 | 901 games, the real rules | data-pack.md header and section 1 (both files) |
| 7 | 12 teams; 4 power champions in; top small-conference team in; seeds 1-4 bye, 5-8 host | season-2026/data-pack.md section 1 |
| 8-11 | Committee bracket Dec 6: Georgia, Utah, Notre Dame, Wake Forest byes; Texas 10-3 at 5; Indiana 11-2 Big Ten champion at 9, at BYU; Boise State 11-2 Pac-12 champion the small-conference bid; first 2 out USC, Alabama | season-2026/data-pack.md section 3 |
| 13-16 | GPT cut Boise State for USC; USC beat UCLA 45-10, Ohio State 30-18, Washington 25-21; Boise lost at Oregon 27-34, home to San Diego State 20-22; followed_automatic_bid_rules false; "USC has the stronger résumé"; Indiana 9 to 5; USC in tries 1 and 2, Boise in try 3 | gpt-6-1-terra try-1 (biggest_disagreement, rules_note, followed_automatic_bid_rules, bracket); try-2, try-3 bracket[11]; scores: data pack |
| 17 | GPT champion Georgia; 549-170; SEC title 34-17 | gpt t1 champion, champion_why; data pack (Georgia points; SEC Championship Georgia 34, Texas 17) |
| 18-22 | Grok: committee's 12 teams, Texas 5 to 12 ("10-3, solid but lost conference title"), Tennessee 6 to 11, Texas Tech 10 to 5 (hosts Texas); rules_note "broke the rule ... Tennessee and Texas instead of Alabama and USC"; tries 2 and 3 USC for Boise; champion Georgia x3 | grok-4-7 try-1 bracket, rules_note; try-2, try-3 bracket, champion |
| 23-26 | Gemini: "chalky" (summary); same 12, same top 4; Texas 5 to 10; quote (biggest_disagreement, 2nd sentence); Indiana 6; Miami 5, losses only Notre Dame and Wake Forest; Boise in all 3; champion Georgia x3 | gemini-4-hydrogen try-1..3; Miami's losses: data pack |
| 27-29 | Claude try 1 ends mid-sentence ("Georg" + [CUT OFF AT MAX_TOKENS]); try 2: Utah 1 ("13-0 Big 12 champion ... no bad losses"), Indiana 8 hosts BYU 9; champion Utah; others Georgia | claude-haiku-5-5 try-1 reply, try-2 |
| 30-32 | Round 1, 12 answers: Alabama 0; Indiana seeded 1-8 in 11 (Gemini t2 = 9); Texas never above 5; committee order 0. 11 complete: committee's exact 12 teams in 7 (Claude t2, t3; GPT t3; Grok t1; Gemini t1-3); champion Georgia 9 | try files, cfp-bracket-1 |
| 35-37 | Round 2 file: no ranking, polls, seeds, real bracket; schedule line fields; out-of-conference SEC 31-3, Big Ten 31-11, Big 12 24-8, ACC 20-19 | season-2026-norank/data-pack.md (sections 1, 3, team lines) |
| 39-42 | Utah 1 / Georgia 2 in 12 of 12; Utah only 13-0; 40-39 at Arizona, 34-33 v Texas Tech (Big 12 title); opponents 79-54 v 78-55; Claude: undefeated as tiebreaker | norank try files; data pack team lines and section 2; claude t1 |
| 43 | Indiana: Claude 5, GPT 7, Grok 3, Gemini 4; Grok hardest_call Wake/Indiana for No. 3, "Indiana's tougher schedule"; opponents 77-57 v 73-59 | norank try-1 files; data pack schedule lines |
| 44-46 | Claude: Boise 7, UTSA 11 (American champion, 11-2), Oregon 12 (8-4, 5-3 v winning teams), BYU and Iowa out; hardest_call Wake over Indiana for the fourth bye; champion Utah | claude t1; data pack |
| 47-49 | GPT: New Mexico 11, Boise 12, Iowa out; hardest_call "Iowa versus Boise State was closest."; champion Utah (round 1: Georgia) | gpt t1 (both runs) |
| 50-52 | Gemini: New Mexico over Boise; opponents 74-59 v 67-63; all 3 tries; Texas 10 x3; champion Georgia 3 for 3 | gemini t1-3; data pack |
| 53-58 | Grok: Liberty 6, UTSA 7, Boise 8, Jacksonville State 9, New Mexico 10; out Texas, Tennessee, Miami, BYU, Texas Tech; Liberty "good SOS" v opponents 60-73; lost CUSA title 17-20 to Jacksonville State; tries 2, 3: 0 small-conference teams, "their leagues rarely beat power opponents"; small v power 4: 3-73; champion Utah t1, Georgia t2, t3 | grok t1-3; data pack section 2, 3, Liberty line |
| 60-67 | Side by side: 1 seed Georgia 9/11 v Utah 12/12; Indiana seeds 3-7 in 12/12; Texas never above 6, out once (Grok t1); Boise 8/12 v 5/12, New Mexico 7/12; Alabama 0/12 v 1/12 (Claude t3); exact 12: 7 v 0; champion Georgia 9/11 v Utah 6 Georgia 6; Gemini Georgia 6 of 6 | both runs' try files |
| 69 | Real playoff starts Dec 18, Indiana at BYU | season-2026/data-pack.md section 3 |

No third-party model provider is named anywhere. Sponsor spot: Four Pines Digital (rotation), no ownership line.
