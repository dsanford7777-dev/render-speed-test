# AI coach of the year experiment (AIRunsEverything)

Each AI is asked who should be the 2026 college football coach of the year, two ways, before the real winner of the
Eddie Robinson Coach of the Year Award is announced (Football Writers Association of America, Dec 17 2026). Approved by
Daniel on Dec 9 2026 as part of the football run (one paid run). Shaped like the Heisman experiment (README-heisman.md).

1. **Open** (`prompt-coach-open.md` + `coach-2026/data-pack.md`): all 138 FBS head coaches of 2026, whether each was
   new in the job, the team's records for 2026, 2025 and 2024, and every game of the season. The AI names its own top
   five, in order. It is never told who the real finalists are.
2. **Finalists** (`prompt-coach-finalists.md` + `coach-2026/finalists-pack.md`): the 11 real finalists, how long each
   has been his team's head coach, the same records, and every game his team played. The AI ranks all 11.

The two questions are separate fresh calls. Neither pack holds a poll, a ranking, a playoff place, a preseason
prediction, betting odds or any opinion (`coach.py` stops if a banned word is in a pack). The open pack does not hold
the words "finalist" or "Eddie Robinson".

## Files
- `coach_extract.py`: makes `coach-2026/coaches.csv` from the raw downloads. Its rules are written at its top.
- `coach-2026/finalists.json`: the 11 finalists, written by hand from the FWAA's release of Dec 8 2026.
- `coach-2026/sources/`: the FWAA release and the three Wikipedia pages the coach list was checked against.
- `coach.py`: builds the two packs (`build_pack.py <folder>` calls it), and holds the answer shapes, the checks and
  the calls (`bracket.py` hands over when `bracket.json` says `"format": "coach"`), for example
  `{"name": "coach-1", "format": "coach", "season": "coach-2026", "tries": 3, "models": [...]}`.
- Results: `experiments/runs/<name>/`: `prompt-open.txt`, `prompt-finalists.txt`, `<model>/open-try-N.json`,
  `<model>/finalists-try-N.json`, `summary.json`.

## Where the data comes from
- Games, scores, 2026 records, conferences: the playoff experiment's `season-2026/games.csv` and `teams.csv` (ESPN,
  checked there against ESPN's standings and Wikipedia).
- 2025 and 2024 records: ESPN's final standings of those seasons (all games, bowls and playoff included), downloaded
  Dec 10 2026 13:07 UTC by `fetch-files.yml`.
- Head coaches: ESPN's head coach of each team (downloaded Dec 10 2026 13:12 UTC) and Wikipedia's "List of current
  NCAA Division I FBS football coaches". Both lists show today's coach, so the 21 teams in the coaching-change tables
  of Wikipedia's 2026 season page are written by hand in `coach_extract.py` from those tables (who coached the 2026
  regular season, when he left, who finished it); the script checks every name and date against the page's text.
- The raw files (12 MB) are not kept in the tree; they are in git history, folder `public/coach/raw`, at commits
  629c8f2 (standings, Wikipedia, FWAA release) and 7dbbc85 (ESPN coaches), for example
  `git show 629c8f2:public/coach/raw/espn-standings-2025.json`.

## Checks made on the data (Dec 10 2026)
- For the 117 teams in no 2026 change table, ESPN and Wikipedia name the same head coach (the script stops otherwise).
- ESPN's 2026 standings, downloaded again with the earlier seasons, equal `teams.csv` for all 138 teams.
- The 11 finalists' 2025 records in ESPN's standings equal the record on Wikipedia's 2025 page of each team, and
  their 2026 records equal the ones printed in the FWAA release (UCLA 10-3, Boise State 11-2, Wake Forest 12-1,
  New Mexico 11-2, Iowa 10-2, Notre Dame 11-1, UMass 6-6, Tennessee 10-2, Texas Tech 11-2, Utah 13-0, Georgia 12-1).
- Each finalist's season number as head coach is the `hc_year` line of Wikipedia's 2026 page of his team. The FWAA
  release agrees where it says (Chesney first, Scalley first, Harasymiak second, Ferentz 28th). Danielson: third full
  season; he was also interim head coach for the last games of 2023, and the pack says so.
- "New in 2026" (33 coaches) means he had not been the team's head coach in any regular-season game before 2026.
  Three coaches Wikipedia's list dates from 2025 took the job after that regular season ended and are counted as
  new: John Hauser (Ohio, Dec 17 2025), Pete Golding (Ole Miss, Nov 30 2025), Blake Anderson (Southern Miss, Dec 6
  2025). Morgan Scalley (Utah) coached the 2025 bowl game and is new by the same rule.
- North Dakota State and Sacramento State moved up to FBS in 2026, Delaware and Missouri State in 2025: their
  earlier records are shown as "FCS".

## How the models are asked
As in the other experiments: one user message per call, the same bytes for every model (its SHA-256 is in every
result file); Claude straight from Anthropic with default settings, the others with reasoning at its lowest
documented level. A reply that is not a valid answer is kept and reported, never asked again.

A valid "open" answer: ranks 1 to 5 in order, five different teams from the data, each with that team's head coach;
the two "next out" teams are in the data and not in the five. A valid "finalists" answer: ranks 1 to 11 in order,
exactly the 11 finalists, and "winner" is the coach ranked 1. A name counts if it is the name itself or the name
followed by a comma or a bracket, because the packs print "Bob Chesney, UCLA (Big Ten)" (decided before the run,
after heisman-1 showed that models copy the pack's whole cell).

Decided before the run: try 1 of each model, for each question, is the answer the video shows; tries 2 and 3 only
say how often a model made the same choice. If a try 1 is not valid, the video says so and shows that model's first
valid try. The video says the AIs saw records and results only.
