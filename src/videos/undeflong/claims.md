# UndefLong: where every claim comes from

Runs: `experiments/runs/undefeated-1a` (the 12 answers, round 1) and `undefeated-1b` (rounds 2 and 3). Teams' numbers:
`experiments/cfp/undefeated-8/data-pack.md`. Checker: `python3 experiments/cfp/check_video_undeflong.py --rates` (every counted
claim, the seven games' drives, the quotes, and the 2,000 brackets without models).

| Lines | Claim | Source |
|---|---|---|
| 0 | 8 champions, 112 wins, 0 losses (board: each team's record) | data pack records, checked against the Howell archive; the seven since 2004 also against ESPN and Wikipedia |
| 1, 15 | all 12 answers named 2010 Auburn as the weakest | calls.json, `weakest` |
| 3, 4 | the four games | the fan post's pairs; experiments/cfp/undefeated-8/undefeated.json |
| 6 | the rules | experiments/cfp/README-undefeated.md |
| 7, 8 | the simulation, ratings adjusted for the schedule, neutral field, today's rules | README-undefeated.md; experiments/football/undefeated.py |
| 9, 16 | offense and defense numbers of all eight | data pack |
| 11 | who coaches whom | each game file's `models` |
| 14 | best team: LSU 6, Florida State 3, Texas, Miami, Clemson 1 each | calls.json, `best` |
| 17 | Auburn: 7 of 14 wins by 8 or less; Clemson 27-24, Kentucky 37-34, Alabama 28-27 | data pack, games |
| 18 | GPT's words (try 3); the quarterback was Cam Newton, No. 2 | calls.json; Auburn's 2010 roster |
| 19 | GPT's path (try 1) | calls.json |
| 20-37 | the four games of round 1, the picks on them, first tries, margins | round-1-game-*.json, calls.json |
| 24 | Gemini's words (try 2); Joe Burrow, No. 9 | calls.json; LSU's 2019 roster |
| 32 | Claude's first pick (try 1): Clemson's defense "is the best in this group" | calls.json |
| 35 | Clemson 44, Alabama 16, the title game of the 2018 season | data pack, games |
| 39-51 | round 2 | undefeated-1b/round-2-game-1.json, -2.json |
| 53-65 | the last game | undefeated-1b/round-3-last-game.json |
| 63 | "only around 54%" | round-3-last-game-calls.json |
| 67 | 40 + 45 + 38 = 123; without the two punt returns 109 | the three game files |
| 69-77 | 2,000 brackets and 2,000 Auburn v Miami games without models | check_video_undeflong.py --rates |

Pictures: every coach but Saban (2020 Alabama) and Cignetti (2025 Indiana) is a plain coach in team colours, not a likeness.
Players are plain helmeted players; numbers 2 (Newton) and 9 (Burrow) only where the line names them.
