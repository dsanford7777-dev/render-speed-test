# BYU beat Notre Dame: where each line comes from

Before = run `cfp-norank-1`, now = run `cfp-easywins-1` (12 valid answers each). Counts: `experiments/cfp/easywins_report.py`.

0. BYU 28, Notre Dame 24, Oct 17 (`season-2026/games.csv`). Now: Notre Dame in 12 of 12 brackets, BYU in 0 of 12.
1. The rule: `prompt-easywins.md` (FCS wins are deleted too; the episode says so).
2. BYU 10-2 -> 2-2: 8 of 10 wins deleted; kept Arizona and Notre Dame.
3. Notre Dame 11-1 -> 4-1: 7 of 11 wins deleted; kept Wisconsin, Stanford, Miami, SMU. Its only loss: at BYU.
4. Before: BYU in 9 of 12. Grok try 3 on BYU: "10-2 with the field's best signature win, beating Notre Dame."
5. Now: BYU in no `bracket` and no `first_four_out` of the 12 answers. GPT try 3 on Notre Dame: "the BYU loss is the lone blemish."
6. The question.
