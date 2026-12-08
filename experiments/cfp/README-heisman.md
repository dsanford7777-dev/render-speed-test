# AI Heisman experiment (AIRunsEverything)

Each AI is asked who should win the 2026 Heisman Trophy, two ways, before the real winner is announced
(Dec 12 2026, 7 p.m. Eastern). Idea: a friend of Daniel's, Dec 8 2026; the two-part shape is the friend's too.
Daniel chose "both parts" on Dec 8 2026.

1. **Open** (`prompt-heisman-open.md` + `heisman-2026/data-pack.md`): the season statistics of 262 players and their
   teams' win-loss records. The AI names its own top four, in order. It is never told who the real finalists are.
2. **Finalists** (`prompt-heisman-finalists.md` + `heisman-2026/finalists-pack.md`): the four real finalists, their
   season lines and every game they played, with each opponent's final record. The AI ranks the four.

The two questions are separate fresh calls, so nothing from one can reach the other. Neither pack holds a poll, a
ranking, a playoff seed, an award list, betting odds or any opinion: a viewer of the playoff-bracket video pointed
out that showing the committee's ranking steers the AIs, so here they get statistics and results only.

## Files
- `heisman_extract.py`: makes `heisman-2026/players.csv`, `pool.json` and `gamelogs.csv` from the raw downloads.
  The rule for who is in the pool is written at its top and was fixed before any model was asked.
- `heisman-2026/finalists.json`: the four finalists, written by hand from NCAA.com, ESPN and heisman.com.
- `heisman.py`: builds the two packs (`build_pack.py <folder>` calls it), and holds the answer shapes and checks.
- `bracket.py`: makes the calls when `bracket.json` says `"format": "heisman"`, for example
  `{"name": "heisman-1", "format": "heisman", "season": "heisman-2026", "tries": 3, "models": [...]}`.
  The workflow (`.github/workflows/bracket.yml`) is unchanged: it rebuilds the pack, stops if it differs, then runs.
- `heisman_check_cfbstats.py`: the second-source check below.
- Results: `experiments/runs/<name>/`: `prompt-open.txt`, `prompt-finalists.txt`, `<model>/open-try-N.json`,
  `<model>/finalists-try-N.json`, `summary.json`.

## Where the numbers come from
- ESPN's college football player statistics (the API behind its "Player Stats" pages), 2026 regular season, which
  runs through the conference title games of Dec 4 and 5. Downloaded Dec 8 2026, 07:36 to 07:42 UTC, by
  `fetch-files.yml`, the morning after the finalists were named. The four finalists' game logs come from the same
  API. The raw files (about 60 MB) are not kept in the tree; they are in git history at commit 96a0087, folder
  `public/heisman/raw` (for example `git show 96a0087:public/heisman/raw/espn-passing-p1.json`).
- Team names, conferences, records, game dates, scores and opponents come from the playoff experiment's
  `season-2026/teams.csv` and `games.csv` (checked there against ESPN's standings and Wikipedia).

## Checks made on the data (Dec 8 2026)
- Second source: cfbstats.com's 2026 national leader tables (rushing, passing, receiving, punt and kick returns,
  scoring, sacks, forced fumbles; top 100 each). 179 of the 262 pool players are in at least one table; all 761
  numbers compared are the same as ESPN's.
- Tackles for loss are left out everywhere: the two sources count them differently (all 33 players compared had
  different totals).
- Each finalist's games add up to his season line (attempts, completions, yards, touchdowns, interceptions,
  sacks, catches), every game in a log is one of his team's games in `games.csv`, and the number of games is the
  number in his season line. `heisman_extract.py` stops if any of this fails.
- ESPN's files never disagree with each other about a player (the same player appears in several lists).
- The finalists' season numbers equal the ones in NCAA.com's and ESPN's finalist stories (Dampier 3,329 passing
  yards, 33 touchdown passes, 767 rushing yards; Lopez 3,123, 25, 2 interceptions, 490 rushing yards, 12 rushing
  touchdowns; Mensah 3,970, 36, 4 interceptions, 76.1%; Smith 1,572 receiving yards, 20 touchdowns). ESPN's
  story prints 3,977 for Mensah; NCAA.com, ESPN's statistics and cfbstats all say 3,970.
- One name looks odd and is kept as the sources have it: both ESPN and cfbstats list Colorado's linebacker as
  "Gideon ESPN Lampron".

## How the models are asked
As in the playoff experiment: one user message per call, the same bytes for every model (its SHA-256 is in every
result file); Claude straight from Anthropic with default settings, the others through Kie.ai with reasoning at
its lowest documented level. A reply that is not a valid answer is kept and reported, never asked again.

A valid "open" answer: ranks 1 to 4 in order, four different players from the pool, each with the team the data
gives him; the two "next out" players are in the pool and not in the four. A valid "finalists" answer: ranks 1
to 4 in order, exactly the four finalists, and "winner" is the player ranked 1.

Decided before the run: try 1 of each model, for each question, is the answer the video shows; tries 2 and 3
only say how often a model made the same choice. If a try 1 is not valid, the video says so and shows that
model's first valid try. The video says the AIs saw statistics and team records only.

## Run heisman-1 (Dec 8 2026) and a correction to the check

Run `heisman-1`: 24 calls, $0.17. All 12 "finalists" answers were valid. Of the 12 "open" answers the run marked
only 4 valid, and that was the check's mistake, not the models':

- The prompt says "Write every player's name and team exactly as they are written in the data", and the pack's
  Team column prints "Utah (Big 12, 13-0)". Six answers copied that cell (and one wrote "Utah (Big 12)"). The check
  only accepted the bare "Utah", so it refused them.
- Fixed after the run (`same_team` in `heisman.py`): the team is right if it is the bare name or the name followed
  by a bracket. Nothing else in the checks changed, and no model was asked again.
- `heisman_recheck.py` checked the saved replies again and wrote `experiments/runs/heisman-1/recheck.json`: 22 of
  24 valid. The try files and `summary.json` are left exactly as the run wrote them, so the first verdicts stay on
  record.
- Still not valid, under the rule written before the run: Grok's open tries 2 and 3, which each name one of their
  own top four again under "next two out" (Darian Mensah in try 2, Noah Fifita in try 3).

So the video shows try 1 of every model for both questions (all eight are valid), and counts over "all answers"
are over the 10 valid open answers and the 12 finalists answers.
