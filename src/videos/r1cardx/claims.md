# R1CardX: every sentence and its source

TEST RESULTS from /tmp/sc/r_ind.json

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "4 AIs picked every game of the College Football Playoff." -- run cfp-picks-1
- "In round 1, all 4 got the same game wrong." -- R1-5v12: no AI's official pick had Boise State
- "Boise State at Texas." -- picks-2026.json R1-5v12
- "Texas was the 5 seed, at home. Boise State, the 12." -- picks-2026.json seeds: Texas 5, Boise State 12; site: Texas's home stadium
- "All 4 took Texas." -- official picks R1-5v12: all Texas
- "How sure, out of 100? Claude 62, GPT 83, Grok 70, Gemini 82." -- official picks' confidence (50-100): Claude 62, GPT 83, Grok 70, Gemini 82
- "Boise State won, 28-27." -- result R1-5v12: Boise State 28-27
- "Every bracket loses that point." -- README-picks.md: one point per game
- "GPT loses more: it also had Texas winning the Rose Bowl." -- GPT's official picks: QF-ROSE Texas over Wake Forest
- "Next for Boise State: Wake Forest, in the Rose Bowl, on New Year's Day." -- picks-2026.json QF-ROSE 2027-01-01
- "Claude, Grok and Gemini have Wake Forest." -- official picks QF-ROSE: Wake Forest for Claude, Grok and Gemini
- "Can Boise State do it again?" -- question to viewers
