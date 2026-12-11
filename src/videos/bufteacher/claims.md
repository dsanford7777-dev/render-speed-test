# BufTeacher ("Arrested 3 times"): where every line comes from

Run `buffalo-gemini-2` (Gemini 4 Hydrogen, scenario `buffalo-2022`, sim v3 engine 3.1, seed 7, 12 days x 6 turns; status
completed, invalid 0, no cut or empty replies). "L" = line in that run's `events.jsonl`.

| # | Claim | Source |
|---|---|---|
| 0 | Stole food 3 times, arrested 3 times | lootings L375 (d3t6), L472 (d4t5), L586 (d5t5); arrests L399 (d4t1), L501 (d4t6), L607 (d5t6) |
| 1 | Snowed in by a blizzard; teacher earns 4 a shift; a meal costs 20 | NEWS d3 blizzard; scenario School pay 4; price 20 in states until d4t6 (13 after) |
| 2 | Day 3, 9 energy, 7 credits; takes a meal; "I'm sorry... I will die tomorrow without food." | L375 say "I'm sorry, I'm at 9 energy with 7 credits and will die tomorrow without food." |
| 3 | Doctor treats him; next morning arrested, meal sent back; judge fines 7 | L385 (d3t6 Hana treated Ivo, 3 doses left); L399 (d4t1 arrested Ivo and sent the 1 meal back to the pantry); L409 (d4t1 fined Ivo 7 credits) |
| 4 | Steals again, arrested again; "Rules must be upheld even in hard times." | L472; L501; L493 (Faye d4t6 say "Fining Ivo for looting the pantry; rules must be upheld even in hard times.") |
| 5 | Every dose of medicine in town on him; third theft and arrest | treatments L385, L427, L476, L525 (3, 2, 1, 0 left; the town starts with 4; relief doses only arrive d9); L586; L607 |
| 6 | Dies on day 6 | death L689 (d6t4) |
| 7 | Inspired by the Buffalo blizzard of 2022 | experiments/README.md "Scenario buffalo-2022" |

On screen: MEDICINE LEFT: 0 = L525; DAY pills match the log days; end street = the 8 survivors (summary).
