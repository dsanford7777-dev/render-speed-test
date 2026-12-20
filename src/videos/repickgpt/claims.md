# RepickGpt: every sentence and its source

Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json and experiments/runs/cfp-repicks-1/<model>/try-N.json (all valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "Before the playoff, 4 AIs picked the Rose Bowl." -- cfp-picks-1 official QF-ROSE picks
- "3 took Wake Forest. GPT took Texas." -- QF-ROSE: Claude, Grok, Gemini Wake Forest; GPT Texas 30-27
- "Its reason: Texas won at Tennessee and faced a tougher schedule." -- gpt cfp-picks-1 try-1 QF-ROSE why: "Texas won at Tennessee and faced a tougher slate; Wake Forest's prolific offense makes this close."
- "Then Texas played Boise State in round 1." -- picks-2026.json R1-5v12
- "Texas won, 44-18." -- result R1-5v12 {'winner': 'Texas', 'loser': 'Boise State', 'score': '44-18'}
- "We showed GPT that result and its own picks, and let it pick again." -- prompt-repicks.md
- "It dropped Texas." -- GPT try 1 QF-ROSE: Wake Forest over Texas
- "Wake Forest, 34-31." -- GPT try 1 QF-ROSE score 34-31
- "We asked 3 times. Wake Forest, all 3." -- GPT tries 1-3 QF-ROSE: Wake Forest
- "Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round." -- gpt try-1 biggest_change: "I changed QF-ROSE to Wake Forest because its elite scoring margin and ACC championship win outweigh Texas's strong first-round performance."
- "How sure? 52 out of 100. Its least sure pick." -- GPT try 1 QF-ROSE confidence 52, its lowest
- "And its toughest call." -- GPT try 1 toughest_call.game = QF-ROSE
- "Wake Forest plays Texas on New Year's Day." -- picks-2026.json QF-ROSE 2027-01-01: Wake Forest v Texas (R1-5v12 winner)
- "Now all 4 AIs have Wake Forest." -- second-chance QF-ROSE: Wake Forest in all four (try 1)
- "Was GPT right to switch?" -- question to viewers
