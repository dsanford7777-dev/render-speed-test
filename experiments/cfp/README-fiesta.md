# The Fiesta Bowl coached by four AIs (episode for Wed Dec 30 2026, 10 AM Central)

For the AIRunsEverything channel. The real game: College Football Playoff quarterfinal at the Fiesta Bowl, Wed Dec 30
2026, 6:30 PM Central, State Farm Stadium, Glendale, Arizona: Utah against the winner of Texas Tech at Miami (first
round, Sat Dec 19, 6:30 PM Central). The episode goes out the morning of the game, so nothing in it can know the result.

It runs on the same runner as the playoff experiments (`bracket.py`, `"format": "fiesta"`, folder `fiesta-2026`), with
the same four AIs called the same way, on the football draft's engine (`experiments/football/sim.py`) and its coaching
code (`draft.py`: `ModelCoach`, `game_prompt`, `Ctx`, `play`, imported, not copied), exactly as the college against NFL
matchup did (`dream.py`). No engine file was changed for it.

Everything on this page was written before the run, and the ratings were fixed on Dec 10 2026, before anyone knew which
team Utah would play. Nothing here may change after `fiesta-2026/fiesta.json` has been used by a real run.

## The teams and their ratings
`experiments/football/season2026.py` rates 2026 teams with the pool's own formulas (`pool.py`, see
`experiments/football/README.md`): offense and defense in points per game against the average FBS team of the season,
special teams from field goal accuracy, punting and punt returns, the staff from run share, pace and third downs.

- The cut-off: every game through the conference championship games of Dec 5 2026, as ESPN showed the season on Dec 10
  2026 (9:59 PM Central). No playoff game and no bowl game is in any rating. Utah has a first-round bye and its opponent
  does not, so this keeps both teams on thirteen games each, and it keeps the first-round result from moving a rating
  after the fact. The season average, 27.63 points a game, is every FBS team at that same moment (138 teams).
- Three sources had to agree on games, wins, points for and points against before a team was rated: ESPN's standings,
  ESPN's schedule with scores, and the team's Wikipedia season page. All three teams agree.
- As rated (`experiments/football/data/teams-2026.json`):
  - 2026 Utah (Morgan Scalley, 13-0): offense +11.1, defense +7.3, special teams +0.3, staff +11.5
  - 2026 Texas Tech (Joey McGuire, 11-2): offense +10.1, defense +3.4, special teams +1.7, staff -1.8
  - 2026 Miami (Mario Cristobal, 11-2): offense +14.3, defense +7.4, special teams +1.6, staff +13.2
- Not adjusted for schedule strength, like every rating in the pool. The episode says so.
- With chart coaches on both sides, 2,000 games each (`fiesta-2026/preview.json`): Utah beats Texas Tech in 1,356
  (average 35-28); Utah beats Miami in 766 and loses 1,234 (average 29-34). The AIs are told the number for the game
  they play. The episode must not tune anything for a different result.

## When the opponent is known (night of Dec 19)
1. Fetch the first-round result again (ESPN's postseason schedule of both teams and a second source) and write two
   fields of `fiesta-2026/fiesta.json`: `"opponent"` (the ESPN team id, 2641 Texas Tech or 2390 Miami) and
   `"opponent_reached"`, one sentence with the checked score, for example "Miami reached it by beating Texas Tech 31-24
   in the first round on December 19; Utah did not play in the first round." The ratings are not rebuilt.
2. `python3 experiments/cfp/fiesta.py experiments/cfp/fiesta-2026`, then `--pin`, then `test_fiesta.py` and the dry run.
3. The paid run needs Daniel's OK: push `bracket.json` (see `fiesta.py`'s docstring) with a new `"name"`.

## The games
Four games, each one fresh game from its own seed (`fiesta.json` seed `"1230"`, the air date, plus the game's label).
Which AI coaches which team comes from the seed: the four AIs are put in an order; in game k the k-th AI coaches Utah
and the next one (wrapping round) the opponent. So every AI coaches Utah once and the opponent once, each time against
a different AI. Games 1 and 3 are played at the same time, then 2 and 4: two games that run together never share a
model. No coach sees another game.

Every decision is one fresh call with the rules (`prompt-fiesta-game.md` + the draft's `prompt-draft-rules.md` + the
pack, `fiesta-2026/data-pack.md`), both teams, every drive so far and the situation now: the draft's `game_prompt`.
An unusable answer is asked again once with the reason; a second unusable answer is made by the engine's chart coach
and logged as `fallback`. The episode says so if that happens. The AIs are never told which AI the other coach is.

## What the episode may and may not say
- It is four simulated games, not a prediction of the real one: a team "won 3 of 4 in our simulation".
- The simulation knows each team only as four ratings from its season's scoring and a few rates. It knows no player,
  no injury, no opt-out and no matchup. If Texas Tech is the opponent, the real 34-33 title game of Dec 5 is one of the
  thirteen games in both teams' ratings and is told to the coaches as a fact.
- After the real game, any comparison with the real score comes from a checked source, in a later video or a comment.

## Stops
A provider that stays down, the cost limit (`max_usd`, $5) or the time limit (`max_minutes`, 100) stops the run; it
is then not used, and the next run plays all four games again under a new name. A completed run is used as it is.

## Files a run writes (`experiments/runs/<name>/`)
`summary.json` (coaches, scores, by model, calls, cost), `teams.json`, `prompt-game.txt`, `game-N.json` (every drive
and decision, replayable), `game-N-calls.json` (every call: prompt tail, reply, tokens, cost).
`python3 experiments/cfp/fiesta.py --check experiments/runs/<name>` replays every game from its seed and saved calls.

## Free checks
`python3 experiments/football/season2026.py` (the three sources agree, the ratings are what the sources give),
`python3 experiments/cfp/test_fiesta.py` and the dry run in `fiesta.py`'s docstring. None calls a model.

## Opponent set (Dec 19 2026, 11:25 PM Central)
Miami beat Texas Tech 35-33 in double overtime in the first round on Dec 19 (final on ESPN's schedule and scoreboard
and on Wikipedia's 2026-27 College Football Playoff and 2026 Fiesta Bowl pages; copies in
`experiments/football/sources/2026/first-round/`). `fiesta.json` now names Miami (2390) and was pinned. The ratings
were not rebuilt: they are the Dec 10 ratings above (Utah 766, Miami 1,234 of 2,000 chart-coach games, average 29-34).
The run: `fiesta-1`, Daniel's OK on Dec 10 2026 ("Run and narrate").
