# Fiesta Bowl videos (Fiesta, FiestaGrok, FiestaGem): where every claim comes from

Run: `experiments/runs/fiesta-1` (bracket.yml run 50585724177, Dec 20 2026, $0.85, 258 calls, completed, 0 unusable
answers, 0 chart-coach calls; `python3 experiments/cfp/fiesta.py --check experiments/runs/fiesta-1` replays it exactly).
Game files: `game-N.json` ("teams" = [2026 Utah, 2026 Miami], "models" = [Utah's coach, Miami's coach], "drives", "decisions").
In a drive, "start" and a series' "from" are yards to the goal the offense attacks. Every line below is re-checked by
`python3 experiments/cfp/check_video_fiesta.py`.

## Real-world facts (sources in the repo)
| Claim | Source |
|---|---|
| Fiesta Bowl tonight, Utah v Miami, CFP quarterfinal, 6:30 PM CT Dec 30 | `experiments/football/sources/2026/first-round/espn-scoreboard-20261230.json` (00:30Z Dec 31, State Farm Stadium); `wikipedia-2026-fiesta-bowl.txt` |
| Utah 13-0, the last unbeaten team in major college football (FBS) | `experiments/football/data/fbs-standings-2026.csv` (ESPN standings, 138 FBS teams, games through Dec 5; Utah the only one with 0 losses). No FBS team can become unbeaten after Dec 5. |
| Miami beat Texas Tech 35-33 in double overtime (first round, Dec 19) | `first-round/espn-schedule-post-2390.json` (final, 2OT), `espn-scoreboard-20261219.json`, `wikipedia-2026-27-cfp.txt` |
| Rated on this season's numbers through the conference title games, 13 games each, not schedule-adjusted | `experiments/football/data/teams-2026.json` (cutoff Dec 5, games 13 for both); `experiments/cfp/README-fiesta.md` |

## The run
| Claim | Source |
|---|---|
| 4 AIs, each coached Utah once and Miami once | `summary.json` "coaches" |
| Miami won 3 of 4; scores 18-38, 37-41, 45-28, 35-41 | `game-N.json` "score" |
| No AI coaching: Miami won 62% of 2,000 games | `summary.json` "baseline_chart_coaches": wins [766, 1234] (61.7%) |
| G1: Utah scored first (7-0), then Miami's next 3 TDs (7-21) | game-1 drives 1, 4, 6, 10 |
| G1: down 14, Claude went for it 3 times on one drive (4th-and-2, 6, 7), all made, then a field goal (10-21) | game-1 drive 13 series |
| G2: Utah took the lead 3 times (24-17, 30-25, 37-33); Miami took it back each time (24-25, 30-33, 37-41) | game-2 drive scores |
| G2: down 30-33 in Q4 (11:14), GPT went on 4th-and-1 at Miami's 1, stopped | game-2 decision Q4 11:14; drive 22 |
| G2: Q4 6:33, Miami up 33-30, Grok went on 4th-and-10 at Utah's 49, wrote "~65%+ conversion probability"; stopped | game-2 decision Q4 6:33; drive 23 |
| G2: Utah took over at its 49 and scored, 37-33 | game-2 drive 24 (start 51) |
| G2: Miami ball at 1:55, 72 yards out; Grok called pass + hurry; reason "...only a touchdown wins..." | game-2 drive 25; decision Q4 1:55 (drive) |
| G2: 36-yard TD at 0:34; two-point try good "so a late field goal cannot tie it"; 41-37 | game-2 drive 25 series, end_clock, try; decision Q4 0:34 |
| G2: Utah's last throw to the end zone missed | game-2 drive 26 ("heave to the end zone", good false) |
| G2: Grok went for 2 three times, made all 3 | game-2 Miami tries |
| G3: Miami led 21-7; then Utah scored on 6 straight possessions (FG + 5 TDs) | game-3 drives 8-17 |
| G3: Gemini went for it twice in Utah territory (Utah's 34, 4th-and-2; Utah's 36, 4th-and-5), stopped both | game-3 drives 10, 12 |
| G3 the only Utah win; Grok the only AI that won with Utah | finals |
| G4: Gemini went for it on 4th down 6 times, made 4 | game-4 Utah fourth-down decisions/series |
| G4: first drive, 4th-and-1 at the 19 (made) and 4th-and-3 at the 11 (stopped) | game-4 drive 2 |
| G4: down 14 (20-34) at 6:40, 4th-and-10 at Miami's 32; "still leaves us down two scores"; 20 yards, TD, two good (28-34) | game-4 decision Q4 6:40; drive 17 |
| G4: Miami answered with a 75-yard TD (28-41) | game-4 drive 18 |
| G4: down 13, 4th-and-1 at the 9 and 4th-and-6 at the 6, both made, TD at 1:55 (35-41) | game-4 drive 19 |
| G4: onside kick, "15% chance"; Miami got the ball at Utah's 47, turned it over | game-4 decision Q4 1:55 (kickoff); drive 20 |
| G4: 58 seconds, 68 yards, the last throw missed; 41-35 | game-4 drive 21 |
| Grok 2-0, GPT 1-1, Claude 1-1, Gemini 0-2; margins coaching Miami: GPT +20, Grok +4, Gemini -17, Claude +6 | finals |
