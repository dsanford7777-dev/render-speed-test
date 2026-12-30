# Eight undefeated champions, the losers keep playing (`"format": "undefeated"`, AIRunsEverything, Sun Jan 17 2027 noon CT)

Approved by Daniel on Dec 30 2026 (decision card, "Yes, long video for Jan 17 at noon"): one run (about $1.50, at most $5)
and one narration (at most 6,000 credits). Everything here was written before the run.

## The question
2001 Miami v 2019 LSU, 2005 Texas v 2010 Auburn, 2018 Clemson v 2020 Alabama, 2013 Florida State v 2025 Indiana. The
matchups are those of a fan post; nothing else of it is used. All eight went undefeated: 112-0 together. First each AI
calls the four scores and names the team that would lose three times. Then the games are played in the simulator with
the AIs coaching. The losers meet (game 1 v game 2, game 3 v game 4), then the two teams that lost again meet. The team
that loses all three is "the weakest undefeated champion".

## Teams (`experiments/football/undefeated.py` -> `data/undefeated-8.json`)
- Offense and defense are measured against each team's real opponents: points scored minus what those opponents allowed
  on average in their other games, and the same the other way round. Lower-division opponents are left out. Not
  adjusted a second time for the opponents' own opponents.
- Schedules and scores: Wikipedia season pages; 2001 Miami from the all-time episode's sheet. Totals must equal James
  Howell's archive, which also gives the opponents' records and points (`data/undefeated-opponents.csv`).
- Special teams, staff, run share and pace: `pool.py`'s numbers. 2001 Miami is older than that data: the school's 2001
  statistics, 11 games without the Rose Bowl, same formulas.

## Rules fixed before the run
- Engine `sim.py` unchanged. Seed `"0117"` (the air date) plus the game's label. No coaching difference: `baseline.json`.
- Each AI coaches one team in each half of the bracket and keeps it for every game that team plays. Two AIs always differ
  in rounds 1 and 2. If the last game gives both teams to the same AI, it coaches both, in separate calls, and the video says so.
- Three tries at the calls: try 1 is shown (the first valid try if try 1 is not valid, and said). Tries 2 and 3 only say how often.
- Every coaching decision is a fresh call. From round 2 a coach is told only the scores of the two teams' earlier losses.
- One set of games = one sample. The video says what 2,000 brackets without AI coaches gave, whether it agrees or not.
- The one run is played in two parts because seven games do not fit in one 120-minute job: undefeated-1a (calls, round 1),
  undefeated-1b (rounds 2 and 3, `first_round_run`). Each stops at $2.50. A part that stops is not used.
