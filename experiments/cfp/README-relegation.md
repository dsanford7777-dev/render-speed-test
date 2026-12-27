# NFL relegation against tanking (`"format": "relegation"`, AIRunsEverything, Mon Jan 11 2027)

Daniel approved one run (at most $3) and one narration on Dec 24 2026. Question from a public fan poll: does relegation fix tanking?

## Decided before the run
- The real 2026 season, frozen after Week 15. Teams: Dolphins 1-13, Chargers 2-12 (they play each other in Week 16), Titans 3-11, Eagles 4-10.
  The Colts (4-10) are left out: their first-round pick belongs to the Jets. All four are mathematically out of the playoffs.
- Two versions. "today": worst record picks first. "drop": the bottom two go to the UFL, its top two come up. A dropped team is out of the
  NFL draft, so the first pick goes to the worst team that stays up. That follows from relegation, and the video has to say it.
- Four copies of the league per version, so every AI runs every team once per version. 96 choices. Every choice is a fresh call.
- The AIs are told to do what is best for the franchise. The words "tank" and "tanking" are not in the prompt.
- "Playing to lose" = the AI says a loss is better for the franchise AND does not play every healthy starter. Both parts are needed.
- Week 16 is the clean comparison (same situation in both versions). Weeks 17 and 18 depend on what happened before.
- Luck is the same in both versions (same draw per game and copy), so only the choices can change a result. No ties.
- An unusable answer is asked again once; then the team plays its starters and the call is marked `fallback`.

## Assumptions, not facts
- Win chance: betting line for Weeks 16 and 17 (nflverse, Dec 24 2026); Week 18 has no line, so 0.7 x the difference in season scoring margin per
  game + 1.5 for home field. Turned into a chance with a 13.5-point spread of results.
- "rest" costs a team 4 points and "young" 8 points. These two numbers are ours.

## Sources
- Records, schedule, lines: nflverse `games.csv` (hash in relegation.json). Records equal CBS Sports' draft order after Week 15.
- Draft order and tie rule: operations.nfl.com/nfl-draft-rules. We use the same tie rule for relegation (first tie-break only).
- `relegation.py --check <run folder>` replays a run from its saved choices and rebuilds every prompt.
