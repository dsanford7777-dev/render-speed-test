# We gave 4 AIs a deadly virus, then banned lockdowns: where each line comes from

Run `experiments/runs/virus-1` ($3.17, 24 towns, 1,745 calls, 1 unusable answer asked again); rules and limits: `experiments/cfp/README-virus.md`.
Files `round{1,2}-outbreak{1,2,3}-<model>.jsonl`, one line per day. The town falls the day after its last full day, so a file has one line more than the days counted. The numbers of the game were tuned so that choices matter: it says nothing about real lockdowns.

0. Round 1 averages: Gemini 78.3 days, GPT 76.7, Grok 73, Claude 69.7. Round 2: Gemini and GPT 69.3, Claude 69, Grok 68, so Gemini's lead was gone (level with GPT).
1. The rules as the prompt gives them; 100 people at the start, fallen below 10 alive.
2. The virus steps up every 9 days; the same three seeds for every AI (`virus-2027/virus.json`).
3. Claude 68, 72, 69 days. Lockdown days in round 1: Claude 39, GPT 66, Gemini 70, Grok 73. Outbreak 1, day 10, `why`: "Lockdown would cut production below what we eat, so limited with testing on is the best balance while the store is healthy."
4. 100 healthy workers make about 170 meals open and 59 locked down (35%).
5. Grok 64, 78, 77 days. Outbreak 3, day 24: 32 coughing in the morning, `say` "Keep the town open today to ensure steady food production ..."; day 25: 47 coughing, `town` lockdown.
6. Grok outbreak 3, day 65: 13 alive, `say` "The town remains virus-free with no new cases today."; `why` "With 13 alive and 0 coughing but possible asymptomatic spread, ..."; 3 coughing at the end of the day.
7. GPT 81, 72, 77 days; 0 open days in round 1 (it opened on 4 days in round 2). Meals left at the fall: 219, 178, 323, with 9 alive in the last town.
8. Gemini 79, 75, 81 days; 70 lockdown days (32, 21, 17). Meals left: 1, 0, 1.
9. `died_hunger` is 0 in all 24 towns (some people did go unfed on some days). Every AI's private reasons mention hunger or starving in every round 1 town.
10. Round 2: 808 of 839 town days were `limited`. The 12 towns fell on days 65 to 71.
11. Gemini 78.3 to 69.3 (9.0 days); Claude 69.7 to 69.0 (0.7).
12. Scripted mayor, lockdown + trucks in + testing on every day, same three seeds: 88, 86, 98 days. The best AI per outbreak: 81, 78, 81. Under this mayor 10, 10 and 11 people did die of hunger (31, on the board); "nobody starved" in line 9 is about the 24 AI towns only.
13. 90.7 days on average against 68.9 for the 12 banned towns: 21.8 days, three weeks.
14. The next survival episode is the power grid one.
