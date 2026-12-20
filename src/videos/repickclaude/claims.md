# RepickClaude: every sentence and its source

Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json and experiments/runs/cfp-repicks-1/<model>/try-N.json (all valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "Claude picked every game of the playoff." -- cfp-picks-1 claude-haiku-5-5 try 1
- "In round 1, it missed 2 of 4." -- Claude official R1: Indiana (BYU won), Tennessee (Iowa won); Texas, Miami right
- "It had Indiana. BYU won, 31-21." -- Claude R1-8v9 Indiana 27-24; result {'winner': 'BYU', 'loser': 'Indiana', 'score': '31-21'}
- "It had Tennessee. Iowa won by 1." -- Claude R1-6v11 Tennessee 31-20; result {'winner': 'Iowa', 'loser': 'Tennessee', 'score': '25-24'}
- "No other AI picked Indiana." -- official R1-8v9: GPT, Grok, Gemini BYU
- "Then we gave it a second chance at the 7 games left." -- cfp-repicks-1: the four results + its own first picks
- "It kept every pick. Not one winner changed." -- repicks.py compare: Claude kept 7 of 7
- "We asked 3 times. Same picks, every time." -- Claude tries 1-3: same 7 winners as its first picks
- "Its reason: the four results did not alter the strength evidence behind its picks." -- claude try-1 biggest_change: 'I changed nothing, because the four results did not alter the strength evidence behind my original picks.'
- "The games were close, it said. They told it little." -- claude try-1 first_round_lesson: 'The four results were mostly close, with Iowa and Miami winning narrowly, so they told me little beyond reinforcing close-game uncertainty.'
- "Its title game score moved by 1 point: 28-24 became 27-24." -- Claude FINAL: first 28-24, try 1 27-24
- "Its champion: still Georgia, over Utah." -- Claude FINAL try 1: Georgia over Utah 27-24
- "On the scorecard, it trails the other 3 by a point." -- scorecard.py standings after round 1 (first picks, the scored ones): Claude 2, GPT 3, Grok 3, Gemini 3
- "Stubborn, or smart?" -- question to viewers
