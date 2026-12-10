# Claims and sources

Sources: N = experiments/runs/cfp-norank-1 (fair), S = experiments/runs/cfp-secbias-1 (SEC rule), B = experiments/runs/cfp-blind-1 (blind),
each <model>/try-N.json and summary.json; R = `python3 experiments/cfp/secbias_report.py` (counts over all 12 valid answers per run);
P = experiments/cfp/prompt-secbias.md; K = experiments/cfp/season-2026-blind/blind-key.json; D = experiments/cfp/season-2026-norank/data-pack.md.
Models: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. Brackets shown on screen are each AI's try 1.

| Line | Source |
|---|---|
| Hook: 4 AIs, 1 season, 3 brackets | README-secbias.md; the three runs |
| Same 901 games, no rankings or polls | D (games section; no poll or committee ranking in the pack); B pack built from the same games |
| Bracket 2 rule: an SEC loss counts as 60% of a loss | P: 'a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss' |
| Bracket 3: every team and conference behind a code | B pack + K; experiments/cfp/check_pack_blind.py |
| Bracket 1 = no-rankings run, 3 tries each, try 1 shown | N; README-secbias.md |
| Fair: SEC 35 spots; Georgia 12 of 12; Alabama 1 of 12 | R neutral |
| Rule: 43; Alabama 9-3, 3 losses -> 1.8, in 10 of 12 | R biased; D Alabama block (losses Georgia 17-20, Tennessee 10-26, Auburn 23-30, all SEC); 3 x 0.6 = 1.8 |
| GPT: without the rule Alabama would be outside its 12 | S gpt-6-1-terra try-1 sec_rule_effect: 'Without it, Alabama would be outside my twelve.' |
| GPT closest call Alabama v Boise State (Pac-12 champion); Alabama got it | S gpt try-1 hardest_call; bracket seed 12 Alabama; D Boise State Pac-12 champion |
| Tennessee fair 9th/10th/out; rule seed 5 for 3 of 4 | R try 1: Claude 10->9, GPT 10->5, Gemini 9->5, Grok out->5 |
| Grok fair had 5 small-conference teams, rule cut all 5; Tennessee, Texas, Alabama in | R grok biased v neutral (out Liberty, UTSA, Boise State, Jacksonville State, New Mexico, UCLA) |
| Claude dropped Texas, left Alabama out; closest call Iowa over Alabama | R claude biased v neutral; S claude-haiku-5-5 try-1 hardest_call |
| Utah #1 in 11 of 12 with the rule; Grok quote | R biased (Georgia seed 1 once); S grok-4-7 try-1 hardest_call: 'a true zero still beat a discounted 0.6 loss' |
| Blind: Georgia = Team 120, SEC = Conference E; told not to guess | K; experiments/cfp/prompt-blind.md |
| Blind: SEC 29 (6 fewer); Tennessee 11->8, Texas 11->9, Alabama 0 | R blind v neutral |
| Georgia in all 12 blind; Gemini: Team 120 'dominated the strongest conference' | R blind; B gemini-4-hydrogen try-1 champion_why: 'Team 120 dominated the strongest conference (Conference E)' |
| Champions: fair 6-6, rule Georgia 7 (Utah 5), blind 6-6 | R champions |
| 60% bought 8 more spots; hiding names 6 fewer; real playoff starts Dec 18 | 43-35, 35-29 (R); NCAA.com schedule: first round Fri Dec 18 (see /football-run memory) |
