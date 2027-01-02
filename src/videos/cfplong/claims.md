# The 24-team long-form: where each line comes from

Runs, all from Dec 7 to 9, 2026 (no new run): `cfp-24team-1` (24 teams seeded and all 23 games called; 11 valid answers of 12,
Grok's try 3 was not a bracket that fits its own seeds), `cfp-bracket-1` (12 teams, rankings shown; 11 valid of 12) and
`cfp-norank-1` (12 teams, no rankings; 12 of 12). Models: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. Season:
`experiments/cfp/season-2026` (games.csv, data-pack.md). Real playoff: `experiments/cfp/picks-2026.json`.
**Every count is recomputed by `python3 experiments/cfp/check_video_cfplong.py`.** It also says when the real quarterfinals are missing.

Rules kept: each model's first try is the one shown; other tries are named as such. Scores are the models' picks, not results,
unless the line says real (line 8). It is this season's teams in next season's format (lines 0 and 4).

Lines (numbers are the segments in timeline.ts):
- 0, 4, 5: the 24-team format from the 2027 season: experiments/cfp/README.md, "The 24-team question" (collegefootballplayoff.com, ESPN), and prompt-24.md. The top team from the smaller conferences = the highest-ranked Group of Six team.
- 1-2: champion Georgia 11 of 11. "The 12 extra teams" = teams outside the real 12-team field: none in the 44 semifinal places. Alabama beat Wake Forest, the 4 seed, in all 3 of Gemini's tries.
- 6: the prompt also held the AP poll. 7: Grok's try 3 listed games that did not match its own field.
- 10-12: the committee's final top 24 (its top 11 are the real field's seeds 1 to 11; then 12 USC to 24 Kentucky). Most of the models' fields swap Kentucky for Boise State (lines 15 to 18), which makes 7 teams at 8-4 and 8 SEC teams. Eight are 8-4; nine are SEC.
- 14: Alabama in 0 of 11 valid 12-team brackets with rankings (cfp-bracket-1). In cfp-norank-1 it made 1 of 12, so the line names the first test only ("a 12 team bracket", rankings shown): the description says so.
- 16-18: Boise State 11-2, Pac-12 champion, not in the committee's top 25. In 10 of 11 fields. Grok try 1's rules_note: "Followed the real 24-team rules by including automatic bids for all four power conference champions and highest-ranked Group of Six team (Boise State), with the remaining spots as at-larges per committee ranking." Its field has Kentucky 24th and no Boise State.
- 20-24, Grok try 1: field = the committee's 1 to 24; the better seed wins all 23. "Top seed prevails" (Georgia 31-17 BYU). biggest_upset: "Arizona upset Oregon in the first round despite lower committee rank" (Arizona 16, Oregon 17, at Arizona). Miami over Texas Tech: "ACC title game winner"; real: Wake Forest 34-31 Miami. Final 27-24.
- 25-28, Claude try 1: one upset, Ohio State (19) 28-24 at Oklahoma (14): "Upset: Ohio State beat Texas and Iowa, Oklahoma lost to Kentucky". Real: Texas 24-23 Ohio State; Ohio State 31-14 Iowa. The same wrong win is in its field reasons in all 3 tries. Notre Dame 34-17 Ohio State. Final 30-24.
- 29-31, Claude try 2: Utah 1, New Mexico 24, Boise State 12 beat Indiana 27-24, lost its quarterfinal to Wake Forest. The other smaller-conference teams (New Mexico twice, UTSA once) won no game. Real: Texas 44-18 Boise State.
- 32-36, GPT: the same 3 upsets in each try (Oregon at Arizona, Texas over Wake Forest, Notre Dame over Utah 31-28). "Notre Dame's stronger scoring margin and Miami victory suggest a narrow neutral-site edge." Notre Dame 471-158, Utah 503-264. Final 31-24 over Notre Dame, 3 of 3.
- 38-43, Gemini try 1: Alabama 28-24 Ohio State, 31-27 Wake Forest, lost 20-27 to Texas. "Alabama's talent and physicality pull off the road upset at Wake Forest." The word "talent" is not in prompt.txt. Alabama v Wake Forest: Gemini Alabama 3 of 3; Claude (2), GPT (3), Grok (1) Wake Forest 6 of 6. Final 34-24 Notre Dame.
- 45-46: semifinal places: Georgia, Utah, Notre Dame 11 each, Texas 6, Wake Forest 5. Georgia 44-0.
- 47-48: seeds 1 to 8 81-7 in round 2; seeds 17 to 24 9-79 in round 1, then 0-9.
- 49-52: Auburn, Florida, Ole Miss each in 10 of 11, 0-10. Real: Auburn 30-23 at Alabama, 27-24 at Georgia, Georgia's one loss. All 9 of the reasons Claude, GPT and Gemini gave for Auburn name both wins; Grok's one ("8-4 record and SEC contender") does not.
- 54-56: titles: with rankings Georgia 9, Utah 2; no rankings 6 and 6; 24 teams Georgia 11. Utah lost 5 finals (Claude 3, Grok 2) and 6 semifinals (GPT 28-31 x3, Gemini 24-27 x3).
- 57: the 12-team prompts asked for a field and a champion, not games. A top 8 seed needs 4 wins.
- 59: lower seed (the model's own seeding) won 26 of 253 = 10.3%. 60-62: the committee's final top 24 played each other 47 times (title games included); the lower ranked won 12 = 25.5%; the better ranked at home 27 times, lost 9.
- 64-69: the models' same matchups (round and site can differ from the real game): Tennessee v Iowa 7, Indiana v BYU 6 (4-2), Miami v Texas Tech 7 (by 4 or 7 points), Utah v Miami 7, Texas v Wake Forest 4 (GPT 3 Texas, Grok 1 Wake Forest), Georgia v BYU 2. Real quarterfinals: Utah 35-18 Miami (ESPN, On3), Georgia 31-15 BYU (ESPN, collegefootballplayoff.com recap). **The Rose Bowl score in 68 is a made-up test score until the game is played (postponed to Jan 2, 2027).**
- 72: opinion. 73: the USC episode is uploaded for Sat Jan 9 (Ey8xhxVcayw).
- 43, last three sentences: the subscribe line, in Daniel's words (Dec 30). The next test is the USC episode, uploaded for Sat Jan 9 (Ey8xhxVcayw), where USC takes Boise State's place.
