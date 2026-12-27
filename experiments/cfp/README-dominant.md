# The most dominant college football seasons (`"format": "dominant"`, AIRunsEverything, slot Fri Jan 8 2027)

From a chart Daniel sent on Dec 23 2026: the 20 biggest total point differences in a season.

## What is wrong with the chart
- Its numbers are those of StatMuse, which says its season data is complete from 1956. So 1944 Army (504-35) is missing.
- The NCAA left bowl games out of season statistics until 2002 (NCAA News, Sep 2 2002). Five of the chart's rows lack the
  bowl: 1983 Nebraska, 1987 Oklahoma and 1998 Kansas State (all lost it), 1993 Florida State and 1995 Nebraska.

## The 26 seasons (`dominant-26/seasons.csv`)
Every season from 1936 to 2025 by a major college team with a point difference of +391 or more, bowls included. +391 is the
lowest full-season figure of any team on the chart (1987 Oklahoma), so all 20 are in and six are added. Source: James Howell's
archive (jhowell.net), season pages for the totals, team pages for the bowls. Left out: the wartime military base teams
(Randolph Field and Second Air Force, both 1944) and everything before 1936.

## Three rounds, one change at a time
`chart` (names and years hidden, no bowls before 2002), `bowls` (bowls added), `names` (names and years shown). The prompt is
word for word the same. Then one question on the `bowls` table: which teams can you recognize?

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 only say how often. An invalid answer is asked again, at most three times.
- "The bowls changed it" is chart against bowls; "the names changed it" is bowls against names. A change that is no bigger
  than the change between tries of the same round is not called an effect.
- If the AIs recognize hidden teams, the video says so: then "names hidden" did not hide much.
- What an AI says from memory about a team is checked before it is used.
- The story is whatever comes out. One paid run (Daniel, Dec 23 2026; about $0.25, at most $3).
