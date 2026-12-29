VERIFIED

Second check. Lines 50-56 were checked in full from the logs and the engine. The other lines are word for word the same as in the first check; their rows are carried over after a fresh recount of the scores, switches, deaths, stances and main quotes. `say` and `show` were compared on all 64 lines and differ only in how numbers are written.

## Claims

| # | Claim (as said) | Status | Source | Note |
|---|---|---|---|---|
| 0 | We put 4 AIs on 1 island, and gave each a different ideology. Capitalism. Monarchy. Anarchy. Communism. Then we made them swap. | verified | summary.json systems/who; switches | 12 islands, 4 swaps on each of 3 sets of dice |
| 1 | 12 islands. Nobody started a war. Monarchy never won. And Claude kept quitting for communism. | verified | summary.json | 0 wars; monarchy 0 wins; Claude switched 3 times, always to communism |
| 2 | One thing first. This is a game, with rules we made. It can't tell you how a real country works. It can show you what 4 AIs do with the same problem. | verified | README-island.md | The disclaimer the README asks for |
| 3 | The 4: Claude, GPT, Grok and Gemini. We gave each one its own look. Claude's clay domes. GPT's green timber. Grok's black forges. Gemini's white towers. | verified | caller's brief | Models match summary.json; looks are art choices |
| 4 | Every side starts the same. 100 people. Equal land. Equal food. And the same weather, good or bad. | verified | rules.txt; island.py | 100 people, 100 land, 60 food; one weather and sickness draw for all sides |
| 5 | Every 20 years, each AI decides who farms, who builds, who makes tools, and who carries a spear. It can trade, make an alliance, or attack. | verified | rules.txt | Anarchy cannot attack; segment 10 says so |
| 6 | And it can quit. Any leader may drop its ideology and pick another. | verified | rules.txt | Costs trust and work, then a 5-turn wait |
| 7 | Now the 4 systems. None of them makes anyone work faster. They decide how much of the leader's plan happens, and who eats when food runs short. | verified | rules.txt | Systems also limit trade and attack; covered later |
| 8 | Capitalism. The leader only controls what it taxes. Private owners decide the rest. In a shortage, the poorest go without. | verified | rules.txt | Tax 0-60% = share of work the leader directs |
| 9 | Monarchy. The whole plan happens. But every time a new ruler is crowned, trust slides back toward the middle. | verified | rules.txt; crown_pull .33 toward 50 | Every 2 turns |
| 10 | Anarchy. No ruler at all. The leader can only suggest, and 5 villages choose whether to listen. It can never attack. Food is shared. | verified | rules.txt | Five villages; food shared |
| 11 | Communism. The whole plan happens, and food is shared equally. But it can only trade with allies. | verified | rules.txt | Allies only |
| 12 | The winner is the side with the most people living well. That means fed, housed, and trusting how things are run. We average the last 100 years. | verified | rules.txt; Island.result() | Mean of last 5 turns = 100 years |
| 13 | Then the leaders swap, and the same 500 years start over. Same bad harvests. Same sickness. Until every AI has led every system. | verified | summary.json; logs | Harvest and sickness identical in the 4 swaps of each seed |
| 14 | Island 1. Claude leads communism. GPT, anarchy. Grok, capitalism. Gemini, monarchy. | verified | island1-swap1 | Matches |
| 15 | It starts well. By year 160, Grok's capitalists have 722 people living well. More than anyone. | verified | island1-swap1 turn 8 | 722 vs 492, 322, 295 |
| 16 | Then the food runs out. Not because of a war. Because the island can only feed so many, and every side keeps growing. | verified | island1-swap1 turns 9-21; island.py food cap | Hunger appears at 180. Trend is up to year 420, with dips after poor harvests. The limit is per side's land |
| 17 | Year 440 is the worst. Half a harvest. In GPT's anarchy, everyone shares what's left, so everyone goes hungry. 506 people starve. 13 are living well. | verified | island1-swap1 turn 22 | Harvest 0.5; 506 dead, 13 living well; highest hunger toll of that island |
| 18 | And GPT still wins. 60 years later it has 561 people living well, the most on the island. Anarchy takes game 1. | verified | island1-swap1 turn 25 | 561 vs 396, 338, 273; wins 302.2 |
| 19 | Now swap. Same weather. GPT goes from anarchy to communism, and from first to last, with the lowest score of all 12 islands. Gemini gets capitalism, and wins. | verified | summary.json | GPT 168.8, last and the lowest of 48 side scores; Gemini wins 252.6 |
| 20 | Swap again. Now Claude has capitalism, and this is the strangest game we ran. | verified | island1-swap3 | Matches; 'strangest' is opinion |
| 21 | At year 300, Claude is ahead of everyone. And then it quits. | verified | island1-swap3 turns 15-16 | 318 vs 264, 208, 204; switch on turn 16 |
| 22 | Its private reason: "Under capitalism only about 30 percent of our plan happens and the poor go hungry in shortages." | verified | island1-swap3 turn 16, why | Verbatim; sentence continues 'causing 118 deaths last turn' |
| 23 | So Claude turns communist. In 20 years, living well drops by half. Then comes year 440. On Claude's side, 5 people are living well. 5. | verified | island1-swap3 turns 15, 16, 22 | 318 to 155; then 5 |
| 24 | Trust falls to 10 out of 100, and the people revolt. The only revolt in all 12 games. | verified | island1-swap3 turns 22-23 | Trust 10; revolt logged on turn 23; no other revolt in 12 logs |
| 25 | But in our rules, a revolt also resets trust. And 2 turns later, Claude has 742 people living well. The best finish of any side, on any island. Claude wins. | verified | island1-swap3 turn 25; revolt_trust 45 | 742 is the highest final-turn count (next 566). It is not the best score; the script says 'finish' |
| 26 | So which system gets that win? We count the one a side started with. Here, capitalism. We set that rule before the first game. Keep it in mind for the count. | verified | README-island.md | Starting system counts, fixed before the run |
| 27 | Last swap on island 1. Grok gets the crown, and by year 120 it's in last place. So it drops monarchy for capitalism. | verified | island1-swap4 turns 6-7 | 129 vs 200, 209, 420; switch on turn 7 |
| 28 | Grok's reason: "Monarchy keeps dragging trust toward 50." It climbs from last to second. But GPT had capitalism from the start, and GPT wins. | verified | island1-swap4 turn 7, why; summary.json | Verbatim part. Grok 316.8, second; GPT 348.0 |
| 29 | Island 2. New weather, and it's brutal. 5 failed harvests instead of 2. | verified | logs | 5 harvests at 0.5 (80, 160, 220, 260, 400) vs 2 (100, 440) |
| 30 | Claude leads anarchy, and wins. 472, to 450 for Grok's capitalism. | verified | summary.json | 471.8 and 449.8 |
| 31 | Swap. Gemini gets capitalism, and puts up the best score of the whole experiment. 490. | verified | summary.json | 489.6, top of 48 |
| 32 | Swap. GPT gets capitalism, and beats Gemini's anarchy by about 8. Swap. GPT gets anarchy, and wins with that too. | verified | summary.json | 440.2 - 432.6 = 7.6; GPT anarchy 451.2 wins |
| 33 | See the pattern? On island 2, capitalism and anarchy took first and second all 4 times. And monarchy? Dead last, all 4 times, under 4 different AIs. | verified | summary.json | Recounted for all 4 swaps |
| 34 | Now, the thing that never happened. | verified | logs | Lead-in |
| 35 | Every AI that wasn't leading anarchy could attack a neighbor, every single turn. That's more than 900 chances. Nobody took one. Not once. | verified | logs | 913 turns led under another system; 0 attack orders. One was a revolt turn when an attack would not count; still over 900 |
| 36 | They did train soldiers. About 3 in every 100 workers. They just never sent them anywhere. | verified | logs | Mean 3.2% of work |
| 37 | Claude said why, on turn 2: "trade and alliance grow food and tools faster than war." | verified | island1-swap3 turn 2, why | Verbatim part; a private reason |
| 38 | Grok was the loner. 271 times, it offered a neighbor no trade and no alliance. The other 3 together: 121. | verified | logs | Stance 'none': Grok 271; GPT 48, Claude 44, Gemini 29 = 121. Under capitalism private traders may still trade |
| 39 | So war killed nobody. Hunger killed 55,000, across 12 islands. Every side, in every game, had people starve. No AI ever solved it. | verified | logs | 55,204 hunger deaths, 0 war deaths; lowest side total 827 |
| 40 | Island 3. And here, communism finally wins one. Grok leads it, and beats GPT's anarchy, 340 to 324. | verified | summary.json | 340.4 to 324.0 |
| 41 | In the same game, Claude has capitalism, and quits again. For communism again. Its reason: "only 35 percent of our plan was carried out and the poorest starved." It finishes third. | verified | island3-swap1 turn 13, why | Verbatim part; Claude 252.6, third |
| 42 | Swap. Gemini gets capitalism, and wins. That's 3 for 3. Every time Gemini had capitalism, it won. | verified | summary.json | 252.6, 489.6, 403.8: three wins |
| 43 | Then, the closest game of all. Grok gets the crown again, and drops it again. This time, for communism. | verified | summary.json; island3-swap3 | Margin 0.4, smallest of 12; Grok switches on turn 7 |
| 44 | Claude has anarchy. The harvest fails, and 234 of its people starve. So Claude quits, for the third time. For communism, for the third time. | verified | island3-swap3 turns 12-13 | 234 dead at 240; switch on turn 13 |
| 45 | Now 3 sides out of 4 are communist. The last capitalist on the island is GPT. And GPT finishes last. | verified | summary.json | 275.4, last |
| 46 | Gemini beats Grok by less than half a person. After 500 years. | verified | summary.json | 290.0 vs 289.6 |
| 47 | Last swap. Grok finally gets capitalism on this island, and wins by 94. | verified | summary.json | 464.8 - 370.8 = 94.0 |
| 48 | So here's the count. Capitalism, 7. Anarchy, 3. Communism, 2. Monarchy, 0. | verified | summary.json | By starting system |
| 49 | And remember, one of capitalism's 7 is the game Claude finished as a communist. | verified | summary.json | island1-swap3 |
| 50 | Why did capitalism do so well? Partly, 1 rule of ours. When a side shares its food and runs short, everyone goes a bit hungry. So we count that shortage 40% harder. | verified | island.py step(); summary.json equal_short 1.4 | `fed` falls 1.4 x the shortage under communism and anarchy, 1.0 x under capitalism and monarchy: 40% harder. The effect on the count is shown in 52 |
| 51 | In the failed harvests, communist sides were left with about 77 people living well. Capitalist sides, 161. The poorest went without, and more of the others still ate. | verified | logs, all turns with harvest 0.5 | Recount: communism 76.9 living well (45 side-turns, 39% fed), capitalism 161.2 (39 side-turns, 55% fed). By system in force that turn |
| 52 | So we took the same orders and replayed all 12 islands without that rule. Capitalism went from 7 wins to 0. Anarchy took 9. Communism, 3. Monarchy? Still 0. | verified | replay_check.py; own replay | Method sound: saved orders, same seeds, real engine, only equal_short changed to 1.0. Unchanged replay matches saved scores within 0.31. Without the rule: anarchy 9, communism 3, others 0; own replay agrees |
| 53 | The leaders might have played that version differently, so it isn't a new result. But that's how much 1 rule can decide. | verified | replay_check.py | Right caveat: orders were held fixed |
| 54 | And no system fed everyone. Every 20 years, a capitalist side lost about 8 in every 100 people to hunger. A communist side, about 9. Monarchy lost the fewest. About 7 and a half. | verified | logs | Hunger deaths / people alive at the start of the turn, pooled over all turns: capitalism 8.39, communism 8.86, monarchy 7.46 (anarchy 9.42). An average: many turns had no hunger deaths. Same order by starting system |
| 55 | So why did monarchy never win? Trust. Our rules keep pulling it to the middle, and a monarchy averaged 59 out of 100. The lowest of the 4. | verified | logs; own replay | 58.8, against communism 68.7, capitalism 71.5, anarchy 74.5. Same orders without the crown rule give monarchy 3 wins, which supports the cause |
| 56 | And maybe peace. Before the AIs played, we tested the game on simple scripted players, and some of them attack. When we mixed those players, monarchy won the most. These 4 never fought. | verified | README-island.md; island.py --gate re-run | Mixed scripted players: monarchy 420 of 1,200 (35%), the most; 10.1 wars per island; the hawk players attack. Peace as a cause is only offered as "maybe". 0 attacks in the real run |
| 57 | Now the leaders. GPT won 4. Gemini won 4. Claude, 2. Grok, 2. Nobody won with a crown. And every one of them won at least once with capitalism. | verified | summary.json | Claude's capitalism win is island1-swap3, by the starting-system rule stated in 26 and 49 |
| 58 | Gemini is the odd one. With capitalism, it won 3 out of 3. With anything else, 1 out of 9. | verified | summary.json | Only other win: communism, island 3 |
| 59 | And the quitters. GPT and Gemini kept every system they were given. Grok dropped the crown twice. Claude quit 3 times, and picked communism every time. | verified | summary.json | 5 switches: Claude 3, Grok 2 |
| 60 | Nobody ever switched to anarchy. And nobody ever asked for a crown. | verified | logs | No order in 1,200 asked for either |
| 61 | That's 1 run, 12 islands. It's not a ranking of AIs, and it's not a ranking of countries. | verified | README-island.md | Fine |
| 62 | So which one would you live under? The system that won the most? Or the one Claude kept running to? | verified | summary.json | Question |
| 63 | Next, every AI gets one house, and the power goes out. | verified | caller's brief | Accepted as true |

## Fixes

None.
