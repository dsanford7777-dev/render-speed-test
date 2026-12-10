# College vs NFL dream matchup (episode for Tue Dec 22 2026)

Status Dec 10 2026: data, the bridge and the runner (experiments/cfp/dream.py, README-dream.md there) are built. No model has been run.

## What is here
- `nfl_sources/`: pages downloaded by `fetch-files.yml` on Dec 10 2026, never edited by hand. Wikipedia wikitext of the
  team's season page and of the eight division standings templates; ESPN's schedule and season statistics for the same
  team; Wikipedia pages of the head coaches.
- `nfl_build.py`: turns those into `nfl_teams/<year>-<team>.json`. It exits 1 unless the game scores add up to the
  standings' season totals, 32 teams are listed, league points for equal points against, and ESPN agrees on every score.
- `nfl_teams/`: 2016 and 2017 Cleveland Browns, 2019 Cincinnati Bengals, 2009 St. Louis Rams (the candidate opponents,
  plus the 2016 Browns, who are needed for the bridge below).

## What the numbers mean
`offense_vs_avg_nfl_team` and `defense_vs_avg_nfl_team` are points per game better (+) or worse (-) than an average NFL
team of that season, adjusted for the opponents played. They do NOT compare the team with college teams.

## The bridge
`nfl_bridge.py` writes `data/nfl-bridge.json`: 58 points a game, fitted to the published Browns -27 line over 2016
Alabama (see experiments/cfp/README-dream.md). Rerun it if sim.py's numbers change: dream.py refuses a bridge fitted on
other engine numbers.
