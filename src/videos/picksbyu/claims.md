# "3 AIs, 1 score" (Short): where every claim comes from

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
| 4 AIs picked the first game: Indiana at BYU | picks-2026.json R1-8v9 |
| 3 wrote the exact same score, 27-24, not the same winner | official R1-8v9: GPT BYU 27-24, Grok BYU 27-24, Claude Indiana 27-24 |
| Gemini: BYU, by 4 | gemini try-1 R1-8v9: BYU 27-23 |
| 3 tries each, 12 answers, 27-24 in 8 | R1-8v9 score: claude t1,t3; gemini t2,t3; gpt t1,t2,t3; grok t1 |
| Official picks: none above 60 on this game | official R1-8v9 confidence: Claude 55, GPT 56, Gemini 56, Grok 60 (Grok's try 3 said 68: not an official pick) |
| Claude and Grok called it their toughest pick | claude, grok try-1 toughest_call.game = R1-8v9 |
| BYU didn't lose a home game; 28-24 over Notre Dame, Notre Dame's only loss | data-pack.md: BYU 7 home games, 7 wins; Oct 17 W 28-24; Notre Dame 11-1, Oct 17 L 24-28 at BYU |
| Indiana: Big Ten champion; outscored opponents by 228; BYU by 156 | data-pack.md section 3 ("automatic, Big Ten champion"); Indiana 415-187, BYU 380-224 |
| Claude picked Indiana all 3 times | claude try-1..3 R1-8v9 winner Indiana |
| Kickoff Friday Dec 18, in Provo | picks-2026.json R1-8v9 date and site |
