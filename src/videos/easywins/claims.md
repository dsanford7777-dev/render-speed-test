# We erased every easy win: where each line comes from

Before = run `cfp-norank-1` (full 2026 record, no rankings). Now = run `cfp-easywins-1` (the same models, the same question,
every easy win deleted). 12 valid answers in each run (4 models, 3 tries). Counts: `python3 experiments/cfp/easywins_report.py`.
Brackets on the boards are each model's try 1. Scores and full records: `experiments/cfp/season-2026/games.csv` (through Dec 5).
Erased records: `experiments/cfp/season-2026-easywins/data-pack.md` section 3 (checked by `check_pack_easywins.py`).

0. "Winning doesn't count if you play terrible teams": the most-liked objection under the no-rankings video (116 likes on Dec 22). Last time all 12 answers had Utah as seed 1; now none.
1. The rule: `prompt-easywins.md`. A win over a team without a winning record, or over an FCS team, is deleted. Losses stay.
2. Utah 13-0 -> 4-0 (kept: Houston 9-3, BYU 10-2, Arizona 9-3, Texas Tech 11-2). Seed 1: 12 of 12 -> 0 of 12.
3. Georgia 12-1 -> 6-1. Seed 1: 0 -> 11 of 12 (the other: Texas, Grok's try 3). Champion: Utah 6, Georgia 6 -> Georgia 12.
4. Grok try 1 `hardest_call`: "Texas over undefeated Utah for the No. 2 seed: seven high-end wins outweighed Utah's perfect, shorter Big 12 slate." Texas 10-3 (7-3 erased).
5. Claude try 1: Notre Dame seed 5, Utah seed 6. Seeds 1 to 4 get the bye.
6. BYU 10-2 -> 2-2 (kept: Arizona 28-17, Notre Dame 28-24). In the field: 9 of 12 -> 0 of 12. Notre Dame: 12 of 12 in both.
7. Liberty was Grok's seed 6 before (try 1), its only bracket of the 12; 11-2 -> 1-2 (kept: Middle Tennessee, 7-5); 0 of 12 now. The recorded line about small conferences losing places was cut: over all 12 brackets they went from 17 places to 18.
8. Oklahoma 8-4. In the field: 0 -> 7 of 12. Beat Texas 27-24, Florida 23-7, Ole Miss 24-17.
9. Oregon 8-4, 2 -> 8 of 12. USC 1 -> 8 of 12.
10. Alabama 9-3 -> 3-3. 1 of 12 -> 1 of 12.
11. Utah in the field: 12 of 12 in both runs.
12. Next: the quarterfinal scorecard (Jan 2).
