# Repick: every sentence and its source

Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.

Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json and experiments/runs/cfp-repicks-1/<model>/try-N.json (all valid); the results = "results" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).

- "4 AIs picked every game of the College Football Playoff." -- run cfp-picks-1 (Dec 10, before the first game): 11 games each
- "Then round 1 was played." -- the four first-round results in picks-2026.json (PR 287)
- "So we gave each one a second chance." -- run cfp-repicks-1 (README-repicks.md): each AI re-picked the 7 games left
- "Not one of them changed its champion." -- cfp-repicks-1: champion of every valid try = the champion of its official first picks (12 of 12 tries)
- "And only one switched a single pick." -- repicks.py compare: only GPT 'chose' a change (QF-ROSE, SF-SUGAR)
- "Each AI got the 4 real results, and its own picks from before." -- prompt-repicks.md: the four results and the model's own official picks, word for word
- "Then it picked the 7 games left, again." -- prompt-repicks.md: QF-FIESTA to FINAL
- "Keep any pick, or change any of them." -- prompt-repicks.md: 'You may keep every pick or change any of them'
- "Its first picks still count for the scoring." -- README-repicks.md: cfp-picks-1 stays the only scored run
- "Round 1: BYU beat Indiana, 31-21." -- result R1-8v9 {'winner': 'BYU', 'loser': 'Indiana', 'score': '31-21'}
- "Iowa won at Tennessee, by 1." -- result R1-6v11 {'winner': 'Iowa', 'loser': 'Tennessee', 'score': '25-24'} (at Tennessee's home stadium)
- "Texas beat Boise State, 44-18." -- result R1-5v12 {'winner': 'Texas', 'loser': 'Boise State', 'score': '44-18'}
- "And Miami beat Texas Tech, 35-33, in double overtime." -- result R1-7v10 {'winner': 'Miami', 'loser': 'Texas Tech', 'score': '35-33', 'ot': 'double overtime'}
- "Their first picks? Every AI had Tennessee." -- official picks R1-6v11: Tennessee in all four
- "Claude also had Indiana." -- Claude's official pick R1-8v9: Indiana
- "So GPT, Grok and Gemini went 3 for 4. Claude, 2." -- official picks vs results: Claude 2 of 4, GPT 3 of 4, Grok 3 of 4, Gemini 3 of 4
- "So, did anyone change its mind? Claude first." -- cfp-repicks-1 claude-haiku-5-5
- "It kept every pick. The same 7 winners, all 3 times we asked." -- repicks.py compare: Claude kept 7 of 7 in try 1; tries 2 and 3 also change no winner
- "Its title game moved by 1 point: Georgia over Utah, 27-24." -- Claude FINAL: first Georgia over Utah 28-24, now Georgia over Utah 27-24
- "Its reason: the four results did not alter the strength evidence." -- claude try-1 biggest_change: 'I changed nothing, because the four results did not alter the strength evidence behind my original picks.'
- "Grok and Gemini: the same 7 winners too, in every try." -- repicks.py compare: Grok and Gemini kept 7 of 7, tries 1-3 change no winner
- "Grok still has Utah beating Georgia." -- Grok FINAL try 1: Utah over Georgia 27-24 (first: 28-24)
- "Utah's 13-0 season, it says, still outranks everyone." -- grok try-1 champion_why: "Utah's 13-0 season and No. 2 ranking still outrank every remaining team."
- "Gemini still has Georgia over Notre Dame." -- Gemini FINAL try 1: Georgia over Notre Dame 31-23 (first: 31-21)
- "Only GPT switched any picks." -- repicks.py compare: GPT chose QF-ROSE and SF-SUGAR; no other model chose any
- "Before, it had Texas winning the Rose Bowl." -- GPT first picks QF-ROSE: Texas over Wake Forest 30-27
- "Then Texas won by 26." -- R1-5v12 Texas 44-18
- "And GPT dropped Texas, for Wake Forest, 34-31." -- GPT try 1 QF-ROSE: Wake Forest over Texas 34-31 (Wake Forest in all 3 tries)
- "Its least sure pick: 52 out of 100." -- GPT try 1 confidences: lowest = 52 (QF-ROSE)
- "It also flipped the Sugar Bowl, from Notre Dame to Utah." -- GPT SF-SUGAR: first Notre Dame over Utah 31-27; try 1 Utah over Notre Dame 30-27
- "Champion? Still Georgia." -- GPT FINAL try 1: Georgia over Utah 31-24
- "12 tries in all. Champions changed: 0." -- cfp-repicks-1: 12 valid tries, every champion = its first champion
- "Georgia for Claude, GPT and Gemini. Utah for Grok." -- champions: Claude Georgia, GPT Georgia, Grok Utah, Gemini Georgia
- "Next, the Fiesta Bowl, Dec. 30: Utah against Miami." -- picks-2026.json QF-FIESTA 2026-12-30: Utah v Miami (R1-7v10 winner)
- "All 4 AIs still have Utah." -- QF-FIESTA: Utah in every first pick and every second-chance try
- "Would you have changed your picks?" -- question to viewers
