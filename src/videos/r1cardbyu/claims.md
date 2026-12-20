# R1CardByu: every sentence and its source

Results: picks-2026.json.

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "4 AIs picked the first game of the playoff, Indiana at BYU." -- run cfp-picks-1; picks-2026.json R1-8v9
- "3 took BYU." -- official picks R1-8v9: GPT, Grok, Gemini BYU
- "Claude took Indiana, all 3 times we asked." -- claude-haiku-5-5 try-1/2/3.json R1-8v9: Indiana
- "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title." -- claude try-1 R1-8v9 why: 'Indiana had the stronger margin (+228 vs +156) and won the Big Ten title'
- "GPT and Gemini pointed to BYU's wins at home." -- gpt try-1 why: 'BYU beat Notre Dame and Arizona at home'; gemini try-1 why: 'BYU is undefeated at home, including a win over Notre Dame'
- "Grok's reason: BYU's higher committee rank." -- grok try-1 why: 'BYU higher committee rank'
- "Friday night, they played." -- picks-2026.json: 2026-12-18
- "BYU won, 31-21." -- result R1-8v9: BYU 31-21
- "The other 3 were right. Claude was the one that missed." -- official picks vs result
- "Now the scores they wrote." -- official picks R1-8v9 scores
- "Closest score: Gemini, with 27-23." -- among the AIs that picked BYU, off by 6 points team by team, the fewest (scorecard.py 'closest'): Gemini
- "After round 1, Claude is 1 point out of first, with 2 of 4." -- standings: GPT 3 of 4; Grok 3 of 4; Gemini 3 of 4; Claude 2 of 4
- "BYU plays Georgia next, in the Peach Bowl, on New Year's Day." -- picks-2026.json QF-PEACH 2027-01-01: Georgia v winner of R1-8v9
- "All 4 AIs have Georgia." -- official picks QF-PEACH: Georgia in all four (all 12 tries)
- "Were you with Claude, or the other 3?" -- question to viewers
