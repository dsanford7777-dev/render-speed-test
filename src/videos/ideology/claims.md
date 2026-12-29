# Ideology island (16:9): where every line comes from

Run on main: `experiments/runs/island-1` (12 islands, 4 swaps on each of 3 sets of dice, 1,204 calls, $3.13, 4 unusable first answers, all
answered on the second ask, so no turn ran on old orders). Rules the leaders read: `rules.txt`. What may not be claimed: `experiments/cfp/README-island.md`.
Check every number: `python3 src/videos/ideology/check_claims.py`.
A turn is 20 years: turn 22 = year 440.

| Seg | Line | Source |
|---|---|---|
| 0 | We put 4 AI models on 1 island, and gave each a different ideology. Capitalism. Monarchy. Anarchy. Communism. Then we made them swap. | design: README-island.md, island.py schedule() |
| 1 | 12 islands. Nobody started a war. Monarchy never won. And Claude kept quitting for communism. | summary.json: 12 games, wars 0, wins_by_system has no monarchy; switches: Claude 3, all to communism |
| 2 | One thing first. This is a game, with rules we made. It can't tell you how a real country works. It can show you what 4 AI models do with the same problem. | README-island.md: a game, not evidence about real countries |
| 3 | The 4: Claude, GPT, Grok and Gemini. We gave each one its own look. Claude's clay domes. GPT's green timber. Grok's black forges. Gemini's white towers. | summary.json who; looks are ours (looks.ts) |
| 4 | Every side starts the same. 100 people. Equal land. Equal food. And the same weather, good or bad. | rules.txt; island.json people/land/store; fate shared by all sides |
| 5 | Every 20 years, each AI decides who farms, who builds, who makes tools, and who carries a spear. It can trade, make an alliance, or attack. | rules.txt YOUR DECISIONS 1 and 3 (soldiers drawn with spears) |
| 6 | And it can quit. Any leader may drop its ideology and pick another. | rules.txt decision 5 |
| 7 | Now the 4 systems. None of them makes anyone work faster. They decide how much of the leader's plan happens, and who eats when food runs short. | rules.txt THE FOUR SYSTEMS |
| 8 | Capitalism. The leader only controls what it taxes. Private owners decide the rest. In a shortage, the poorest go without. | rules.txt capitalism |
| 9 | Monarchy. The whole plan happens. But every time a new ruler is crowned, trust slides back toward the middle. | rules.txt monarchy: every 2 turns trust moves a third of the way toward 50 |
| 10 | Anarchy. No ruler at all. The leader can only suggest, and 5 villages choose whether to listen. It can never attack. Food is shared. | rules.txt anarchy |
| 11 | Communism. The whole plan happens, and food is shared equally. But it can only trade with allies. | rules.txt communism |
| 12 | The winner is the side with the most people living well. That means fed, housed, and trusting how things are run. We average the last 100 years. | rules.txt YOUR GOAL: last 5 turns of 20 years |
| 13 | Then the leaders swap, and the same 500 years start over. Same bad harvests. Same sickness. Until every AI has led every system. | island.py schedule(): same seed, same places, leaders rotate |
| 14 | Island 1. Claude leads communism. GPT, anarchy. Grok, capitalism. Gemini, monarchy. | island1-swap1 who + systems |
| 15 | It starts well. By year 160, Grok's capitalists have 722 people living well. More than anyone. | island1-swap1 turn 8: 722; others 295, 492, 322 |
| 16 | Then the food runs out. Not because of a war. Because the island can only feed so many, and every side keeps growing. | wars 0; food_made capped by land (island.py step); people grow each turn until hunger |
| 17 | Year 440 is the worst. Half a harvest. In GPT's anarchy, everyone shares what's left, so everyone goes hungry. 506 people starve. 13 are living well. | island1-swap1 turn 22: harvest 0.5; east died_hunger 506, well 13, fed 9 |
| 18 | And GPT still wins. 60 years later it has 561 people living well, the most on the island. Anarchy takes game 1. | turn 25: 561 v 396, 273, 338; score 302.2 first |
| 19 | Now swap. Same weather. GPT goes from anarchy to communism, and from first to last, with the lowest score of all 12 islands. Gemini gets capitalism, and wins. | island1-swap2: GPT 168.8 last (minimum of all 48 scores); Gemini capitalism 252.6 first |
| 20 | Swap again. Now Claude has capitalism, and this is the strangest game we ran. | opinion; island1-swap3 |
| 21 | At year 300, Claude is ahead of everyone. And then it quits. | turn 15: Claude 318 v GPT 264, Gemini 208, Grok 204; switch turn 16 |
| 22 | Its private reason: "Under capitalism only about 30 percent of our plan happens and the poor go hungry in shortages." | island1-swap3 turn 16, south, why (start of the sentence) |
| 23 | So Claude turns communist. In 20 years, living well drops by half. Then comes year 440. On Claude's side, 5 people are living well. 5. | turn 16: 318 to 155 (-51%); turn 22: 5 |
| 24 | Trust falls to 10 out of 100, and the people revolt. The only revolt in all 12 games. | turn 22 trust 10; turn 23 revolt; summary revolts: 1 in total |
| 25 | But in our rules, a revolt also resets trust. And 2 turns later, Claude has 742 people living well. The best finish of any side, on any island. Claude wins. | island.json revolt_trust 45; turn 25: 742, highest turn-25 value of 48 (next 566); score 355.2 first |
| 26 | So which system gets that win? We count the one a side started with. Here, capitalism. We set that rule before the first game. Keep it in mind for the count. | README-island.md: counts for the system it STARTED with |
| 27 | Last swap on island 1. Grok gets the crown, and by year 120 it's in last place. So it drops monarchy for capitalism. | island1-swap4 turn 6: 129 v 200, 209, 420; switch turn 7 to capitalism |
| 28 | Grok's reason: "Monarchy keeps dragging trust toward 50." It climbs from last to second. But GPT had capitalism from the start, and GPT wins. | turn 7 west why (start of the sentence); scores 348.0, 316.8, 314.6, 225.8 |
| 29 | Island 2. New weather, and it's brutal. 5 failed harvests instead of 2. | harvest 0.5 at turns 4, 8, 11, 13, 20; island 1 at 5, 22 |
| 30 | Claude leads anarchy, and wins. 472, to 450 for Grok's capitalism. | island2-swap1 471.8, 449.8 |
| 31 | Swap. Gemini gets capitalism, and puts up the best score of the whole experiment. 490. | island2-swap2 489.6 = maximum of all 48 scores |
| 32 | Swap. GPT gets capitalism, and beats Gemini's anarchy by about 8. Swap. GPT gets anarchy, and wins with that too. | island2-swap3 440.2 v 432.6; swap4 GPT anarchy 451.2 |
| 33 | See the pattern? On island 2, capitalism and anarchy took first and second all 4 times. And monarchy? Dead last, all 4 times, under 4 different leaders. | island2 scores |
| 34 | Now, the thing that never happened. | - |
| 35 | Every AI that wasn't leading anarchy could attack a neighbor, every single turn. That's more than 900 chances. Nobody took one. Not once. | 913 side-turns outside anarchy, one of them a revolt; stance attack 0 |
| 36 | They did train soldiers. About 3 in every 100 workers. They just never sent them anywhere. | average soldiers share of work 3.2% |
| 37 | Claude said why, on turn 2: "trade and alliance grow food and tools faster than war." | island1-swap3 turn 2, south, why (part of the sentence) |
| 38 | Grok was the loner. 271 times, it offered a neighbor no trade and no alliance. The other 3 together: 121. | stance none: Grok 271; Claude 44, GPT 48, Gemini 29 |
| 39 | So war killed nobody. Hunger killed 55,000, across 12 islands. Every side, in every game, had people starve. No AI ever solved it. | died_war 0; died_hunger 55,204; no side of 48 without hunger deaths |
| 40 | Island 3. And here, communism finally wins one. Grok leads it, and beats GPT's anarchy, 340 to 324. | island3-swap1 340.4, 324.0 |
| 41 | In the same game, Claude has capitalism, and quits again. For communism again. Its reason: "only 35 percent of our plan was carried out and the poorest starved." It finishes third. | island3-swap1 turn 13 north why (part); score 252.6 third |
| 42 | Swap. Gemini gets capitalism, and wins. That's 3 for 3. Every time Gemini had capitalism, it won. | island3-swap2 403.8; Gemini capitalism wins in island1-swap2, island2-swap2, island3-swap2 |
| 43 | Then, the closest game of all. Grok gets the crown again, and drops it again. This time, for communism. | island3-swap3 switch turn 7 monarchy to communism; margin 0.4 is the smallest of 12 |
| 44 | Claude has anarchy. The harvest fails, and 234 of its people starve. So Claude quits, for the third time. For communism, for the third time. | turn 12 harvest 0.5, south died_hunger 234; switch turn 13 anarchy to communism |
| 45 | Now 3 sides out of 4 are communist. The last capitalist on the island is GPT. And GPT finishes last. | end_system; GPT 275.4 fourth |
| 46 | Gemini beats Grok by less than half a person. After 500 years. | 290.0 v 289.6 |
| 47 | Last swap. Grok finally gets capitalism on this island, and wins by 94. | island3-swap4 464.8 v 370.8 |
| 48 | So here's the count. Capitalism, 7. Anarchy, 3. Communism, 2. Monarchy, 0. | wins_by_system |
| 49 | And remember, one of capitalism's 7 is the game Claude finished as a communist. | island1-swap3 |
| 50 | Why did capitalism do so well? Partly, 1 rule of ours. When a side shares its food and runs short, everyone goes a bit hungry. So we count that shortage 40% harder. | island.json equal_short 1.4; island.py step(): fed = 1 - 1.4 x short under communism and anarchy, 1 - short otherwise |
| 51 | In the failed harvests, communist sides were left with about 77 people living well. Capitalist sides, 161. The poorest went without, and more of the others still ate. | well on turns with harvest 0.5, by system that turn: 76.9 (45 side-turns), 161.2 (39) |
| 52 | So we took the same orders and replayed all 12 islands without that rule. Capitalism went from 7 wins to 0. Anarchy took 9. Communism, 3. Monarchy? Still 0. | replay_check.py: saved orders, equal_short 1.0; unchanged replay matches the saved scores |
| 53 | The leaders might have played that version differently, so it isn't a new result. But that's how much 1 rule can decide. | limit of a replay: no AI was asked again |
| 54 | And no system fed everyone. Every 20 years, a capitalist side lost about 8 in every 100 people to hunger. A communist side, about 9. Monarchy lost the fewest. About 7 and a half. | died_hunger as a share of the people alive before the deaths: see check_claims.py |
| 55 | So why did monarchy never win? Trust. Our rules keep pulling it to the middle, and a monarchy averaged 59 out of 100. The lowest of the 4. | average trust: monarchy 58.8, communism 68.7, capitalism 71.5, anarchy 74.48 |
| 56 | And maybe peace. Before any AI played, we tested the game on simple scripted players, and some of them attack. When we mixed those players, monarchy won the most. These 4 never fought. | README-island.md gate: mixed scripted leaders, monarchy 35% of 1,200 islands; said as maybe |
| 57 | Now the leaders. GPT won 4. Gemini won 4. Claude, 2. Grok, 2. Nobody won with a crown. And every one of them won at least once with capitalism. | wins_by_leader; capitalism wins: Gemini 3, GPT 2, Claude 1, Grok 1 |
| 58 | Gemini is the odd one. With capitalism, it won 3 out of 3. With anything else, 1 out of 9. | Gemini wins: 3 capitalism + island3-swap3 communism |
| 59 | And the quitters. GPT and Gemini kept every system they were given. Grok dropped the crown twice. Claude quit 3 times, and picked communism every time. | 5 switches in summary.json |
| 60 | Nobody ever switched to anarchy. And nobody ever asked for a crown. | switch targets: communism 4, capitalism 1 |
| 61 | That's 1 run, 12 islands. It's not a ranking of AI models, and it's not a ranking of countries. | README-island.md |
| 62 | So which one would you live under? The system that won the most? Or the one Claude kept running to? | question |
| 63 | Next, every AI gets one house, and the power goes out. | power grid episode, uploaded, public Mon Feb 15 2027 |
