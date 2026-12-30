# Every college football champion until 2100 (`"format": "champs"`, AIRunsEverything, slot Sun Jan 31 2027)

From a post Daniel sent on Dec 29 2026, where an app simulated the sport to 2100. Ours is a prediction by four AIs, not a
simulation, and the video says so. Nothing of the post's results or art is used.

## Two rounds, one change
`asis` and `equal` are word for word the same except THE FUTURE paragraph: in `equal` every school has the same money for
players. 4 AIs x 2 rounds x 3 tries = 24 answers, each a fresh call.

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 only say how often. A broken answer is asked again, at most three times in all.
- "Never wins" is counted from the 73 champions, for the 20 schools in `watch` (champs.json), picked by hand before the run.
- "Equal money changed it" is `equal` against `asis`. A change no bigger than between tries of one round is not called an effect.
- An AI's reason is its opinion. What it says about the past is checked before it is used.
- The story is whatever comes out. One paid run (Daniel, Dec 30 2026; about $0.25, at most $3).

## Data
- Records 2004 to 2025: `experiments/football/data/fbs-standings-2004-2025.csv` (ESPN). Champions: `data/pool.json`.
- `champs-2100/standings-2026.csv` holds the season through Dec 5 2026. After the title game of Jan 25 2027: replace it with
  ESPN's final standings, set `standings_2026_through` and `champion_2026`, set `final` to true, run `champs.py champs-2100`.
  The paid run refuses to start until then.

## Start (after the title game)
`bracket.json`: {"name": "champs-1", "format": "champs", "season": "champs-2100", "tries": 3, "models": [the usual four]}
