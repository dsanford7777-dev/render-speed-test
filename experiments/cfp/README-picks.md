# The playoff picks experiment (AIRunsEverything)

Each AI is given the same record of the 2026 college football season and picks the winner and the score of all 11
games of the real 2026-27 College Football Playoff, before any of them is played (first game: December 18, 2026).
The picks are then scored against the real results, round by round, in later videos. Approved by Daniel on Dec 9
2026 (one paid run).

## What the models are given
- `season-2026/data-pack.md`, byte for byte the pack of the first bracket run (cfp-bracket-1): the rules, the ten
  conference title games, the committee's final top 25 and its 12 seeds, the final AP poll, and every game of all
  138 FBS teams (see README.md for where it comes from and how it was checked). The models are picking the real
  bracket, so the real seeds are part of the question; nothing later than December 6, 2026 is in the pack.
- `prompt-picks.md`, word for word, in front of it: the 11 games with their dates and sites, the answer's shape, and
  "Judge only from the data below". One user message, the same bytes for every model (its SHA-256 is in every result
  file).
- The bracket itself is `picks-2026.json`, written by hand from Wikipedia's "2026-27 College Football Playoff" page
  (saved in `season-2026/sources/`), ESPN's seedings and NCAA.com's schedule page. `picks.py` stops if the prompt
  and that file name different games.

Game ids, in the order played: `R1-8v9` (Indiana at BYU), `R1-6v11` (Iowa at Tennessee), `R1-5v12` (Boise State at
Texas), `R1-7v10` (Texas Tech at Miami), `QF-FIESTA` (Utah v the 7/10 winner), `QF-COTTON` (Notre Dame v the 6/11
winner), `QF-PEACH` (Georgia v the 8/9 winner), `QF-ROSE` (Wake Forest v the 5/12 winner), `SF-ORANGE` (Peach winner v
Rose winner), `SF-SUGAR` (Fiesta winner v Cotton winner), `FINAL`.

## How to run
`bracket.json` on main (the existing workflow, unchanged):

    {"name": "cfp-picks-1", "format": "cfppicks", "season": "season-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Models are called as in the bracket runs (README.md): each try is a fresh call; Claude's answer limit is 16,000
tokens. Results: `experiments/runs/<name>/prompt.txt`, `<model>/try-N.json`, `summary.json`.

A valid answer (`picks.check`): the 11 games in the order above; each game between the two teams the bracket and the
answer's own earlier picks put there; a score with the winner's points first and no tie; a confidence that is a whole
number from 50 to 100; the champion is the winner of its FINAL; `toughest_call.game` is one of the 11 ids. An answer
that is not valid is kept and reported, never asked again.

## Decided before the run
- **The official picks.** Try 1 of each model is its official set of picks: the one the videos show and the only one
  that is scored. If a model's try 1 is not valid, the videos say so and its first valid try is official. Tries 2 and
  3 are only used to say how often a model made the same pick ("3 of 3").
- **Scoring.** One point for every game whose real winner is the team the official picks have winning that game. 11
  points possible. A later-round pick counts when that team wins that game, whoever it beat: if an AI has Georgia
  winning the Peach Bowl over BYU and Georgia wins it over Indiana, the pick is right. A pick of a team that has
  already been knocked out is simply wrong when the game is played.
- **Tie-break at the end.** Between models level on points after the title game: the smaller miss on the title
  game's score (points off on the winner's score plus points off on the loser's score, whoever the teams are).
  Still level: they share the place.
- **Scores and confidence.** The scores and the 50 to 100 confidence are the model's own picks, not results or
  odds: a video says so. They are used to describe the picks (its surest pick, its closest game) and, for scores,
  the tie-break. They give no points.
- **An upset** in the videos means the lower-seeded team (the bigger seed number) winning the game.
- The reasons a model writes can contain slips. A quoted reason is checked against the pack before it is used.
- The videos say this is one setup (one prompt, one season file, each model's first answer), not a leaderboard of
  the models in general.

## Scoring later
After each real game, add it to `"results"` in `picks-2026.json`:

    "results": {"R1-8v9": {"winner": "<team>", "loser": "<team>", "score": "<winner's points>-<loser's points>"}}

from a named source (put the source in the commit message), then:

    python3 experiments/cfp/picks.py score experiments/runs/cfp-picks-1

prints each model's official picks scored so far, whether its champion pick is still alive, and (after the final)
the tie-break number. `picks.py` refuses a result that does not fit the bracket.
