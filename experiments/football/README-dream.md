# College vs NFL dream matchup (episode for Tue Dec 22 2026)

Status Dec 10 2026: data only. No model has been run and no game has been simulated.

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

## The bridge (not built yet)
The shared simulator (`sim.py`, built by the football draft episode) rates units in points per game against an average
FBS team. To put an NFL team on that scale one number is needed that no box score gives: how much better an average NFL
team is than an average FBS team. Plan: take it from the one published line that can be sourced, handicapper Danny
Sheridan's Browns -27 over Alabama on a neutral field (CBS Sports, Nov 15 2016; both teams of the 2016 season), split
evenly between offense and defense, and say so in the video. Cross-check: WhatIfSports' 1,001 simulated games reported
by NFL.com in Dec 2016 (Browns won 93.9%, average score 33-14).
