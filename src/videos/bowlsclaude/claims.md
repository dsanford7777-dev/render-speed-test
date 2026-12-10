# Short "Claude against the field": where every claim comes from

Run `bowl-picks-1`, Claude Haiku 5.5's entry = try 2 (first valid; picks.json). Data: `experiments/cfp/bowls-2026/data-pack.md`.
`python3 experiments/cfp/check_video_bowls.py` re-checks every number.

- 0 "5 times, the other 3 AIs all took the other team": B12 Air Force, B21 UCF, B28 Penn State, B29 Nebraska, B32 Baylor.
- 2 try-1: 37 picks; the extra "B31X" copies B31, why "Duplicate guard; ignore."
- 3 try-2 how_i_picked: "I weighed scoring margin and record against winning FBS teams most heavily ..."
- 4 UTSA 11-2, points 418-361 (+57); Air Force 9-3, 353-241 (+112).
- 5/6 margins and records: Nebraska +133 7-5 v Florida +74 8-4; Penn State +114 7-5 v Kentucky +19 8-4; UCF +36 6-6 v
  Minnesota -24 6-6; Baylor +100 6-6 v Missouri +75 7-5: bigger margin 5 of 5, better record 0 of 5.
- 7 upset_special B20 Central Michigan over Marshall; its confidence 1 (36th of 36).
