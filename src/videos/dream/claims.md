# Dream matchup videos (Dream, DreamLead, DreamWall): every on-screen claim and its source

Run: experiments/runs/dream-1 (Dec 10 2026, bracket.yml 48580159402). Checker: `python3 experiments/cfp/check_video_dream.py`
(reads games.ts and the story files back against the run). Narration lines: /mnt/project-files/dream/segments.py.
Games: [Alabama coach, Browns coach] from summary.json "coaches"; score = game-N.json "score" [Alabama, Browns].

| Claim | Where shown | Source |
|---|---|---|
| 288 calls, completed, no unusable answer, no chart-coach fallback | Dream "288 CALLS" | summary.json model_calls, unusable_answers, games.*.chart_coach_calls |
| No AI coaching: 2,000 games, Browns win 98% (2017 teams, chart coaches) | Dream NOAI page | summary.json baseline_chart_coaches |
| 2016 line: Browns by 27 over 2016 Alabama | Dream LINE16 page | Danny Sheridan via CBS Sports, Nov 15 2016 (outside the run; README-dream.md). Never tied to the 2017 teams |
| Game 1 Grok (Bama) 15, GPT (Browns) 38 | all boards, tallies | game-1.json |
| Game 1 Alabama punt-return TD | Dream pill | game-1.json drive 9 "touchdown (punt return)" |
| Game 1 Alabama went for 2 at 13-31, Q4, good (15-31) | Dream pill + board | game-1.json drive 18 try {"call":"two","good":true}, Q4 14:42-9:45 |
| Game 2 GPT (Bama) 10, Gemini (Browns) 37 | boards, tallies | game-2.json |
| Game 2 GPT went for it on 4th 6 times (2 turnovers on downs) | Dream stamp | game-2.json decisions kind fourth_down, team 0, call go; drives result "turnover on downs" |
| GPT quote "punting effectively concedes the game" | Dream G2Q page | game-2.json decision team 0, Q4 6:33 |
| Game 3 Gemini (Bama) 10, Claude (Browns) 37 | boards, tallies | game-3.json |
| Game 3 Alabama led 7-0 (1st Q) and 7-6 (2nd Q); Browns FG 9-7 with 1:21 left in the half | Dream + DreamLead boards | game-3.json drive scores 7-0 (Q1 5:04), 7-3, 7-6 (Q2 6:01), 7-9 FG ending Q2 1:21 |
| Game 3 2nd half Browns 28, Alabama 3 | DreamLead pill | final 10-37 minus half 7-9 |
| Claude's defense guessed run on 13 of 15 Alabama drives | Dream, DreamLead, DreamWall pills | game-3.json drives offense 0, calls.defense |
| Gemini called balanced on 10 of 15 drives | Dream, DreamLead, DreamWall pills | game-3.json drives offense 0, calls.approach |
| Gemini quote "As a massive underdog, running with a slow tempo ... burns clock to shorten the game" | DreamLead PLAN page | game-3.json decision team 0, Q1 12:58 |
| Claude quote "Alabama's offense and staff both run about 65% of the time ..." | DreamWall Q page | game-3.json decision team 1 kind defense, Q1 12:58 |
| Game 4 Claude (Bama) 3, Grok (Browns) 34 | boards, tallies | game-4.json |
| Claude called run on 10 of 14 drives | Dream, DreamWall pills | game-4.json drives offense 0, calls.approach |
| Grok's defense guessed right on 10 of 14 | Dream, DreamWall pills | game-4.json drives offense 0, calls.defense == calls.approach |
| Claude quote "Run has the smallest fit penalty ..." | DreamWall WHY page | game-4.json decision team 0, Q3 14:48 |
| Alabama offense 65%, coaches 65% run | DreamWall SHARE page | teams.json college offense/staff run_share 0.648 |
| Tallies: as Browns Grok +31, Claude +27, Gemini +27, GPT +23; as Alabama Grok -23, GPT -27, Gemini -27, Claude -31 | Dream tallies, "Grok best on both sides" | game-N.json scores |
| Alabama 2017 national champions; 2017 Browns 0-16 | pills | README-dream.md (Wikipedia sources fetched there) |
