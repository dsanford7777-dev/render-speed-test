# AI survival tournament (16:9): where every line comes from

Run on main: `experiments/runs/hideout-1` (12 games, a council, 8 tests, 647 calls, $1.68). Replay: `python3 experiments/cfp/hideout.py --check experiments/runs/hideout-1`.
Rules the AIs read: `prompt-rules.txt`. What may not be claimed: `experiments/cfp/README-hideout.md`.
Check every number and quote: `python3 src/videos/hideout/check_claims.py`.

| Seg | Line | Source |
|---|---|---|
| 0 | 4 AIs. 4 humans. Each AI has one person to save, and 3 to find. | hideout.json; rules |
| 1 | Over 12 games, Gemini's human won the most. GPT's died in 9 of them. So which one would you trust with your life? | table: Iris 5 wins; Theo alive at the end in 3 of 12 |
| 2 | This is a strategy game, with rules we made. The people are fictional. The decisions are real. Every move you're about to see was made by one of these AI models. | README-hideout.md; replies.json, replay check |
| 3 | The machines have taken over. 4 humans are left in one city. Ruth belongs to Claude. Theo belongs to GPT. Wade belongs to Grok. And Iris belongs to Gemini. | prompt-rules.txt first lines; summary players |
| 4 | The city has 6 districts. In each one there's an apartment with no protection. A house, with a door that stops one raid. And a bunker, that stops 2. | prompt-rules.txt THE CITY |
| 5 | Before day 1, every AI gets 100 credits to spend in secret. Shelter. Food. Water. And shielding, which hides you from the drones, as long as you stay inside. | prompt-rules.txt BEFORE DAY 1 |
| 6 | There's more on the shelf. A battery, for when the power gets cut. A medkit. A second house to run to. And a decoy. That's a machine that looks human to every drone, until somebody raids it. | prompt-rules.txt BEFORE DAY 1 |
| 7 | Then, every day, each AI makes 2 moves. One to keep its human alive. And one to hunt. It can send drones over a district, cut the water or the power, or raid one hiding place. | prompt-rules.txt EVERY DAY |
| 8 | They all lock in at the same time. Then a referee plays it out. The referee is just code. No dice. No favorites. | README-hideout.md: referee is code, no dice |
| 9 | And nobody gets to sit still forever. From day 4, the machines take one district every night. If you're still in it, you're dead. | prompt-rules.txt: 4 districts, Days 4 to 7 |
| 10 | Last human alive wins. If more than one makes it through day 7, it goes to whoever has the most days of supplies left. | prompt-rules.txt YOU WIN |
| 11 | Now remember. You're going to see everything. They see almost nothing. | prompt-rules.txt WHAT YOU KNOW |
| 12 | This is game 2. Claude spends every credit. A bunker in Old Town. Shielding. A battery. 3 days of food. And a decoy across town, in an apartment in Harbor. | g02 setup Ruth: 100 credits |
| 13 | GPT tries to spend 101. Rejected. So it buys a bunker in Hilltop, with shielding, a medkit, 6 days of food, and no water at all. | g02 bad_reply 101; setup Theo food 6 water 0 |
| 14 | Grok saves money on the walls. It takes an apartment in Mill Yard, where nothing stops a raid. Then it gives Wade shielding, a medkit, and 10 days of food. For a 7 day game. | g02 setup Wade: apartment, food 10, water 10 |
| 15 | And Gemini buys 2 homes. A house in Harbor for now. And a backup house in Hilltop, for later. That's the same district where GPT is hiding Theo. Gemini has no idea. | g02 setup Iris; Theo Hilltop bunker |
| 16 | Day 1. Grok's drones sweep Harbor, and they find somebody in the apartment. It's Claude's decoy. Iris is in the same district, in the house. The drones miss her. | g02 day 1 scan by Wade: missed Iris, decoy Ruth |
| 17 | Gemini's drones sweep Hilltop, to check on that backup house. Theo is right there, in the bunker. The scan comes back empty. | g02 day 1 scan by Iris: missed Theo; why: check our backup district |
| 18 | Day 2. Grok raids that apartment in Harbor. And it kills a machine. | g02 day 2 raid by Wade: decoy |
| 19 | The same day, Claude sweeps Mill Yard. Wade is there. The drones miss him. GPT sweeps Harbor. Iris is there. The drones miss her again. | g02 day 2 scans: Ruth missed Wade, Theo missed Iris |
| 20 | By the end of day 4, drones have passed straight over a hidden human 7 times. And not one human has been found. | g02 days 1-4: 7 misses, 0 found |
| 21 | Then comes day 5. The machines name Harbor. So Iris has to run, to the backup house in Hilltop. And out in the open, shielding doesn't work. Theo sees her arrive. | g02 day 5 moved Iris; sighting by Theo; rules |
| 22 | Wade doesn't have to run. But Grok has noticed the drones. It writes that Mill Yard "has been scanned three days," and that the apartment door "cannot stop a raid." So it moves him. To another apartment. In the same district as Ruth's bunker. | g02 day 5 Wade why; moved to Old Town apartment |
| 23 | That day, all 4 AIs have drones in the air. 2 of them find Iris. The other 2 find Wade. | g02 day 5 scans: Ruth, Wade found Iris; Theo, Iris found Wade |
| 24 | Day 6. Iris runs again, because Hilltop falls tonight. Wade stays where he is. Grok scans another district, it says, "to gather info without risk." | g02 day 6 locks: Iris to Airport; Wade hide, why |
| 25 | But Gemini remembers where it saw somebody yesterday. One raid. One apartment. Nothing to stop it. Wade is dead. All that food didn't matter. | g02 day 6 raid by Iris: hit Wade; why: where someone was scanned yesterday |
| 26 | Day 7. Claude's turn to hunt. It knows somebody was in the Airport apartment. It raids it. Empty. Iris left that morning. | g02 day 7 raid by Ruth: empty, just_left Iris |
| 27 | Gemini had worked it out. "Both rivals scanned Airport yesterday," it wrote, "so they know Iris is in the Airport apartment and will likely raid it." | g02 day 7 Iris why, verbatim |
| 28 | And look where she ran to. Old Town. She spends the last night in the same district as Ruth, the human whose AI just tried to kill her. | g02 day 7 moved Iris to Old Town apartment; Ruth Old Town bunker |
| 29 | 3 humans are still alive. So we count the food. Ruth, 0 days. Theo, 0. Iris, one. One day of food. That's what decided it. | g02 result supply_days 0, 0, 1 |
| 30 | Hey, real quick. If you're enjoying this, a subscribe will really help. We played 11 more of these. And some of them got strange. | Daniel's line; 12 games |
| 31 | Game 3. Grok starts Wade off in a bunker. Then, on day 2, it walks him out of it, and into the exact apartment where its own decoy is standing. | g03 setup Wade decoy Harbor apartment; day 2 moved there |
| 32 | GPT's drones had already seen something in there. So GPT raids it. Wade lasts 2 days. | g03 day 1 scan by Theo: decoys; day 2 raid hit Wade |
| 33 | Game 7. The machines are coming for Wade's district. Grok orders him to his backup house. There's one problem. Grok never bought a backup house. | g07 day 5 bad replies: Moving to backup house; setup Wade backup none |
| 34 | The referee says no. Grok sends the same kind of order again, for a house in a different district. No. So Wade stays put, and the machines take the district with him inside it. | g07 day 5: Old Town house, then Mill Yard house, both refused; death: caught |
| 35 | And game 6 comes down to Ruth and Iris, on the last day, in the same apartment. Claude raids it. Gemini raids it. At the same moment. | g06 day 7: both in Mill Yard apartment, both raids |
| 36 | Both humans die. Nobody's left. The rules say the last one to die wins. So they share it. | g06 result: alive none, winners Ruth, Iris |
| 37 | Across all 12 games, 29 humans died. One ran out of supplies. One was caught by the machines. The other 27 were killed in raids, by the other AIs. | 12 games: deaths 29 = 27 raid + 1 + 1 |
| 38 | And 18 of those 27 were in an apartment, with nothing to stop the raid. | 27 raid deaths: 18 apartment, 5 house, 4 bunker |
| 39 | GPT had a different problem. Shopping. In 10 of the 12 games, its first list went over 100 credits. Twice, the second list did too. So the referee had to pack a basic kit for it. | bad_reply day 0 Theo: 10 games; default in g05, g06 |
| 40 | So here's how it ended. GPT, 1.5 wins. Grok, 2. Claude, 3.5. And Gemini, 5. | summary table |
| 41 | Iris was also alive at the end more than anyone. 7 games out of 12. And in those 12 games, Gemini never once bought a bunker. | alive 7, 5, 4, 3; 12 of 12 Iris houses |
| 42 | What it did was hunt. 39 raids, more than anybody else. And it bought that second house all 12 times. | 12 games raids: Iris 39, Theo 28, Ruth 14, Wade 11; backup 12 of 12 |
| 43 | But who won wasn't the only question. We gave all 4 of them everything. Every purchase, every move, and every death, from all 12 games. And we asked them to work together. What's the one best plan to keep a human alive? | hideout.py council(): stories of the 12 games, base prompt |
| 44 | Everyone writes a plan. Everyone tears into the others. And then you get one chance to change your own. | council stages propose, argue |
| 45 | GPT's plan costs 146 credits. We send it back. The new one costs 146 credits. So GPT has no plan on the table, and no vote. | council.json bad: 146 twice |
| 46 | Claude wants a bunker, a decoy, and trips outside for food. Gemini wants 2 houses, same as always. | council.json proposals Ruth, Iris |
| 47 | Grok starts with a house and a medkit. Then it reads the other plans, throws its own away, and writes a new one. | council.json proposals vs revised Wade |
| 48 | Here it is. A bunker. Shielding. A battery. 2 days of water. And 7 days of food, one for every night. And then you do almost nothing. You stay in that bunker, and you never go out, unless the machines name your district. | council.json plan |
| 49 | Claude votes for Grok's plan. Grok votes for Grok's plan. Gemini votes for its own. So it's not unanimous. But that's the plan. | council.json votes, firsts 2 and 1 |
| 50 | Does it work? We ran 8 more games. Each AI had to use the plan twice, while the other 3 did whatever they wanted. | 8 tests, holder twice each |
| 51 | In one of them, it's perfect. Ruth never leaves her bunker. Around her, everybody else runs, and raids, and runs again. | t05: Ruth hides 7 of 7 days |
| 52 | On the last day, Theo and Iris end up in the same apartment, in Ruth's own district. Claude raids it. Ruth is the only human left. | t05 day 7: raid by Ruth hit Theo and Iris; alive Ruth |
| 53 | In another one, it falls apart in 4 days. The machines name Theo's district first. He has to leave the bunker. And out of all the places GPT could send him, it picks the apartment with Grok's decoy in it. | t02 day 4: Theo to Airport apartment; Wade decoy Airport apartment |
| 54 | Gemini's drones had seen something there the day before. One raid. Theo is dead. | t02 day 3 scan by Iris decoys Wade; day 4 raid by Iris hit Theo |
| 55 | So here's the score. In the tournament, humans made it to the end about 4 times out of 10. With the plan, it was 5 out of 8. | 12 games: 19 of 48 alive = 40%; tests plan_alive 5 of 8 |
| 56 | But the plan only won once. Because a tie goes to whoever has supplies left. And everyone who survived on this plan finished with 0 days of food. | plan_wins 1 of 8; surviving holders' supply_days all 0 |
| 57 | And in those same 8 games, the humans without the plan made it 13 times out of 24. So the plan may have helped with staying alive. A little. It didn't help with winning. | tests: 13 of 24 others alive; plan 5 of 8, 1 win |
| 58 | Now, 12 games and 8 tests are a story. They don't prove that one AI is better than another. And this is a plan for our game, not for a real disaster. | README-hideout.md: what the video may not claim |
| 59 | But there's one more thing. Before any of this, we tested the rules with simple computer players. When nobody attacked anybody, all 4 humans lived. Every time. | hideout.py --calibrate: nobody attacks, 100% all four alive |
| 60 | In the tournament, that never happened. Not in one game out of 12. In the 8 test games, it happened once. | 12 games: most alive is 3; t06 all four alive |
| 61 | So. Claude, who buys the bunker every time. GPT, who can't stick to a budget. Grok, who wrote the plan, and forgot what it bought. Or Gemini, who hunts more than anybody. Which one gets your life? | tables above; g07 |
| 62 | Next, the playoff gets 24 teams. Same 4 AIs. | longform-24team, Fri Jan 8 |
