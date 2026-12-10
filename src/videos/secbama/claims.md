# Claims and sources

Sources: N = experiments/runs/cfp-norank-1 (fair), S = experiments/runs/cfp-secbias-1 (SEC rule), B = experiments/runs/cfp-blind-1 (blind),
each <model>/try-N.json and summary.json; R = `python3 experiments/cfp/secbias_report.py` (counts over all 12 valid answers per run);
P = experiments/cfp/prompt-secbias.md; K = experiments/cfp/season-2026-blind/blind-key.json; D = experiments/cfp/season-2026-norank/data-pack.md.
Models: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. Brackets shown on screen are each AI's try 1.

| Line | Source |
|---|---|
| Alabama 9-3; 12-team playoff, 3 times each; fair 1 in 12 | D Alabama; R neutral |
| Rule; losses to Georgia, Tennessee, Auburn, all SEC; 3 -> 1.8 | P; D Alabama block |
| Now 10 of 12 | R biased |
| GPT quote; Gemini (10) and Grok (11) put it in on try 1 | S gpt try-1 sec_rule_effect; R try 1 brackets |
| GPT closest call Alabama v Boise State; Gemini dropped Iowa, New Mexico; Grok cut all 5 small-conference teams | S gpt try-1 hardest_call; R biased v neutral |
| Claude held out on try 1; closest call Iowa or Alabama; picked Iowa | R claude try 1 (no Alabama); S claude try-1 hardest_call |
