# R1CardX: every sentence and its source

Results: picks-2026.json.

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "4 AIs picked every game of the College Football Playoff." -- run cfp-picks-1
- "In round 1, all 4 got the same game wrong." -- R1-6v11: no AI's official pick had Iowa
- "Iowa at Tennessee." -- picks-2026.json R1-6v11
- "Tennessee was the 6 seed, at home. Iowa, the 11." -- picks-2026.json seeds: Tennessee 6, Iowa 11; site: Tennessee's home stadium
- "All 4 took Tennessee." -- official picks R1-6v11: all Tennessee
- "How sure, out of 100? Claude 55, GPT 61, Grok 65, Gemini 64." -- official picks' confidence (50-100): Claude 55, GPT 61, Grok 65, Gemini 64
- "Iowa won, 25-24." -- result R1-6v11: Iowa 25-24
- "Every bracket loses that point." -- README-picks.md: one point per game
- "Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day." -- picks-2026.json QF-COTTON 2027-01-01
- "All 4 AIs have Notre Dame." -- official picks QF-COTTON: Notre Dame in all four
- "Can Iowa do it again?" -- question to viewers
