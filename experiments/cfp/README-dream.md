# College vs NFL dream matchup: 2017 Alabama v the 0-16 2017 Cleveland Browns, coached by four AIs

For the AIRunsEverything channel (episode slot Tue Dec 22 2026). Chosen by Daniel on Dec 10 2026 from three candidates.
It runs on the same runner as the playoff experiments (`bracket.py`, `"format": "dream"`, folder `dream-2026`), with the
same four AIs called the same way, on the football draft's engine (`experiments/football/sim.py`) and its coaching code
(`draft.py`: `ModelCoach`, `game_prompt`, `Ctx`, `play`, imported, not copied).

Everything on this page was written before the run. Nothing here may change after `dream-2026/dream.json` has been
used by a real run.

## The two teams
- 2017 Alabama: `pool.py`'s ratings, all four units its own (offense +8.3, defense +16.8, special teams -0.2,
  staff +0.7), points per game against that season's FBS average, from ESPN's standings and team statistics.
- 2017 Cleveland Browns: `experiments/football/nfl_build.py`, every unit rated by the same formulas against the NFL's
  2017 average (offense -7.1, defense -3.9, special teams +1.2, staff -6.2). Game scores from Wikipedia's season page,
  checked against ESPN and against the standings' season totals.
- The bridge (`nfl_bridge.py`, `data/nfl-bridge.json`): 58 points a game for "average NFL team minus average FBS team",
  half added to the Browns' offense and half to their defense, so the Browns play at offense +21.9, defense +25.1.
  The 58 was fitted so that this engine, with chart coaches, reproduces handicapper Danny Sheridan's line of November
  2016 (asked by Paul Finebaum): Browns -27 over Alabama on a neutral field, both 2016 teams (CBS Sports Nov 15 2016,
  Fox Sports Nov 16 2016). Fitted: 2016 Browns by 26.9 on average, 94.7% wins over 2,000 games. Not fitted, a
  cross-check only: WhatIfSports' 1,001 games reported by NFL.com in Dec 2016 (Browns 93.9%, average 33-14).
  This is an assumption and the episode says so. Ten points either way moves the 2016 Browns to 77% or 99.6%.
- With chart coaches on both sides, the 2017 Browns beat 2017 Alabama in 1,960 of 2,000 games, average 42-11
  (`dream-2026/baseline.json`). The AIs are told this. The episode must not tune anything for a closer game.

## The games
Four games, each one fresh game from its own seed (`dream.json` seed `"1222"`, the air date, plus the game's label).
Which AI coaches which side comes from the seed: the four AIs are put in an order; in game k the k-th AI coaches
Alabama and the next one (wrapping round) the Browns. So every AI coaches Alabama once and the Browns once, each time
against a different AI. Games 1 and 3 are played at the same time, then 2 and 4: two games that run together never
share a model. No coach sees another game.

Every decision is one fresh call with the rules (`prompt-dream-game.md` + the draft's `prompt-draft-rules.md` + the
pack, `dream-2026/data-pack.md`), both teams, every drive so far and the situation now: the draft's `game_prompt`.
An unusable answer is asked again once with the reason; a second unusable answer is made by the engine's chart coach
and logged as `fallback`. The episode says so if that happens. The AIs are never told which AI the other coach is.

## Stops
A provider that stays down, the cost limit (`max_usd`, $5) or the time limit (`max_minutes`, 100) stops the run; it
is then not used, and the next run plays all four games again under a new name. A completed run is used as it is.

## Files a run writes (`experiments/runs/<name>/`)
`summary.json` (coaches, scores, by model, calls, cost), `teams.json`, `prompt-game.txt`, `game-N.json` (every drive
and decision, replayable), `game-N-calls.json` (every call: prompt tail, reply, tokens, cost).
`python3 experiments/cfp/dream.py --check experiments/runs/<name>` replays every game from its seed and saved calls.

## Free checks
`python3 experiments/cfp/test_dream.py` and the dry run in `dream.py`'s docstring. Neither calls a model.
