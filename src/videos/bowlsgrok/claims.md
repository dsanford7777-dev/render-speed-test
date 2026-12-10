# Short "Grok predicted 2 scores": where every claim comes from

Run `bowl-picks-1`, Grok 4.7's entry = try 3 (first valid; picks.json). Data: `experiments/cfp/bowls-2026/data-pack.md`.
`python3 experiments/cfp/check_video_bowls.py` re-checks every number.

- 0/3 "For 34 of 36, one of 2 scores": 28-24 x17, 24-21 x17 (27-24 x2).
- 1 set-up: data pack; prompt (winner, score, most confident first); no rankings or betting lines (bowls.py BANNED).
- 2 "3 tries just to pick every game once": try-1 35 picks (B15 missing); try-2 38 picks (B10 missing; B12 with both
  UTSA and Air Force as winners, B14 and B35 twice); try-3 valid.
- 4 order after its top 8 = kickoff order (bowls.json ids).
- 5 B14 why: "11-2 record over 11-2 New Mexico." Liberty 11-2, New Mexico 11-2.
- 6 upset_special: Jacksonville State (10-3) over Louisiana (9-3): the better record.
- 7 its confidence 36 = B09 Toledo; GPT's and Gemini's upset_special = B09 Georgia Southern.
- 8 leaderboard: the follow-up episode.
