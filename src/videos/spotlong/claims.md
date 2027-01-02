# SpotLong (long-form 3, 16:9): where every line comes from

Runs on main, 12 answers each (Claude, GPT, Grok, Gemini, 3 tries): `cfp-norank-1` (no rankings), `cfp-easywins-1` (easy wins
erased), `cfp-picks-1` (the real bracket, Boise State at 12), `cfp-swapin-usc-1`, `cfp-swapin-alabama-1` (same bracket, new 12 seed).
Left as is: Grok (easy wins, try 2) also calls Boise State the "Mountain West" champion (it won the Pac-12): a wrong title, not a made-up win, so seg 63 counts it in.
Counts and quotes: `python3 experiments/cfp/check_video_spotlong.py` (add `--read` to print the made-up wins in context).
Real season: `experiments/cfp/season-2026/data-pack.md`. Script generator: /mnt/project-files/spotlong/gen/script.py.
No new model run was made for this video.

For the description: GPT's tries 2 and 3 of the USC run are flagged invalid only because scores in OTHER games were written loser
first; the winners are clear and the USC game is fine, so they count here.

| Seg | Line | Source |
|---|---|---|
| 0-3 | lost to Texas by 26; picked to beat Texas 0, 0 and 3 of 12; each test a different answer; wins that never happened | segs 9, 17, 33, 48-49, 53-62 |
| 4-5 | scores through the title games, 3 tries, no playoff result seen | run prompts; data-pack header (through Dec 4 and 5) |
| 6-8 | Boise State 11-2, Pac-12 champion, not in the top 25, 12 seed; USC 12th, Alabama 13th, both 9-3 | data-pack sections 1-3 |
| 9 | Texas 44, Boise State 18; 24-0 at halftime | experiments/cfp/picks-2026.json; halftime: idahonews.com and adn.com (AP) recaps, checked Dec 28 |
| 12-17 | USC and Alabama results, 428-219, 385-276 | data-pack, team pages |
| 19-21, 23 | Boise State 5, USC 1, Alabama 1; Claude seed 7; New Mexico in Gemini's 12 all 3 times, Boise State out | checker, cfp-norank-1 |
| 22 | Grok quote | cfp-norank-1 grok try 2 |
| 24-25 | viewers' point; the rule | comments on the no-rankings episode; experiments/cfp/README-easywins.md |
| 26 | 4-2, 5-3, 3-3 | season-2026-easywins/data-pack.md section 3 (the bracket boards show these records too) |
| 27-32 | USC 8, Alabama 1, Boise State 7; Gemini quote; San Diego State 6-7; totals 12, 9, 2 | checker, cfp-easywins-1 |
| 35-38 | Texas 12 of 12, 12.8 on average, biggest 18; Texas State 59-7 and 46-45 | checker, cfp-picks-1; data-pack |
| 39-42 | Texas 12 of 12, 8.8 on average; Grok try 2 30-24; Gemini try 1 quote; 7 at Wisconsin, 13 at Indiana | checker, cfp-swapin-usc-1 |
| 43-48 | GPT 27-24 x3 (54, 53, 52%), then lost to Wake Forest by 3; 9 losses by 6.6 on average | checker, cfp-swapin-alabama-1 |
| 51, 75 | coming soon (not "next": other videos may air between Jan 9 and 11): the 2 worst teams out of the NFL, does it stop tanking | run relegation-1, episode Mon Jan 11 (check it is still on before narrating) |
| 53 | GPT tries 2 ("beat Texas's SEC champion opponent closely", Georgia) and 3 ("beat Texas's conqueror Georgia closely"); Georgia won 20-17 | cfp-swapin-alabama-1, game R1-5v12 |
| 54 | Grok try 1 quote; Texas and Alabama never met | cfp-swapin-alabama-1; data-pack |
| 55 | Grok try 1, first four out: "losses to Georgia and Texas" | cfp-norank-1 |
| 56-57 | GPT tries 1-3 (erased) and Grok try 3 (no rankings): USC "wins over Oregon"; lost 41-27 | cfp-easywins-1, cfp-norank-1 |
| 58 | Claude try 1: Boise State "wins over Oregon"; lost 34-27 | cfp-easywins-1 |
| 60 | GPT try 1: "two victories over San Diego State"; split 20-22, 28-17 | cfp-norank-1 |
| 61-62 | Grok try 2 on Alabama: "wins over Alabama and LSU" | cfp-easywins-1 |
| 63 | 12 -> 10 (58, 60), 9 -> 5 (56, 57), 2 -> 1 (61) | count of the brackets above |
| 64 | GPT try 1 has no made-up win; USC and Boise State 0 | cfp-swapin-alabama-1 |
| 67 | BYU in 0 of 12; real BYU beat Indiana 31-21 | checker; picks-2026.json |
| 68 | real Peach Bowl: Georgia 31, BYU 15 | collegefootballplayoff.com/sports/2027/1/2/QF-peach-recap; ESPN scoreboard |
| 69 | real Rose Bowl: MADE-UP TEST SCORE until the game is played (postponed to Jan 2 2027, 3 PM CT) | picks-2026.json once played |
| 68 | Georgia champion in 12 of 12 easy-win brackets | checker |
| 69 | 21 answers with Wake Forest v Texas, all Wake Forest | checker, both swap runs |
