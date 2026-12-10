# "The only AI that picked against Georgia" (Short): where every claim comes from

Run: `cfp-picks-1` (`experiments/runs/cfp-picks-1/<model>/try-N.json`, field `parsed`; 4 models x 3 tries, all 12
answers valid; `summary.json`). Models: `claude-haiku-5-5`, `gpt-6-1-terra`, `grok-4-7`, `gemini-4-hydrogen`.
The file every AI was given: `experiments/cfp/season-2026/data-pack.md` (the first playoff bracket video's file, rankings
included). The real bracket, sites and dates: `experiments/cfp/picks-2026.json`.
Rule written before the run (`experiments/cfp/README-picks.md`): each AI's first try is its official pick, the only one
scored; tries 2 and 3 are used only for "x of 3" and "x of 12" lines. Every score in the video is an AI's pick, not a result.
`python3 experiments/cfp/check_video_picks.py` re-checks every line below (42 checks, all three videos).
`python3 experiments/cfp/picks_report.py experiments/runs/cfp-picks-1` prints every answer.
Internal note, not for the video or its description: the GPT, Grok and Gemini answers came through a third-party provider.

| Line | Source |
|---|---|
| 4 AIs picked every game; 3 crowned Georgia; 1 didn't | official FINAL winners: Claude, GPT, Gemini Georgia; Grok Utah |
| Grok has unbeaten Utah, 13-0, beating Georgia 28-24 | data-pack.md "Utah: 13-0"; grok try-1 FINAL Utah 28-24 over Georgia |
| Path: Miami (Fiesta), Notre Dame (Sugar), Georgia (Las Vegas) | grok try-1 QF-FIESTA, SF-SUGAR, FINAL losers; picks-2026.json sites |
| Reason, 3 words: "Utah best record"; confidence 55 of 100 | grok try-1 FINAL why and confidence |
| Biggest upset: "None"; Utah is the 2 seed, Georgia the 1 | grok try-1 biggest_upset; picks-2026.json seeds |
| Asked twice more, same file: Georgia both times | grok try-2, try-3 champion Georgia |
| 12 tries from 4 AIs: Utah won the title once | champion in all 12 tries: Georgia 11, Utah 1 |
| Utah's run starts Dec 30, Fiesta Bowl | picks-2026.json QF-FIESTA date |
