# R1CardByu: every sentence and its source

TEST RESULTS from /tmp/sc/r_ind.json

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "4 AIs picked the first game of the playoff, Indiana at BYU." -- run cfp-picks-1; picks-2026.json R1-8v9
- "3 took BYU." -- official picks R1-8v9: GPT, Grok, Gemini BYU
- "Claude took Indiana, all 3 times we asked." -- claude-haiku-5-5 try-1/2/3.json R1-8v9: Indiana
- "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title." -- claude try-1 R1-8v9 why: 'Indiana had the stronger margin (+228 vs +156) and won the Big Ten title'
- "GPT and Gemini pointed to BYU's wins at home." -- gpt try-1 why: 'BYU beat Notre Dame and Arizona at home'; gemini try-1 why: 'BYU is undefeated at home, including a win over Notre Dame'
- "Grok's reason: BYU's higher committee rank." -- grok try-1 why: 'BYU higher committee rank'
- "Friday night, they played." -- picks-2026.json: 2026-12-18
- "Indiana won, 27-24." -- result R1-8v9: Indiana 27-24
- "Claude was right. The other 3 were wrong." -- official picks vs result
- "And the scores they wrote:" -- official picks R1-8v9 scores
- "Claude had the exact score." -- Claude's official pick for R1-8v9 is Indiana 27-24, the real score 27-24
- "After round 1, Claude is alone in first, with 3 of 4." -- standings: Claude 3 of 4; GPT 2 of 4; Grok 2 of 4; Gemini 2 of 4
- "Indiana plays Georgia next, in the Peach Bowl, on New Year's Day." -- picks-2026.json QF-PEACH 2027-01-01: Georgia v winner of R1-8v9
- "All 4 AIs have Georgia." -- official picks QF-PEACH: Georgia in all four (all 12 tries)
- "Were you with Claude, or the other 3?" -- question to viewers
