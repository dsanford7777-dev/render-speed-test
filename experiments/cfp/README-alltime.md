# The all-time four-team playoff (`"format": "alltime"`, AIRunsEverything, Thu Jan 14 2027)

1995 Nebraska, 2001 Miami, 2019 LSU, 2020 Alabama. Daniel approved one run (at most $3) and one narration on Dec 23 2026.

## Decided before the run
- Matchups: seeded by average winning margin over the full season. Nebraska 38.7, Miami 32.9, Alabama 29.1, LSU 26.5, so
  Nebraska v LSU and Miami v Alabama. The models are told the matchups, not the seeds or the rule.
- "named" and "blind" carry the same figures in the same order. Blind drops team names, opponents' names and years. The
  instructions differ too: named may use outside knowledge, blind may not. So a change of champion is "with names" against
  "stats only", not proof of what caused it.
- These teams may be recognised from their figures. "recognize" asks that in a fresh call. If a model names them, the video says so.
- Try 1 of each model is shown (first valid try if try 1 is not valid, and said). Tries 2 and 3 only say how often.

## Sources (`alltime-four/alltime.json`)
- Scores: Wikipedia season pages. Totals match James Howell's archive (all-seasons-1936-2025.csv, made by the
  dominant-seasons episode) for all four teams. Opponents' final records and the national scoring averages come from that archive.
- 2019 LSU and 2020 Alabama statistics: cfbstats.com team pages (whole season).
- 1995 Nebraska: huskermax.com season statistics (11 games) plus its Fiesta Bowl box score.
- 2001 Miami: miamihurricanes.com season statistics (11 games, through Dec 1) plus the Rose Bowl box score on huskermax.com.
- Northwestern State (2019 LSU's third opponent) is an FCS team and is shown as "lower-division team", without a record.
