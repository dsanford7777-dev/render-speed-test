# The football engine and the pool of rated teams

A drive-by-drive college football game between two teams built from rated units, for the AIRunsEverything channel.
Standard library only. It knows nothing about any one episode: the football draft (`experiments/cfp/draft.py`) and the
college against NFL matchup both use it.

## Files

- `sim.py`: the engine. Its docstring holds the team format and how a game runs; every number it uses is in `P`.
- `pool.py`: builds `data/pool.json`, the 44 teams that played for the national title in the 2004 to 2025 seasons, each
  with four rated units. `python3 experiments/football/pool.py 2016 333` prints one team in the engine's format (season,
  ESPN team id).
- `data/fbs-standings-2004-2025.csv`: every FBS team's record and points for and against, from ESPN's standings.
- `data/corrections.json`: one correction (2006 Ohio State, where ESPN's totals are wrong), with its reason.
- `sources/espn/`, `sources/wikipedia/`: the downloaded pages the numbers come from, one file per team.
- `check_wikipedia.py`: compares games, wins and points with each team's Wikipedia season page. 44 of 44 agree.
- `test_sim.py`: free checks of the engine.
- `season2026.py`: rates teams of the 2026 season with the same formulas, from their own sources (`sources/2026/`,
  `data/fbs-standings-2026.csv`, `data/teams-2026.json`). Added for the Fiesta Bowl episode (`experiments/cfp/README-fiesta.md`);
  the pool and the engine do not read it.

## Using the engine

    from sim import play_game, replay, ChartCoach
    result = play_game(team_a, team_b, seed, coach_a, coach_b)

A coach is any object with `decide(kind, state)` that returns a dict: `{"approach", "tempo"}` for `drive`, `{"call"}`
for `defense`, `fourth_down`, `after_td` and `kickoff`, each with an optional `"why"`. The allowed values are in
`sim.CALLS`, `sim.APPROACHES`, `sim.TEMPOS`. An answer that is not valid, or a coach that raises, does not stop the
game: `ChartCoach` makes that call and the decision is logged with `fallback`. A coach raises `sim.StopGame` to abandon
a game.

The same teams, the same seed and the same decisions give the same game: `replay(team_a, team_b, result)` plays a saved
game again from its decisions.

## The ratings

One scale for everything: points per game against the average FBS team of the unit's own season. 0 is average. Nothing
is capped or rescaled to the pool, so a unit from another level of football can sit above or below the college range.

- offense = points scored per game minus that season's FBS average
- defense = that average minus points allowed per game
- special teams = 0.05 x (field goal % - 75) + 0.30 x (punting average - 42) + 0.13 x (punt return average - 9)
- staff: run share = rushing attempts / (rushing + passing attempts); plays per game = (rushes + passes + sacks) / games;
  rating = third-down conversion % - 40, used only on fourth-down tries and two-point tries

The season average is the mean points per game of every FBS team in the standings table for that season (24.4 to 30.0
across these seasons). The ratings are not adjusted for schedule strength, and points scored include points by the
defense and special teams, as in the published totals.

## How the engine was tuned

On seeds other than any episode's, with the built-in chart coach on both sides (`test_sim.py` repeats these):

- two average teams: about 28 points and about 12 drives each, about 6% of games to overtime
- offense +10: about 38 points a game, wins about 80%; defense +10: allows about 19, wins about 80%
- special teams +3: about 3 points of margin
- run, balanced and pass: none is better on average once fit and guess are set aside

`RULES_VERSION` changes if a number or a rule changes. A run pins the engine it was fixed on (see
`experiments/cfp/README-draft.md`).
