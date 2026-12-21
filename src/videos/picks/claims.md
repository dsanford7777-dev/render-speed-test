# "4 AIs picked every game of the College Football Playoff" (episode): where every claim comes from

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
| 4 AIs picked every game, before one is played | run asked Dec 10 2026 (`asked` in each try); first game Dec 18 (picks-2026.json) |
| 3 picked the exact same score for the first game | official R1-8v9: Claude 27-24, GPT 27-24, Grok 27-24, Gemini 27-23 |
| Only 1 picked against Georgia | official FINAL winners: Georgia x3, Grok Utah |
| same file as our first playoff video; 901 games; the committee's rankings; the real 12-team bracket | data-pack.md line 3 and section 3; picks-2026.json |
| pick winner, score of 11 games, how sure (50-100); 3 tries; first try official; scored each round | prompt-picks.md; README-picks.md |
| Round 1: all 4 take Tennessee, Texas, Miami; the home team every time | official R1-6v11, R1-5v12, R1-7v10; the higher seed hosts (picks-2026.json "site") |
| GPT, Grok, Gemini take BYU; Claude Indiana in all 3 of its tries | official R1-8v9; claude try-1..3 R1-8v9 winner Indiana |
| BYU didn't lose a home game; one win over Notre Dame | data-pack.md, BYU: 7 home games, 7 wins; Oct 17 W 28-24 home Notre Dame |
| Claude's case: outscored opponents by 228; BYU by 156 | claude try-1 R1-8v9 why ("+228 vs +156"); data-pack: Indiana 415-187, BYU 380-224 |
| Claude, GPT, Grok wrote 27-24; 27-24 in 8 of 12 tries | R1-8v9 score: claude t1,t3; gemini t2,t3; gpt t1,t2,t3; grok t1 |
| QF: Utah, Notre Dame, Georgia win in every try | QF-FIESTA, QF-COTTON, QF-PEACH winners in all 12 tries |
| Rose: 3 keep Wake Forest, GPT Texas 30-27 | official QF-ROSE |
| Georgia wins the Orange Bowl 12 of 12 | SF-ORANGE winner in all 12 tries |
| Sugar splits 2-2: Claude, Grok Utah; GPT, Gemini Notre Dame | official SF-SUGAR |
| Gemini: "nearly a coin flip"; "I picked no upsets"; ND is the 3 seed, Utah the 2 | gemini try-1 toughest_call (SF-SUGAR) and biggest_upset; picks-2026.json seeds |
| Title game in Las Vegas; Claude, GPT, Gemini crown Georgia; Grok Utah 28-24 over Georgia | official FINAL; picks-2026.json FINAL site |
| Grok's reason: "Utah best record" | grok try-1 FINAL why, word for word |
| Utah won it only once in 12 tries; Georgia 11 | champion in all 12 tries |
| No official pick above 85; title game 55 to 65 | official confidences: max 85 (Gemini QF-PEACH, Grok QF-FIESTA); FINAL 55, 61, 65, 55 |
| First game Indiana at BYU, Friday Dec 18 | picks-2026.json R1-8v9 |
| Sponsor spot (Four Pines Digital) | PRODUCTION.md "Sponsor spots"; never said to belong to the channel's creator |
