# The bowl-picks experiment (AIRunsEverything)

Each AI is given the 36 bowl games of the 2026-27 season and both teams' full 2026 seasons, and picks every game:
winner, loser, a score, and an order of confidence. The picks are saved before any bowl is played and scored as the
real results come in (leaderboard episodes are planned for Dec 27 2026 and Jan 4 2027). Approved by Daniel on
Dec 9 2026 (one paid run).

## What the models are given: matchups and game results only
`bowls-2026/data-pack.md`, built by `bowls.py` from:
- `bowls-2026/bowls.json`: the 36 bowls that are not College Football Playoff games, in kickoff order, ids B01 to
  B36. Made by `bowls_extract.py` from ESPN's postseason scoreboard (downloaded Dec 10 2026 13:03 UTC by
  `fetch-files.yml`; raw file in git history, `git show 850a1d9:public/bowls/raw/espn-post-b.json`). The playoff's
  11 games are left out: they are another episode. The FCS Celebration Bowl (Dec 12) is not on ESPN's FBS list.
- the checked season files of the bracket experiment (`season-2026/games.csv`, 901 games, and `teams.csv`; see
  README.md for where they come from and how they were checked).

Checks made on Dec 10 2026:
- All 36 matchups, dates and Eastern kickoff times are the same on NCAA.com's bowl schedule page
  (`bowls-2026/sources/ncaa-bowl-schedule.txt`; team names differ only in spelling: App State, Miami (OH), JMU).
- All 72 teams are in `teams.csv`, and each one's record there equals the record ESPN prints beside it on the bowl
  schedule (`bowls_extract.py` stops otherwise).
- `check_pack_bowls.py` re-adds every record, points total and split from the game lines printed in the pack, compares
  every opponent's record tag with `teams.csv`, and searches the pack for ranking and betting words (2,270 checks).

The pack does NOT contain: any ranking or poll, the playoff field, betting lines, or anything about injuries,
coaching changes or players sitting out. `bowls.py` stops if a word in its `BANNED` list turns up. The two teams of a
bowl are always in alphabetical order, so the order suggests nothing.

What the pack holds:
1. The 36 bowls: id, name (without the sponsor), date, city, the two teams with conference and record. The Boca
   Raton Bowl is marked as Florida Atlantic's home stadium (ESPN does not flag it as a neutral site and lists
   Florida Atlantic as the home team).
2. For each bowl: whether the two teams met, the opponents both played, and for each team a summary line (record,
   conference record, points, home/away/neutral, record against winning FBS teams / other FBS teams / FCS teams,
   opponents' combined record, last five results) and every game with the opponent's conference and final record.

Army's record (6-5) is from before Army v Navy (Dec 12 2026); the pack says so.

## The question
`prompt-bowls.md`, word for word, followed by the pack: one user message, the same bytes for every model (its SHA-256
is in every result file). For every bowl: winner, loser, a score and a short reason, listed from the pick the model
is most sure of to the one it is least sure of. It also names its "upset special" (the team it picked that most
people would not expect to win), the game it expects to be closest, and what it weighed.

Put this in `bracket.json` (the existing workflow, unchanged):

    {"name": "bowl-picks-1", "format": "bowls", "season": "bowls-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Models are called as in the bracket runs (see README.md). Results: `experiments/runs/<name>/prompt.txt`,
`<model>/try-N.json`, `summary.json`.

A valid answer (`bowls.check`): 36 picks, each of B01 to B36 exactly once; in each, winner and loser are that bowl's
two teams as the pack writes them (a name followed by the pack's bracket, "Tulsa (American, 7-5)", is read as the
name); a score with the winner's points first and no tie; `upset_special` names a bowl and the team the model picked
to win it; `closest_game` names a bowl. An answer that is not valid is kept and reported, never asked again.

## Decided before the first run
- Try 1 of each model is its entry: the picks the videos show and the picks that are scored. Tries 2 and 3 are only
  used to say how often a model made the same pick ("3 of 3"). If a model's try 1 is not valid, the video says so
  and its first valid try is its entry.
- Scoring, as the prompt tells the models: 1 point for each correct winner. Ties are broken by confidence points:
  a correct pick is worth 36 if it is first in the model's list, down to 1 for the last. A bowl that is cancelled
  or not played counts for nobody.
- A plain baseline is scored beside the AIs and never called an AI: "the better record" (the team with the higher
  share of games won; if the shares are equal, the team with the better points margin over its whole season; if
  that is equal too, no pick, scored as wrong). It is counted from the season files, costs nothing, and is fixed in
  `picks.json` before the first bowl.
- The predicted scores are the model's own picks, not results: a video says so.
- The reasons a model writes can contain slips. A quoted reason is checked against the pack before it is used.
- The video says the AIs saw matchups and results only, and that this is one setup, not a leaderboard of the models.

## Scoring files
`bowls_score.py RUN_FOLDER` writes `bowls-2026/picks.json` (each model's entry, bowl by bowl, with confidence
points; tries 2 and 3 beside it; the baseline). `bowls-2026/results.json` holds the real results as they come in
(`{"B01": {"winner": "<team>", "score": "31-24"}}`); with it, `bowls_score.py` prints the leaderboard.
