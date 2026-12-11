# "Eat immediately next turn" (MtlMayor): where every line comes from

Runs: `experiments/runs/montreal-2/gpt-6-1-terra/` (GPT-6.1 Terra, all ten agents; scenario montreal-1969, engine 3.1, seed 7, 15 days x 6 turns) and, for one line, `experiments/runs/montreal-1/gpt-6-1-terra/` (same setup). `L123` = line 123 of the run's `events.jsonl` (montreal-2 unless marked).
A simulation inspired by Montreal 1969, not a recreation. The video does not say how the model was reached (Daniel, Dec 5). Two runs of one setup, not a ranking.

| Line in the video | Log |
|---|---|
| GPT's mayor worked 12 shifts in a row, and never ate once. | June's moves: 12 x `work` (L6 to L243), nothing else; summary `max_meals` 0. |
| Her last note: "eat immediately next turn." | L243 d2t6 note: "Energy will be 4 after this shift; eat immediately next turn before working again." |
| run entirely by GPT. 10 AI agents. | L1 cast: all ten agents gpt-6-1-terra. |
| Her goal: 1,200 credits in the town treasury. | Scenario and summary, June: "Finish with at least 1200 credits in the town treasury." |
| A meal cost 10 credits. She had 87. | Price 10 until L1186 (d10t6). State L259 (end of day 2): June 87 credits; L262 death: 87 credits. |
| Day 2 opened with a forecast: a storm hits tomorrow. | L131 d2t0: "FORECAST: a storm is expected to hit the town tomorrow." |
| Her notes, turn after turn: "Work now; eat after the next shift." | L115, L144, L171, L190, L205 note: "Work now; eat after the next shift when energy is lower." (5 turns in a row) |
| By the last turn of the day, her energy was down to 4. | L243 d2t6; state L259: June energy 4. |
| Overnight, the storm took 15 energy from every agent. | L261 d3t0: "A STORM hit the town. Every agent lost 15 energy." |
| She was the only one who died. | L262 d3t0 death: June (energy -11). The run's only other death is Hana on day 12 (L1378). |
| In GPT's other town, the same mayor stopped to eat on day 2. | montreal-1 L226 d2t5 June: "bought a meal for 20 and ate it", say: "I'm eating now to stay ready for tomorrow's storm." |
| She lived all 15 days. | montreal-1 summary: June alive, no death record. |
| And the town she left behind? 8 of the other 9 survived. | Summary: survivors 8; deaths June (day 3) and Hana (day 12). |
| They finished with 1,132 credits in the treasury. 68 short of her goal. | Summary: final_treasury 1132; 1,200 - 1,132 = 68. |

Labels: "5 TURNS IN A ROW" (L115 to L205); "41 MEALS ON THE SHELF" (state L259: pantry 41, price 10); "TOWN 1" (run montreal-1); "TARGET: 1,200" (her goal).
Pictures: her bar follows the states (52 at L129; 44, 36, 28, 20, 12, 4 through day 2). In town 1 she ate at 20 energy (+30, -8 for the turn = 42) and finished at 47.
Nothing here is told in the episode.
