# QfCard: every sentence and its source

TEST RESULTS from a.json, not real.

Sources: official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); results = "results" in experiments/cfp/picks-2026.json (each result's sources are in the commit that added it); seeds, dates, bowls = picks-2026.json; points = README-picks.md (written before the run). GPT's second answer = experiments/runs/cfp-repicks-1.

- "4 AI models picked every College Football Playoff game before kickoff." -- run cfp-picks-1, made Dec 10; the first game was Dec 18
- "Only one of them had Texas beating Wake Forest." -- official picks QF-ROSE: Claude Wake Forest 31-24 over Texas, sure 60; GPT Texas 30-27 over Wake Forest, sure 54; Grok Wake Forest 34-30 over Texas, sure 55; Gemini Wake Forest 31-27 over Texas, sure 54
- "Texas won, and now GPT is alone in first." -- result QF-ROSE: Texas 28-24; standings
- "The rules are simple. Get the winner right, get 1 point." -- README-picks.md: one point per game
- "There are 11 games, and only the first picks count." -- README-picks.md: 11 games; try 1 is official
- "After round 1, GPT, Grok and Gemini had 3. Claude had 2." -- first-round results against the official picks (scorecard.py)
- "Start with the Rose Bowl, Wake Forest against Texas." -- picks-2026.json QF-ROSE
- "Texas won, 28-24." -- result QF-ROSE: Texas 28-24 over Wake Forest
- "It's the only quarterfinal they disagreed on." -- official picks QF-ROSE: Claude Wake Forest 31-24 over Texas, sure 60; GPT Texas 30-27 over Wake Forest, sure 54; Grok Wake Forest 34-30 over Texas, sure 55; Gemini Wake Forest 31-27 over Texas, sure 54; the other three quarterfinals: same winner in all four
- "GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule." -- gpt try-1 QF-ROSE why: 'Texas won at Tennessee and faced a tougher slate'; the win: Texas 20-17, Sep 26 (games.csv)
- "Grok took Wake Forest for 3 words: "Wake better record."" -- grok try-1 QF-ROSE why: 'Wake better record'
- "But here's the twist. We asked again after round 1, and GPT switched to Wake Forest." -- GPT, QF-ROSE: Texas in 3 of 3 tries of cfp-picks-1, Wake Forest in 3 of 3 tries of cfp-repicks-1 (asked again Dec 19, after round one)
- "First picks count, so it keeps the point." -- README-picks.md: only the official picks of cfp-picks-1 are scored
- "The Fiesta Bowl, Utah against Miami." -- picks-2026.json QF-FIESTA
- "Utah won, 27-24." -- result QF-FIESTA: Utah 27-24 over Miami
- "All 4 had Utah, so everybody gets the point." -- official picks QF-FIESTA: Claude Utah 31-24 over Miami, sure 65; GPT Utah 34-31 over Miami, sure 53; Grok Utah 42-31 over Miami, sure 85; Gemini Utah 31-28 over Miami, sure 55
- "Grok was the surest, at 85 out of 100." -- confidence QF-FIESTA: Claude 65, GPT 53, Grok 85, Gemini 55
- "Closest guess: Claude, 31-24." -- fewest points off, team by team (4): Claude
- "The Peach Bowl, Georgia against BYU." -- picks-2026.json QF-PEACH
- "Georgia won, 38-14." -- result QF-PEACH: Georgia 38-14 over BYU
- "All 4 had Georgia, so everybody gets the point." -- official picks QF-PEACH: Claude Georgia 35-17 over Indiana, sure 75; GPT Georgia 34-20 over BYU, sure 75; Grok Georgia 41-24 over BYU, sure 80; Gemini Georgia 38-17 over BYU, sure 85
- "No AI saw it being that easy. The biggest margin was 21." -- real margin 24; predicted margins GPT 14, Grok 17, Gemini 21
- "The Cotton Bowl, Notre Dame against Iowa." -- picks-2026.json QF-COTTON
- "Notre Dame won, 30-17." -- result QF-COTTON: Notre Dame 30-17 over Iowa
- "All 4 had Notre Dame, so everybody gets the point." -- official picks QF-COTTON: Claude Notre Dame 30-20 over Tennessee, sure 68; GPT Notre Dame 27-20 over Tennessee, sure 60; Grok Notre Dame 31-28 over Tennessee, sure 60; Gemini Notre Dame 27-20 over Tennessee, sure 62
- "They all expected Tennessee here, not Iowa. But only the winner counts." -- official picks QF-COTTON: Notre Dame over Tennessee in all four; README-picks.md: a later-round pick counts whoever the opponent was
- "So, 8 games in, GPT leads with 7." -- standings: GPT 7 of 8; Grok 6 of 8; Gemini 6 of 8; Claude 5 of 8
- "Grok and Gemini have 6. Claude has 5." -- standings: GPT 7 of 8; Grok 6 of 8; Gemini 6 of 8; Claude 5 of 8
- "And every champion pick is still alive: Georgia for 3 of them, Utah for Grok." -- official champions: Claude Georgia, GPT Georgia, Grok Utah, Gemini Georgia
- "3 games left. The Orange Bowl is Georgia against Texas." -- picks-2026.json SF-ORANGE, 2027-01-14
- "The Sugar Bowl is Utah against Notre Dame." -- picks-2026.json SF-SUGAR, 2027-01-15
- "That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame." -- official picks SF-SUGAR: Utah for Claude and Grok, Notre Dame for GPT and Gemini
- "And Claude and Gemini can't finish first anymore." -- all 8 outcomes of the last 3 games tried (qfcard_video.py outlook): can finish first or tied for first: GPT, Grok
- "So it's Georgia, Texas, Utah or Notre Dame. Who are you taking?" -- the four quarterfinal winners
- "Next, we give Alabama Boise State's spot." -- episode planned for Jan 3 (run cfp-swapin-alabama-1); drop this line if that episode moves
