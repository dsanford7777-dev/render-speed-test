# ConfLong (16:9, "Which conference is the toughest?"): where every line comes from

Runs on main, no new run made: `conf-toughest-1` (Claude, 3 tries) and `conf-toughest-1b` (GPT, Grok, Gemini, 3 tries each; same
prompt), `conf-swap-1` and `conf-swap-1c` (the trades). Counts and quotes: `python3 experiments/cfp/check_video_conflong.py`.
Script and bowl numbers: `experiments/cfp/conflong_script.py`. Season: `experiments/cfp/season-2026` (ESPN scoreboards, 901 games
through the title games of Dec 4 and 5).

**THE BOWL LINES (2, 63-71) HOLD MADE-UP TEST RESULTS** until `conflong_script.py --final` runs clean. Then read them again by hand.

| Seg | Line | Source |
|---|---|---|
| 0, 7 | SEC 1st 12 of 12, ACC 4th 12 of 12 | checker, summary.json of both runs |
| 1 | Purdue, 3-9, hardest schedule in the country | seg 49 (opponents' records v all 138 teams) |
| 44 | next test: the all-time 4-team playoff | the Jan 14 episode; check again before narrating |
| 3-6 | 901 games, no polls, no rankings, no playoff; rank ten; own meaning of tough; 3 tries | the run prompt |
| 8-10 | 31-3 in all 12 answers; 24-8, 31-11, 20-19 (FBS teams outside the conference); winning record v all 9 | checker; pack section 2 |
| 11-13 | power v power 7-12, 4-7, 5-7, 13-3; Notre Dame is an independent and is not in it | checker, counted from games.csv |
| 14-16 | the question; GPT try 1's "case against" (board quote is that sentence, cut); Utah in 8 of 12 | checker |
| 17-18 | Utah 13-0, Arkansas its only SEC game, 43-10; the worst of its 3 losses outside the league | checker |
| 19-20 | 45-3, 14-0 v FCS (Gemini try 1); the four power conferences 59-0 v FCS | checker |
| 21-23 | five wins by 1, 1, 3, 3, 4; 13-3 less five is 8-8; the close loss is South Carolina 17-21 Clemson. Our own count, no model made it | checker |
| 24-27 | 4-8 three times (Claude try 1); SEC losing teams 7-1 outside v FBS, Big Ten's 3-6; Texas A&M 48-20 Arizona State | checker |
| 29-32 | 8 and 4; 34-4 and 32-6 (Gemini try 2 has the same count); 14 of 18; Big Ten 2-1 Big 12 | checker |
| 33-36 | 11-1 v MAC; 59-3, 13-12, UMass 37-21; Claude try 1 "Outside record 43-11 but 11-1 vs MAC pads it"; 20-10, 22-8 | checker |
| 37-40 | ACC 4-1 Big Ten, 1-8 SEC; the four Big Ten teams it beat | checker |
| 42-45 | best at the top 7-5, Gemini Big 12 x3; deepest 6-3-3; Texas 6 of 12 | checker |
| 46-51 | Texas 10 opponents with winning records (most, alone); Purdue five with 10 wins (nobody else); 69%, 1st of 138; Texas 7th; with each team's own games left out of its opponents' records Purdue is still 1st (68%) and Texas 3rd; 36-38 in two overtimes | checker; pack line "Wake Forest 38, at Purdue 36 (2OT)" |
| 53-56 | trades; 10 valid answers (GPT 3, Gemini 3, Grok try 2, Claude 3 from conf-swap-1c); 32-4 to 27-9; 30-6 to 34-2; titles 29 and 5 of 30 | checker, digests of both runs |
| 57 | "a guess": those games never happened | the point of the swap run |
| 59-62 | 9-3, GPT x3; Pac-12 3-0 v Mountain West, 0-12 v power; Mountain West 1-9 v power, UNLV 39-31 California; MAC 10, CUSA 2 | checker |
| 63-71 | the real bowls and playoff | bowls-2026/results.json, picks-2026.json (two sources each); counted twice |
| 72-75 | the verdict | segs 8-13, 30, 43, 49 |
| 76 | next: the all-time 4-team playoff | Thu Jan 14 episode, uploaded; check again before narrating |

For the description: Grok's tries 1 and 3 of the trade question broke its rules and are left out. Claude's first three trade
answers were cut off by our length limit, so its answers come from a second run of the same prompt with a higher limit.
