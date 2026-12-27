# QfFlip: every sentence and its source

TEST RESULTS from a.json, not real.

Sources: official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); results = "results" in experiments/cfp/picks-2026.json (each result's sources are in the commit that added it); seeds, dates, bowls = picks-2026.json; points = README-picks.md (written before the run). GPT's second answer = experiments/runs/cfp-repicks-1.

- "GPT had Texas winning the Rose Bowl. Then it talked itself out of it." -- GPT, QF-ROSE: Texas in 3 of 3 tries of cfp-picks-1, Wake Forest in 3 of 3 tries of cfp-repicks-1 (asked again Dec 19, after round one)
- "Texas won, 28-24." -- result QF-ROSE: Texas 28-24
- "Before the playoff, we asked 3 times. GPT said Texas every time." -- GPT, QF-ROSE: Texas in 3 of 3 tries of cfp-picks-1, Wake Forest in 3 of 3 tries of cfp-repicks-1 (asked again Dec 19, after round one)
- "The other 3 AI models all had Wake Forest." -- official picks QF-ROSE: Claude Wake Forest 31-24 over Texas, sure 60; GPT Texas 30-27 over Wake Forest, sure 54; Grok Wake Forest 34-30 over Texas, sure 55; Gemini Wake Forest 31-27 over Texas, sure 54
- "Then Texas beat Boise State by 26." -- result R1-5v12: Texas 44-18
- "We showed GPT that score and asked again. 3 out of 3 times, it switched to Wake Forest." -- GPT, QF-ROSE: Texas in 3 of 3 tries of cfp-picks-1, Wake Forest in 3 of 3 tries of cfp-repicks-1 (asked again Dec 19, after round one); the prompt of cfp-repicks-1 showed the four first-round results
- "Its reasons: the offense, the ACC title, and the record." -- gpt cfp-repicks-1 try-1 QF-ROSE why: 'Wake Forest's prolific offense, ACC title and 12-1 record give it a narrow edge over Texas.'
- "Luckily for GPT, we only score the first picks. So it gets the point." -- README-picks.md: only cfp-picks-1 is scored
- "Do you stick with your first pick, or change it?" -- question to viewers
