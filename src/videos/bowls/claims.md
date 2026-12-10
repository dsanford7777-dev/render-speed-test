# "4 AIs pick every bowl game": where every claim comes from

Run `bowl-picks-1`: `experiments/runs/bowl-picks-1/<model>/try-N.json`, 4 models x 3 tries, one prompt (`prompt.txt`,
sha 7e348d41c7a32bee). What the AIs were given: `experiments/cfp/bowls-2026/data-pack.md` (the 36 bowls and both teams'
every game; no rankings, polls or betting lines) under `experiments/cfp/prompt-bowls.md`. Each AI's entry (rule written in
`README-bowls.md` before the run: the first valid try) and the better-record entry: `experiments/cfp/bowls-2026/picks.json`.
`python3 experiments/cfp/check_video_bowls.py` re-checks every number below (48 checks). No pick is a result.

- 0 "every bowl game. All 36": bowls.json (36 bowls outside the playoff, Dec 15 to Jan 2). "agree on exactly half": 18
  bowls with one winner in all four entries. "one AI's surest pick is the game 2 others called the upset": Grok's
  confidence 36 = B09 Toledo; GPT's and Gemini's upset_special = B09 Georgia Southern.
- 1 set-up: data pack header; prompt (winner, score, listed most confident first); 3 tries; entry rule (README-bowls.md).
- 2 "Claude's first answer had 37 games ... a copy, with a note: duplicate guard, ignore": claude try-1 parsed.picks, 37
  entries, one with bowl "B31X" = B31 (USC over Ole Miss 30-27), why "Duplicate guard; ignore." "Grok's first answer
  skipped a bowl": grok try-1, 35 picks, B15 missing. "Its second picked both teams to win the Armed Forces Bowl": grok
  try-2, B12 twice, winners UTSA and Air Force.
- 3 Claude, GPT, Gemini confidence 36 = B05 Alabama over Cincinnati. Alabama points 428-219 (+209). Cincinnati away 0-5.
- 4 Grok confidence 36 = B09 Toledo over Georgia Southern (Cure Bowl). Toledo 11-2.
- [Four Pines Digital sponsor spot before segment 5]
- 5 GPT and Gemini upset_special B09 Georgia Southern; their reasons: GPT "its schedule was stronger", Gemini "played a
  much tougher 80-53 schedule". Georgia Southern 9-4; opponents' combined record 80-53 v Toledo's 63-70 (board).
- 6 Both won their title game (Sun Belt Championship, MAC Championship); both won their last 7. Claude: Toledo. Toledo
  2 (Claude, Grok), Georgia Southern 2 (GPT, Gemini).
- 7 Grok's 36 scores: 28-24 x17, 24-21 x17, 27-24 x2.
- 8 Grok's order after its top 8 = kickoff order (9th B02 Frisco Dec 15, 10th B03 San Juan Dec 16, 11th B04 Boca Raton
  Dec 18 ... 36th B36 Liberty Bowl Jan 2). B36 LSU over Iowa State: Grok confidence 1, GPT 35, Gemini 35.
- 9 The better-record entry (better record; 9 ties go to season points margin). Grok's winner = its winner in 33 of 36.
- 10 18 split bowls. One AI against the other three: Claude 5, Grok 4, GPT 2, Gemini 1 (6 bowls split 2-2).
- 11 Grok B14 Liberty over New Mexico, why "11-2 record over 11-2 New Mexico."; both 11-2; the only AI on Liberty.
- 12 B01 Salute to Veterans Bowl, Tue Dec 15, Kennesaw State v Tulsa: all four took Tulsa. Leaderboard: the follow-up
  episode (Dec 27 slot).
