# R1Card: every sentence and its source

TEST RESULTS from /tmp/sc/r_ind.json

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "Round 1 of the College Football Playoff is over." -- the four first-round results in picks-2026.json
- "4 AIs picked every game before kickoff." -- run cfp-picks-1 (made Dec 10, before the first game on Dec 18): 11 games each
- "Only 1 of them picked Indiana." -- official picks R1-8v9: Claude Indiana; GPT, Grok, Gemini BYU
- "And Indiana won." -- result R1-8v9: Indiana 27-24
- "1 game fooled all 4." -- games no AI's official picks got right: R1-5v12
- "The rules: each AI's first try is its official set of picks." -- README-picks.md (written before the run): try 1 is official
- "1 point for every game it gets right." -- README-picks.md: one point per game
- "11 games, 11 points." -- picks-2026.json: 11 games
- "Friday night, Indiana at BYU." -- picks-2026.json: R1-8v9 Indiana at BYU, 2026-12-18
- "Indiana won, 27-24." -- result R1-8v9: Indiana 27-24 over BYU
- "Claude had Indiana. GPT, Grok and Gemini had BYU." -- official picks R1-8v9: Claude Indiana 27-24; GPT BYU 27-24; Grok BYU 27-24; Gemini BYU 27-23
- "Claude had the exact score." -- Claude's official pick for R1-8v9 is Indiana 27-24, the real score 27-24
- "Saturday, Iowa at Tennessee." -- picks-2026.json: R1-6v11 Iowa at Tennessee, 2026-12-19
- "Tennessee won, 24-10." -- result R1-6v11: Tennessee 24-10 over Iowa
- "All 4 AIs had Tennessee. 4 points." -- official picks R1-6v11: Claude Tennessee 31-20; GPT Tennessee 24-17; Grok Tennessee 31-27; Gemini Tennessee 24-16
- "Closest score: Gemini, with 24-16." -- among the AIs that picked Tennessee, off by 6 points team by team, the fewest (scorecard.py 'closest'): Gemini
- "Then, Boise State at Texas." -- picks-2026.json: R1-5v12 Boise State at Texas, 2026-12-19
- "Boise State won, 28-27." -- result R1-5v12: Boise State 28-27 over Texas
- "All 4 AIs had Texas. Nobody gets the point." -- official picks R1-5v12: Claude Texas 31-21; GPT Texas 34-17; Grok Texas 35-28; Gemini Texas 34-17
- "And last, Texas Tech at Miami." -- picks-2026.json: R1-7v10 Texas Tech at Miami, 2026-12-19
- "Miami won, 35-30." -- result R1-7v10: Miami 35-30 over Texas Tech
- "All 4 AIs had Miami. 4 points." -- official picks R1-7v10: Claude Miami 34-27; GPT Miami 38-31; Grok Miami 34-31; Gemini Miami 38-27
- "Closest score: Grok, with 34-31." -- among the AIs that picked Miami, off by 2 points team by team, the fewest (scorecard.py 'closest'): Grok
- "After round 1:" -- scorecard.py standings
- "Claude leads with 3 of 4." -- standings: Claude 3 of 4; GPT 2 of 4; Grok 2 of 4; Gemini 2 of 4
- "GPT, Grok and Gemini have 2." -- standings: Claude 3 of 4; GPT 2 of 4; Grok 2 of 4; Gemini 2 of 4
- "Every champion pick is still alive." -- official champions: Claude Georgia, GPT Georgia, Grok Utah, Gemini Georgia; none lost in round one
- "Georgia for Claude, GPT and Gemini. Utah for Grok." -- same
- "But GPT already lost a later pick. It had Texas winning the Rose Bowl." -- GPT's official picks: QF-ROSE Texas over Wake Forest; those teams lost in round one
- "Next, the quarterfinals." -- picks-2026.json
- "Dec. 30, the Fiesta Bowl: Utah against Miami." -- picks-2026.json QF-FIESTA 2026-12-30: Utah v winner of R1-7v10 (Miami)
- "All 4 AIs have Utah." -- official picks QF-FIESTA: Utah in all four (Utah wins it in all 12 tries)
- "So who are you taking?" -- question to viewers
