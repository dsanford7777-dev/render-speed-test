# "The Heisman favorite finished last" (Short): where every claim comes from

Run `heisman-1`, question 2 only (`experiments/runs/heisman-1/<model>/finalists-try-N.json`, 4 models x 3 tries = 12
answers, all valid per `recheck.json`). Each AI got `experiments/cfp/prompt-heisman-finalists.md` with
`experiments/cfp/heisman-2026/finalists-pack.md` (the four finalists' season lines and all 50 of their games). Season
numbers: `heisman-2026/players.csv` and `gamelogs.csv`. `python3 experiments/cfp/check_shorts_heisman.py` re-checks
every name, count and number below. The boards show each AI's first answer; the other two tries only feed the
"of 12" counts. Nothing here is a real result: the last segment says the real winner is announced Saturday.

- "Jeremiah Smith is the betting favorite to win the Heisman": a real-world fact, not from the run. ESPN story
  50717795 (Dec 7 2026: Smith -1800 at DraftKings); Sports Illustrated betting, "2026 Heisman Trophy odds: Jeremiah
  Smith set as unquestioned favorite" (seen Dec 8 2026). The AIs were never given odds. Check again before upload.
- "We showed 4 AIs the 4 finalists. Every stat. Every game": `finalists-pack.md`.
- "3 of them ranked him last": first answers of Claude, Grok and Gemini have Smith fourth (`ranking`).
- "94 catches. 1,572 yards. 20 touchdowns": `players.csv`, Jeremiah Smith.
- "Ohio State went 8 and 4": `players.csv` team record.
- "Claude, Grok and Gemini all gave that as their reason": Smith's `why` in each first answer. Claude: "but 8-4 team
  lost four games"; Grok: "20 TDs but 8-4 record with losses"; Gemini: "though Ohio State's 8-4 record limits his
  case". The board quotes only those words.
- "GPT ... ranked him third, and pointed to one game: 217 yards and 4 touchdowns against Illinois": GPT's first
  answer, Smith's `why`: "including 217 yards and 4 touchdowns against Illinois". The game: `gamelogs.csv`, 2026-09-26,
  12 catches, 217 yards, 4 touchdowns, Ohio State 42, Illinois 19.
- "We asked every AI three times. 12 answers. Smith won 0. He was last in 11": `winner` and `ranking` over the 12
  files; the twelfth (GPT try 1) has him third.
- "Their pick instead: Utah quarterback Devon Dampier, in 10 of the 12": `winner` (the other two: Mensah, in Claude's
  try 1 and Grok's try 2).
- "He passed or ran for 45 touchdowns, on a team that never lost": `players.csv`, 33 touchdown passes + 12 rushing
  touchdowns; Utah 13-0.
- "The real winner is announced Saturday": Saturday Dec 12 2026 (`heisman-2026/finalists.json`).
