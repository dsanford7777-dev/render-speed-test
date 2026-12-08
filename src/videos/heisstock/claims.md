# "Three AIs picked a player who isn't a finalist" (Short): where every claim comes from

Run `heisman-1`, question 1 only (`experiments/runs/heisman-1/<model>/open-try-N.json`, 4 models x 3 tries = 12
answers; 10 valid per `recheck.json`, Grok's tries 2 and 3 thrown out for naming a top-four player again under "next
two out"). Each AI got `experiments/cfp/prompt-heisman-open.md` with `experiments/cfp/heisman-2026/data-pack.md`.
Season numbers: `heisman-2026/players.csv`. `python3 experiments/cfp/check_shorts_heisman.py` re-checks every name,
count and number below. The boards show each AI's first answer; the other tries only feed the "of 10" counts.

- "We asked 4 AIs to pick their own Heisman finalists": the prompt's `top_four`.
- "3 of them picked the same player, and he's not a finalist": Gunner Stockton is in the first answers of Claude,
  Gemini and Grok; the real finalists are Smith, Dampier, Mensah and Lopez (`heisman-2026/finalists.json`).
- "The test was blind. Each AI got the season stats of 262 players, and each team's record. No polls. No odds. No list
  of the real finalists": `data-pack.md` (262 rows; the Team cell gives conference and record); the prompt and
  README-heisman.md ("What the AIs are given").
- "Georgia quarterback Gunner Stockton": `players.csv`.
- "The best passer rating in the whole file": 183.3, the highest of the 46 players with a passer rating in
  `players.csv` (all quarterbacks; next is Mensah's 180.3). Said as "in the file", not "in the country".
- "27 touchdown passes. 4 interceptions. And Georgia went 12 and 1": `players.csv`.
- "Claude had him third. Gemini and Grok, fourth. Only GPT left him off": each first answer's `top_four`.
- "We asked each AI three times. Out of 10 ballots that counted, Stockton made 7": the 10 valid answers (Claude 3 of
  3, Gemini 3 of 3, Grok's one valid answer; GPT none).
- "The betting favorite, Jeremiah Smith, made 3": all three are GPT's. "Betting favorite" is a real-world fact, not
  from the run: ESPN story 50717795 (Dec 7 2026: Smith -1800 at DraftKings). Check again before upload.
- "So did the real voters miss one? Or did the AIs?": a question, no claim.
