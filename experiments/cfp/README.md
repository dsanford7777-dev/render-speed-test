# AI playoff bracket experiment (AIRunsEverything)

Each AI is given the same record of the 2026 college football season and builds its own 12-team College Football
Playoff bracket. No winner is declared; the video shows what each one chose. Idea: a friend of Daniel's, Dec 6 2026.

## Files
- `prompt.md`: the instructions every model gets, word for word.
- `season-2026/data-pack.md`: the season record that follows the instructions in the same message (about 84,000
  characters): the playoff's rules, the ten conference title games, the committee's final top 25 with last week's
  rank, the committee's 12 seeds and who was left out, the final AP poll, and every game of all 138 FBS teams.
- `season-2026/games.csv` (901 games), `teams.csv` (138 teams, records, team colours), `rankings.json`: made from
  ESPN's files by `extract_espn.py`. `format.json`: the rules and the real bracket, written by hand from the sources
  named in it. `build_pack.py` turns these into `data-pack.md` (the workflow rebuilds it and stops if it differs).
- `bracket.py`: the runner. `.github/workflows/bracket.yml` runs it when `bracket.json` is pushed to main.
- Results: `experiments/runs/<name>/` (`prompt.txt`, `<model>/try-N.json`, `summary.json`).

## Where the season data comes from
- Game results, standings, rankings: ESPN's public site API, downloaded Dec 7 2026 05:24 UTC by `fetch-files.yml`
  (weekly scoreboards for weeks 1 to 14, standings, rankings, teams). The raw files (15 MB) are in git history:
  `git show 0a51f45:public/cfp/raw/espn-week01.json`.
- Rules: NCAA.com, "How the College Football Playoff works" (Aug 2026). Dates and sites: NCAA.com schedule page and
  Wikipedia's "2026-27 College Football Playoff" (`season-2026/sources/`).

## Checks made on the data (Dec 7 2026)
- Every team's overall and conference record added up from the 901 games equals ESPN's own standings (138 of 138),
  and equals the record printed beside every team in the committee ranking, the seed list and the AP poll.
  `extract_espn.py` stops if any of these differ.
- Second source for scores: all 59 scored games on Wikipedia's 2026 FBS season page that can be matched by name
  (kickoff games, top-10 matchups, upsets, title games) have the same score. `check_wikipedia.py`.
- Second and third source for the ranking: the final top 25 on NCAA.com and in ESPN's article are the same 25 in the
  same order; Wikipedia's playoff page has the same top 15 for both the final and the previous week.
- Scores quoted in news reports and checked by hand: Auburn 30, Alabama 23; USC 45, UCLA 10; Indiana 31, UCLA 21;
  Notre Dame 31, Miami 24; Indiana 27, USC 13; Florida 21, Kentucky 14.
- Game dates are US Eastern (ESPN gives UTC).

## How the models are asked
One user message, the same bytes for every model (its SHA-256 is in every result file). Claude is called straight
from Anthropic with default settings; the others through Kie.ai with reasoning at its lowest documented level, as
in the town runs. Each try is a fresh call. A reply that is not a valid bracket (12 seeds in order, team names from
the data, no team twice, champion in the bracket) is kept and reported, never asked again.

Decided before the first run: try 1 of each model is the bracket the video shows; tries 2 and 3 are only used to
say how often a model made the same choice. If a model's try 1 is not a valid bracket, the video says so and shows
its first valid try.

The pack tells the models what the real committee decided, on purpose (Daniel: "It needs to know how the season has
went and who was left out"). The prompt says they are bound neither by the committee nor by the automatic-bid
rules, and that agreeing is as acceptable as disagreeing.
