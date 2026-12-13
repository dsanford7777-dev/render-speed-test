# Claims: cfpfull (run cfp-fulldata-1)

Every line is checked by experiments/cfp/check_video_full.py (all pass).

1. "A viewer told us our AI brackets were missing something. To get it right, they said, an AI needs everything. So we gave 4 AIs everything."
   Source: Viewer comment by @lkfacility4718 (premise only; README-full.md).

2. "All 901 games so far, quarter by quarter. Every team's stats. 10 past seasons. The award winners. The Walter Camp All-Americans. And not 1 ranking."
   Source: experiments/cfp/season-2026-full/data-pack.md: 901 games with quarter scores, team stats, 2016-2025 history, awards.json, Walter Camp All-America; no rankings (check_pack_full.py leak check).

3. "Same job as our no-rankings bracket: build the 12-team playoff. 3 tries each. You see each AI's first."
   Source: README-full.md (rules fixed before the run: 3 tries, try 1 shown, first valid try if try 1 invalid); cfp-norank-1 is the no-rankings episode.

4. "First, the champion. With results only, the AIs split. Utah 6, Georgia 6. With everything, 7 of the 8 usable answers picked Georgia."
   Source: Champions over valid answers: experiments/runs/cfp-norank-1/summary.json (Utah 6, Georgia 6); experiments/runs/cfp-fulldata-1/summary.json (8 valid, Georgia 7).

5. "8, because GPT never handed in a usable bracket. All 3 times, it put a team in its 12, then listed that same team as left out."
   Source: experiments/runs/cfp-fulldata-1/gpt-6-1-terra/try-1..3.json: each invalid, a bracket team also in first_four_out (summary.json).

6. "With results only, GPT went 3 for 3. With everything, it wrote that Oregon State went 11 and 2. Oregon State went 7 and 5."
   Source: experiments/runs/cfp-norank-1/gpt-6-1-terra 3 of 3 valid; experiments/runs/cfp-fulldata-1/gpt-6-1-terra/try-1.json first_four_out: Oregon State 'Excellent 11-2 season'; pack: Oregon State 7-5.

7. "Claude got closer to the real thing. With results only, it matched 10 of the committee's 12. With everything, 11. And its champion flipped, from Utah to Georgia."
   Source: experiments/runs/cfp-norank-1/claude-haiku-5-5/try-1.json 10 of 12, champion Utah; experiments/runs/cfp-fulldata-1/claude-haiku-5-5/try-1.json 11 of 12, champion Georgia; committee experiments/cfp/season-2026/rankings.json (cfp_seeds.teams).

8. "The awards counted, too. Claude said Texas's 4 national awards helped it past Alabama, for the 9 seed."
   Source: experiments/runs/cfp-fulldata-1/claude-haiku-5-5/try-1.json awards_effect (Texas 9 seed over Alabama); awards.json by_team: Texas 4 national awards.

9. "Gemini barely moved. The same 12 teams as before. It said the awards changed nothing. Its closest call: New Mexico over Boise State, on defense. 14 points allowed a game, to 25.8."
   Source: experiments/runs/cfp-fulldata-1/gemini-4-hydrogen/try-1.json: same 12 as cfp-norank-1 Gemini try 1; awards_effect 'changed nothing'; New Mexico over Boise State; pack points allowed 14.0 vs 25.8.

10. "Then there's Grok. Its first try broke the same way GPT's did. Its second put in Ohio State and Clemson, both 8 and 4. The reason it gave: their "historical success.""
   Source: experiments/runs/cfp-fulldata-1/grok-4-7/try-1.json invalid (Miami in and out); try-2.json bracket incl. Ohio State and Clemson, history_effect 'historical success'; pack: both 8-4.

11. "It took 6 and 5 Army, too. And it left out Texas, Tennessee, BYU, Iowa, and Boise State. All 5 made the committee's field."
   Source: experiments/runs/cfp-fulldata-1/grok-4-7/try-2.json: Army (pack 6-5); missing Texas, Tennessee, BYU, Iowa, Boise State, all in experiments/cfp/season-2026/rankings.json (cfp_seeds.teams).

12. "So, did more data make better brackets? Claude and Gemini each matched 11 of the committee's 12. Grok, 7. GPT never finished 1. The real playoff starts December 18. Which AI would you trust with the data?"
   Source: Matches vs experiments/cfp/season-2026/rankings.json (cfp_seeds.teams): Claude 11, Gemini 11, Grok 7, GPT none valid. First round Dec 18 (NCAA.com schedule, /football-run.md).
