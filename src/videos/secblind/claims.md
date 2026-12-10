# Claims and sources

Sources: N = experiments/runs/cfp-norank-1 (fair), S = experiments/runs/cfp-secbias-1 (SEC rule), B = experiments/runs/cfp-blind-1 (blind),
each <model>/try-N.json and summary.json; R = `python3 experiments/cfp/secbias_report.py` (counts over all 12 valid answers per run);
P = experiments/cfp/prompt-secbias.md; K = experiments/cfp/season-2026-blind/blind-key.json; D = experiments/cfp/season-2026-norank/data-pack.md.
Models: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. Brackets shown on screen are each AI's try 1.

| Line | Source |
|---|---|
| Names hidden; Georgia = Team 120; SEC = Conference E; 4 AIs, 3 tries each | K; B |
| Names shown 35 SEC spots in 12; hidden 29 | R neutral, blind |
| Tennessee 11 -> 8; Texas 11 -> 9 | R |
| Team 120 in all 12; Gemini quote; that's Georgia in the SEC | R blind; B gemini try-1 champion_why; K |
| Utah #1 in all 12 blind | R blind (Utah seed 1 in every blind answer; Georgia seeds 2-3) |
| Grok try 1 blind: Toledo 6, Notre Dame 10 | R grok blind (try 1) |
| 6 fewer SEC spots | 35 - 29 (R) |
