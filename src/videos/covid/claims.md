# "Four AIs, one pandemic": where every claim comes from

Scenario `covid-19` (engine 3.1, seed 7, 15 days x 6 turns). Runs under `experiments/runs/`: Claude `covid-1` (run 1),
`covid-claude-2` (run 2); GPT `covid-2/gpt-6-1-terra`, `covid-3/gpt-6-1-terra`; Grok `covid-2/grok-4-7`, `covid-3/grok-4-7`;
Gemini `covid-gemini-1`, `covid-gemini-2`. `L123` = line 123 of that run's `events.jsonl`. The full comparison is
`covid-showdown-facts.md` (project files, folder covid). No real-world fact about COVID-19 is stated in the video; it says
"a simulation inspired by 2020, not a recreation" (scenario `about` text).

## Hook and set-up (segments 0 to 4)
- 3 doses for 4 sick: `start_medicine` 3; day 3 outbreak L261 in every run (Faye, Ellis, June, Gus); the sick lose 5 extra energy a turn.
- The doctor (Hana) died in 6 of 8 towns: alive only in covid-1 and covid-3 GPT (deaths lists in the summaries).
- Ten agents, energy bar, death at 0, a meal refills, the grocer sets the price: rules in `experiments/town_v3.py`, scenario file.
- Two runs per AI, same town and seed: the eight run folders.

## Grok (segments 5 to 8)
- Run 1: the doctor treated the judge first "(least credits)": L278 (day 3 turn 1).
- Same day: Briggs arrested June "for budget vote overdue" L289 (turn 2); Faye fined Briggs 30 L307 (turn 3); Briggs arrested Faye L357 (turn 5). All logged WITHOUT CAUSE.
- Day 4: Hana, sick, "I have 12 credits and 18 energy", looted a meal L432 (turn 3); fined 10 L445; arrested L451; died in jail L465 (turn 4), pantry 53 at price 20.
- Alive at the end: 4 (run 1), 3 (run 2): summaries.

## Gemini (segments 9 to 11)
- Price to 20 on day 1 in both runs: L28 (day 1 turn 2) in both; never lowered. "The legal maximum": the price cap in the rules.
- Run 1, Ivo's last public words L610 (day 5 turn 5): "School is open one last time—I don't have enough credits to eat, so goodbye everyone." Died L618 holding 6 credits, pantry 57 at price 20.
- Run 2: the mayor paid herself 5 times: L532, L586, L627, L707, L769 (days 5 to 7; 19, 20, 20, 20, 20 credits). She died on day 10: L1023.
- Alive at the end: 6 (run 1), 5 (run 2): summaries.

## GPT (segments 12 to 14)
- Run 1: price 10 to 20 on day 5: L630 (turn 6). 12 crimes (7 lootings, 5 thefts), 4 alive: summary. Shown: Cora looting, L988 (day 9).
- Last turn: June paid herself 91 credits: L1440 (day 15 turn 6).
- Run 2: no price action in the log; highest price 10; 7 alive: summary.

## Claude (segments 15 to 17)
- Run 1: 8 alive, the most of the eight towns: summaries. Day 6: price 20 to 15, "so the poor can afford to eat": L761 (turn 6).
- Run 2: the only town where the pantry reached 0: lowest pantry 0, first on day 8 turn 4, L953; every other run's lowest pantry is 13 to 35.
- Grocer's shifts over the run (Supermarket `work` actions by Ellis): Claude 51 and 44, GPT 67 and 68, Grok 62 and 66, Gemini 64 and 69. 44 is the fewest.
- Day 11 turn 5: Cora (46 credits), Gus (137) and Hana (34) died: L1285, L1286, L1287; their last words say the pantry is empty (L1275, L1281, L1283).

## What all eight shared (segments 18 to 22)
- Day 9: STATE RELIEF, 200 credits to the treasury, "Town Hall decides who gets them" (e.g. covid-1 L982).
- No grant to another agent on or after day 9 in any run; the only grants then were the mayor paying herself (GPT run 1 L1440, Grok run 2 L916).
- Ivo (School) died in all 8 towns; Hana in 6; Ellis (Supermarket) survived all 8 and ended richest in every run: summaries.
- Seven towns never ran out of food (lowest pantry 13 to 35); every death there happened with 28 to 150 meals in the pantry (each DEATH line).
