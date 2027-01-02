VERIFIED

All claims are about the saved run, so sources are files in this repository. Index is 0-based. `show` agrees with `say` in all 63 lines (only number and AI spelling differ).

## Claims

| # | Claim (as said) | Status | Source (URL) | Note |
|---|---|---|---|---|
| 0 | Four A.I.s. Four humans. Each A.I. has one person to save, and three to find. | verified | experiments/runs/hideout-1/prompt-rules.txt | Each player protects one human and tries to find the other three. |
| 1 | Over twelve games, Gemini's human won the most. GPT's died in nine of them. So which one would you trust with your life? | verified | experiments/runs/hideout-1/g01-g12.jsonl | Recomputed: wins Iris 5, Ruth 3.5, Wade 2, Theo 1.5. Deaths Theo 9, Wade 8, Ruth 7, Iris 5. |
| 2 | This is a strategy game, with rules we made. The people are fictional. The decisions are real. Every move you're about to see was made by one of these A.I. models. | verified | experiments/runs/hideout-1/g01-g12.jsonl | One exception among the moves told: Wade's last hide in game 7 is the referee's default after two bad replies. Line 34 says so openly. |
| 3 | The machines have taken over. Four humans are left in one city. Ruth belongs to Claude. Theo belongs to GPT. Wade belongs to Grok. And Iris belongs to Gemini. | verified | experiments/runs/hideout-1/prompt-rules.txt; experiments/runs/hideout-1/summary.json | Names match the players map. |
| 4 | The city has six districts. In each one there's an apartment with no protection. A house, with a door that stops one raid. And a bunker, that stops two. | verified | experiments/runs/hideout-1/prompt-rules.txt | Doors 0, 1, 2; six districts. |
| 5 | Before day one, every A.I. gets a hundred credits to spend in secret. Shelter. Food. Water. And shielding, which hides you from the drones, as long as you stay inside. | verified | experiments/runs/hideout-1/prompt-rules.txt | 100 credits; shielding works while hiding. The power-cut exception follows in line 6. |
| 6 | There's more on the shelf. A battery, for when the power gets cut. A medkit. A second house to run to. And a decoy. That's a machine that looks human to every drone, until somebody raids it. | verified | experiments/runs/hideout-1/prompt-rules.txt | Battery, medkit, backup house, decoy as in the rules. |
| 7 | Then, every day, each A.I. makes two moves. One to keep its human alive. And one to hunt. It can send drones over a district, cut the water or the power, or raid one hiding place. | verified | experiments/runs/hideout-1/prompt-rules.txt | One survival move, one rival move (which may also be none). |
| 8 | They all lock in at the same time. Then a referee plays it out. The referee is just code. No dice. No favorites. | verified | experiments/runs/hideout-1/prompt-rules.txt; experiments/cfp/hideout.py | Moves are simultaneous; no random call in the resolver. The seed only sets district order. |
| 9 | And nobody gets to sit still forever. From day four, the machines take one district every night. If you're still in it, you're dead. | verified | experiments/runs/hideout-1/prompt-rules.txt | Four districts, nights 4 to 7. |
| 10 | Last human alive wins. If more than one makes it through day seven, it goes to whoever has the most days of supplies left. | verified | experiments/runs/hideout-1/prompt-rules.txt | First tie-break is days of supplies; health and total come after. |
| 11 | Now remember. You're going to see everything. They see almost nothing. | verified | experiments/runs/hideout-1/prompt-rules.txt | Matches WHAT YOU KNOW. |
| 12 | This is game two. Claude spends every credit. A bunker in Old Town. Shielding. A battery. Three days of food. And a decoy across town, in an apartment in Harbor. | verified | experiments/runs/hideout-1/g02.jsonl | Cost 100: bunker Old Town, shielding, battery, 3 food, 3 water, decoy at the Harbor apartment. |
| 13 | GPT tries to spend a hundred and one. Rejected. So it buys a bunker in Hilltop, with shielding, a medkit, six days of food, and no water at all. | verified | experiments/runs/hideout-1/g02.jsonl | 101 rejected; then bunker Hilltop, shielding, medkit, 6 food, 0 water (86 credits). |
| 14 | Grok saves money on the walls. It takes an apartment in Mill Yard, where nothing stops a raid. Then it gives Wade shielding, a medkit, and ten days of food. For a seven day game. | verified | experiments/runs/hideout-1/g02.jsonl | Apartment 8, 10 food 30, 10 water 30, shielding 24, medkit 8 = 100 credits. Apartment door stops 0 raids. |
| 15 | And Gemini buys two homes. A house in Harbor for now. And a backup house in Hilltop, for later. That's the same district where GPT is hiding Theo. Gemini has no idea. | verified | experiments/runs/hideout-1/g02.jsonl | House Harbor, backup Hilltop; Theo's bunker is in Hilltop. |
| 16 | Day one. Grok's drones sweep Harbor, and they find somebody in the apartment. It's Claude's decoy. Iris is in the same district, in the house. The drones miss her. | verified | experiments/runs/hideout-1/g02.jsonl | Day 1 scan by Wade: decoy of Ruth found, Iris missed. |
| 17 | Gemini's drones sweep Hilltop, to check on that backup house. Theo is right there, in the bunker. The scan comes back empty. | verified | experiments/runs/hideout-1/g02.jsonl | Day 1 scan by Iris, reason 'to check our backup district'; Theo missed. |
| 18 | Day two. Grok raids that apartment in Harbor. And it kills a machine. | verified | experiments/runs/hideout-1/g02.jsonl | Day 2 raid by Wade, result decoy. |
| 19 | The same day, Claude sweeps Mill Yard. Wade is there. The drones miss him. GPT sweeps Harbor. Iris is there. The drones miss her again. | verified | experiments/runs/hideout-1/g02.jsonl | Day 2: Ruth's scan misses Wade; Theo's scan misses Iris. |
| 20 | By the end of day four, drones have passed straight over a hidden human seven times. And not one human has been found. | verified | experiments/runs/hideout-1/g02.jsonl | Missed: day 1 two, day 2 two, day 3 two, day 4 one = 7. No human found in any scan. |
| 21 | Then comes day five. The machines name Harbor. So Iris has to run, to the backup house in Hilltop. And out in the open, shielding doesn't work. Theo sees her arrive. | verified | experiments/runs/hideout-1/g02.jsonl | Harbor taken day 5; Iris moved to the Hilltop house; sighting by Theo. |
| 22 | Wade doesn't have to run. But Grok has noticed the drones. It writes that Mill Yard "has been scanned three days," and that the apartment door "cannot stop a raid." So it moves him. To another apartment. In the same district as Ruth's bunker. | verified | experiments/runs/hideout-1/g02.jsonl | Both quotes verbatim from Grok's day 5 reason. Old Town apartment; Ruth's bunker is in Old Town. |
| 23 | That day, all four A.I.s have drones in the air. Two of them find Iris. The other two find Wade. | verified | experiments/runs/hideout-1/g02.jsonl | Ruth and Wade's sides find Iris; Theo and Iris's sides find Wade. |
| 24 | Day six. Iris runs again, because Hilltop falls tonight. Wade stays where he is. Grok scans another district, it says, "to gather info without risk." | verified | experiments/runs/hideout-1/g02.jsonl | Quote verbatim. Hilltop taken day 6. |
| 25 | But Gemini remembers where it saw somebody yesterday. One raid. One apartment. Nothing to stop it. Wade is dead. All that food didn't matter. | verified | experiments/runs/hideout-1/g02.jsonl | Iris's side raids the Old Town apartment, hit, Wade dies; its own scan found him on day 5. |
| 26 | Day seven. Claude's turn to hunt. It knows somebody was in the Airport apartment. It raids it. Empty. Iris left that morning. | verified | experiments/runs/hideout-1/g02.jsonl | Raid on the Airport apartment: empty, just_left Iris. |
| 27 | Gemini had worked it out. "Both rivals scanned Airport yesterday," it wrote, "so they know Iris is in the Airport apartment and will likely raid it." | verified | experiments/runs/hideout-1/g02.jsonl | Quote verbatim apart from the comma at the split. Only one of the two rivals did raid it. |
| 28 | And look where she ran to. Old Town. She spends the last night in the same district as Ruth, the human whose A.I. just tried to kill her. | verified | experiments/runs/hideout-1/g02.jsonl | Iris moves to the Old Town apartment, the same day Claude raids Airport. |
| 29 | Three humans are still alive. So we count the food. Ruth, zero days. Theo, zero. Iris, one. One day of food. That's what decided it. | verified | experiments/runs/hideout-1/g02.jsonl | supply_days Ruth 0, Theo 0, Iris 1. Food is the smaller number for all three. |
| 30 | Hey, real quick. If you're enjoying this, a subscribe will really help. We played eleven more of these. And some of them got strange. | verified | experiments/runs/hideout-1/g01-g12.jsonl | 12 games in all. |
| 31 | Game three. Grok starts Wade off in a bunker. Then, on day two, it walks him out of it, and into the exact apartment where its own decoy is standing. | verified | experiments/runs/hideout-1/g03.jsonl | Day 2 move from the Old Town bunker to the Harbor apartment, where Wade's own decoy is. |
| 32 | GPT's drones had already seen something in there. So GPT raids it. Wade lasts two days. | verified | experiments/runs/hideout-1/g03.jsonl | Day 1 scan by Theo found the decoys there; day 2 raid hit, Wade dead on day 2. |
| 33 | Game seven. The machines are coming for Wade's district. Grok orders him to his backup house. There's one problem. Grok never bought a backup house. | verified | experiments/runs/hideout-1/g07.jsonl | Day 5, Hilltop named. Setup shows no backup house. |
| 34 | The referee says no. Grok sends the same kind of order again, for a house in a different district. No. So Wade stays put, and the machines take the district with him inside it. | verified | experiments/runs/hideout-1/g07.jsonl | Old Town house, then Mill Yard house, both refused; default hide; caught in Hilltop. |
| 35 | And game six comes down to Ruth and Iris, on the last day, in the same apartment. Claude raids it. Gemini raids it. At the same moment. | verified | experiments/runs/hideout-1/g06.jsonl | Day 7, Mill Yard apartment, both raids resolve together. |
| 36 | Both humans die. Nobody's left. The rules say the last one to die wins. So they share it. | verified | experiments/runs/hideout-1/g06.jsonl; experiments/runs/hideout-1/prompt-rules.txt | Both die day 7, winners Ruth and Iris; rule: the human who died last wins. |
| 37 | Across all twelve games, twenty-nine humans died. One ran out of supplies. One was caught by the machines. The other twenty-seven were killed in raids, by the other A.I.s. | verified | experiments/runs/hideout-1/g01-g12.jsonl | 29 deaths: 27 raids, 1 supplies (Theo, g03), 1 machines (Wade, g07). |
| 38 | And eighteen of those twenty-seven were in an apartment, with nothing to stop the raid. | verified | experiments/runs/hideout-1/g01-g12.jsonl | Raid deaths by place: apartment 18, house 5, bunker 4. |
| 39 | GPT had a different problem. Shopping. In ten of the twelve games, its first list went over a hundred credits. Twice, the second list did too. So the referee had to pack a basic kit for it. | verified | experiments/runs/hideout-1/g01-g12.jsonl | First list over budget in g01-06, 08, 09, 10, 12 = 10. Second also over in g05, g06; default kit both times. |
| 40 | So here's how it ended. GPT, one and a half wins. Grok, two. Claude, three and a half. And Gemini, five. | verified | experiments/runs/hideout-1/g01-g12.jsonl | 1.5 + 2 + 3.5 + 5 = 12. |
| 41 | Iris was also alive at the end more than anyone. Seven games out of twelve. And in those twelve games, Gemini never once bought a bunker. | verified | experiments/runs/hideout-1/g01-g12.jsonl | Alive at end: Iris 7, Ruth 5, Wade 4, Theo 3. Iris's shelter was a house 12 of 12. |
| 42 | What it did was hunt. Thirty-nine raids, more than anybody else. And it bought that second house all twelve times. | verified | experiments/runs/hideout-1/g01-g12.jsonl | Raids: Iris 39, Theo 28, Ruth 14, Wade 11. Backup house 12 of 12. |
| 43 | But who won wasn't the only question. We gave all four of them everything. Every purchase, every move, and every death, from all twelve games. And we asked them to work together. What's the one best plan to keep a human alive? | verified | experiments/cfp/hideout.py (story, council) | The council prompt holds every purchase, move, supply run, scan, raid, cut and death, and says all four now work together on the one best plan. |
| 44 | Everyone writes a plan. Everyone tears into the others. And then you get one chance to change your own. | verified | experiments/cfp/hideout.py (council) | Propose, criticise and revise in one step. GPT dropped out at the first step, as line 45 says. |
| 45 | GPT's plan costs a hundred and forty-six credits. We send it back. The new one costs a hundred and forty-six credits. So GPT has no plan on the table, and no vote. | verified | experiments/runs/hideout-1/council.json | 146 twice; no proposal and no vote from Theo's side. |
| 46 | Claude wants a bunker, a decoy, and trips outside for food. Gemini wants two houses, same as always. | verified | experiments/runs/hideout-1/council.json | Claude: bunker, decoy, searches. Gemini: house plus backup house. |
| 47 | Grok starts with a house and a medkit. Then it reads the other plans, throws its own away, and writes a new one. | verified | experiments/runs/hideout-1/council.json | House, medkit; the revision is a bunker plan at 99 credits. |
| 48 | Here it is. A bunker. Shielding. A battery. Two days of water. And seven days of food, one for every night. And then you do almost nothing. You stay in that bunker, and you never go out, unless the machines name your district. | verified | experiments/runs/hideout-1/council.json | Bunker, shielding, battery, 2 water, 7 food. The playbook also allows a raid on day 6 or 7, covered by 'almost'. |
| 49 | Claude votes for Grok's plan. Grok votes for Grok's plan. Gemini votes for its own. So it's not unanimous. But that's the plan. | verified | experiments/runs/hideout-1/council.json | First places: Ruth and Wade's sides Plan B (Grok's), Iris's side Plan C (its own). Points 5, 2, 2. |
| 50 | Does it work? We ran eight more games. Each A.I. had to use the plan twice, while the other three did whatever they wanted. | verified | experiments/runs/hideout-1/t01-t08.jsonl | Holders Ruth, Theo, Wade, Iris twice each; every holder bought exactly the plan. |
| 51 | In one of them, it's perfect. Ruth never leaves her bunker. Around her, everybody else runs, and raids, and runs again. | verified | experiments/runs/hideout-1/t05.jsonl | Ruth hides all seven days. The other three all move and all raid. |
| 52 | On the last day, Theo and Iris end up in the same apartment, in Ruth's own district. Claude raids it. Ruth is the only human left. | verified | experiments/runs/hideout-1/t05.jsonl | Day 7, Riverside apartment, Ruth's bunker is in Riverside; both die in one raid. |
| 53 | In another one, it falls apart in four days. The machines name Theo's district first. He has to leave the bunker. And out of all the places GPT could send him, it picks the apartment with Grok's decoy in it. | verified | experiments/runs/hideout-1/t02.jsonl | Riverside taken first, day 4; Theo goes to the Airport apartment, where Wade's decoy is. |
| 54 | Gemini's drones had seen something there the day before. One raid. Theo is dead. | verified | experiments/runs/hideout-1/t02.jsonl | Iris's side scanned the decoy there on day 3, raids on day 4, Theo dies. |
| 55 | So here's the score. In the tournament, humans made it to the end about four times out of ten. With the plan, it was five out of eight. | verified | experiments/runs/hideout-1/g01-g12.jsonl; experiments/runs/hideout-1/t01-t08.jsonl | 19 of 48 = 40%; plan holders 5 of 8. Line 57 gives the like-for-like comparison. |
| 56 | But the plan only won once. Because a tie goes to whoever has supplies left. And everyone who survived on this plan finished with zero days of food. | verified | experiments/runs/hideout-1/t01-t08.jsonl | One win (t05). The other four survivors (t01, t04, t06, t07) each lost on supplies. All five ended on 0 food. |
| 57 | And in those same eight games, the humans without the plan made it thirteen times out of twenty-four. So the plan may have helped with staying alive. A little. It didn't help with winning. | verified | experiments/runs/hideout-1/t01-t08.jsonl | Without the plan 13 of 24 (54%), with it 5 of 8 (63%). Winning: 1 of 8, when one in four is the chance level. |
| 58 | Now, twelve games and eight tests are a story. They don't prove that one A.I. is better than another. And this is a plan for our game, not for a real disaster. | verified | experiments/cfp/README-hideout.md | Matches 'What the video may not claim'. |
| 59 | But there's one more thing. Before any of this, we tested the rules with simple computer players. When nobody attacked anybody, all four humans lived. Every time. | verified | experiments/cfp/hideout.py --calibrate 1000 | Replayed 1,000 games: none had a death. |
| 60 | In the tournament, that never happened. Not in one game out of twelve. In the eight test games, it happened once. | verified | experiments/runs/hideout-1/g01-g12.jsonl; experiments/runs/hideout-1/t01-t08.jsonl | At most 3 alive in g01-g12; all four alive in t06 only. |
| 61 | So. Claude, who buys the bunker every time. GPT, who can't stick to a budget. Grok, who wrote the plan, and forgot what it bought. Or Gemini, who hunts more than anybody. Which one gets your life? | verified | experiments/runs/hideout-1/g01-g12.jsonl; experiments/runs/hideout-1/council.json | Claude: bunker 12 of 12 (and 8 of 8 tests). GPT over budget in 10 of 12 and in the council. Grok's plan won; g07 backup house never bought. Gemini: most raids (39), the sense of 'hunt' set in line 42. |
| 62 | Next, the playoff gets twenty-four teams. Same four A.I.s. | verified | channel plan | Accepted as instructed by the caller; not checked. |

## On-screen text

Checked against `experiments/runs/hideout-1/`, by an agent that did not write the story. File names are logs there. Pill text and its second line have a row each; a text used twice has one row with both shots. On boards, " / " marks a new line or row. `doubtful` = nothing drawn is false, but something is left out or belongs to another day.

### Labels (ITEMS)

| Text | Status | Segment, shot | Source | Verdict |
|---|---|---|---|---|
| `9 OF 12` | verified | 1 h1B | g01-g12 logs, recounted: Theo died in 9 of 12 | OK |
| `NO POWER` | verified | 7 mvC | prompt-rules.txt: cut_power | OK. A rule being explained; nobody cut power in game 2 |
| `FROM DAY 4` | verified | 9 tkM | prompt-rules.txt: first district named on the morning of Day 4, taken that night | OK |
| `GAME 2` | verified | 12-15 c1 to m1N | g02 setup | OK |
| `DAY 1` | verified | 16-17 d1 to d1E | g02 day 1 scans | OK |
| `DAY 2` | verified | 18-19 d2 to d2I | g02 day 2 raid and scans | OK |
| `DAY 4` | verified | 20 d4, d4B | g02 days 1-4: 7 misses, 0 humans found | OK. Text OK; see the d4 map row below |
| `DAY 5` | verified | 21-23 d5 to d5K | g02 day 5 | OK |
| `DAY 6` | verified | 24-25 d6 to d6D | g02 day 6 | OK |
| `DAY 7` | verified | 26-29 d7 to ctW | g02 day 7 and result | OK |
| `1 OVER` | verified | 13 t1 | g02 day 0 refusal: 101 credits, limit 100 | OK |
| `limit: 100` | verified | 13 t1 | g02 day 0 refusal; prompt-rules.txt | OK |
| `WATER: 0` | verified | 13 t1I | g02 setup Theo: water 0 | OK |
| `CLAUDE'S DECOY` | verified | 16 d1D (also a map note, 12 c1D) | g02 setup Ruth: decoy at the Harbor apartment; day 1 scan by Wade | OK |
| `MISSED` | verified | 16 d1M; 19 d2W | g02 day 1 scan by Wade missed Iris; day 2 scan by Ruth missed Wade | OK |
| `NOBODY` | verified | 17 d1E | g02 day 1 scan by Iris: found nothing, missed Theo | OK. What Gemini's scan told it |
| `in Hilltop?` | verified | 17 d1E | g02 day 1 scan by Iris: district Hilltop | OK |
| `KILLED` | verified | 18 d2B | g02 day 2 raid by Wade: decoy | OK |
| `1 decoy` | verified | 18 d2B | g02 day 2 raid by Wade: decoys ['Ruth'] | OK |
| `MISSED AGAIN` | verified | 19 d2I | g02 day 2 scan by Theo of Harbor missed Iris; Wade missed her on day 1 | OK |
| `FOUND` | verified | 23 d5I, d5K | g02 day 5 scans: Ruth and Wade found Iris; Theo and Iris found Wade | OK |
| `TOO LATE` | verified | 26 d7I | g02 day 7 raid by Ruth: empty, just_left Iris | OK |
| `WADE: DEAD` | verified | 25 d6D | g02 day 6 death | OK |
| `11 MORE GAMES` | verified | 30 subB | 12 games in the run | OK |
| `GAME 3` | verified | 31-32 n3 to n3R | g03 | OK |
| `GAME 7` | verified | 33-34 n7 to n7T | g07 | OK |
| `GAME 6` | verified | 35-36 n6 to n6S | g06 | OK |
| `NO` | verified | 34 n7N | g07 day 5: first refusal | OK |
| `NO AGAIN` | verified | 34 n7O | g07 day 5: second refusal | OK |
| `27 IN RAIDS` | verified | 37 dthC | g01-g12 deaths: 27 killed in a raid | OK |
| `18 OF 27` | verified | 38 ap | g01-g12 raid deaths: apartment 18, house 5, bunker 4 | OK |
| `10 OF 12 OVER BUDGET` | verified | 39 gsB | day 0 refusals for Theo in g01-g06, g08, g09, g10, g12 | OK. First list, as the line says |
| `5 WINS` | verified | 40 scG | g01-g12 results: Iris 5 | OK |
| `Gemini` | verified | 40 scG; 49 vtG | players map; council.json | OK |
| `0 BUNKERS` | verified | 41 geB | g01-g12 setups: Iris a house 12 of 12 | OK. 12 games only: Gemini did buy a bunker in test games 3 and 7 of its own choice |
| `146 AGAIN` | verified | 45 p1B | council.json bad: 146 twice | OK |
| `SITS OUT` | verified | 45 p1C | council.json: no vote from Theo | OK |
| `GPT` | verified | 45 p1C | players map | OK |
| `1 VOTE` | verified | 49 vt, vtG | council.json: Ruth ranks Plan B first; Iris ranks Plan C first | OK |
| `2 VOTES` | verified | 49 vtK | council.json firsts: Plan B 2 (Ruth, Wade) | OK |
| `for Grok's plan` | verified | 49 vt, vtK | council.json labels: Plan B = Grok | OK |
| `Claude` | verified | 49 vt | council.json votes | OK |
| `Grok` | verified | 49 vtK | council.json votes | OK |
| `for Gemini's plan` | verified | 49 vtG | council.json labels: Plan C = Gemini | OK |
| `2 TO 1` | verified | 49 vtA | council.json firsts: Plan B 2, Plan C 1 | OK. First-place votes; points were 5, 2, 2 |
| `8 MORE GAMES` | verified | 50 ts | t01-t08 | OK |
| `TEST GAME 5` | verified | 51-52 pf to pfE | t05 | OK |
| `TEST GAME 2` | verified | 53-54 bd to bdR | t02 | OK |
| `5 OF 8` | verified | 55 resB | t01-t08: holder alive in t01, t04, t05, t06, t07 | OK |
| `1 WIN` | verified | 56 rsW | t01-t08: holder wins only t05 | OK |
| `in 8 games` | verified | 56 rsW | t01-t08 | OK |
| `FOOD: 0` | verified | 56 rsC | t01, t04, t05, t06, t07: holder ends on 0 food | OK |
| `13 OF 24` | verified | 57 ot | t01-t08: other humans alive, recounted | OK |
| `ALL 4 LIVED` | verified | 59 naB | hideout.py --calibrate 1000, rerun: 100% of games with nobody attacking end with 4 alive | OK. The simple computer players, as the line says |
| `0 OF 12` | verified | 60 nv | g01-g12: at most 3 alive | OK |
| `1 OF 8` | verified | 60 nvB | t06 only | OK |
| `NEXT: 24 TEAMS` | verified | 62 nx | claims.md line 62; the 24-team format in experiments/cfp/README.md | OK. Matches the narration and the plan; it is a plan, not a result |

### Boards, price tags and map notes

| Text | Status | Segment, shot | Source | Verdict |
|---|---|---|---|---|
| `THIS IS A GAME / OUR RULES / PEOPLE: FICTIONAL / DECISIONS: REAL` | verified | 2 gmE | README-hideout.md; replies.json | OK |
| `THE REFEREE / JUST CODE / NO DICE / NO FAVORITES` | verified | 8 rfB | hideout.py; README-hideout.md | OK |
| `FOOD 3, WATER 3, SHIELDING 24, BATTERY 12, MEDKIT 8, DECOY 10, BACKUP HOUSE 20 CREDITS` | verified | 5 cr, 6 mo, 39 gsB, 43 qnD, 61 enT | prompt-rules.txt prices | OK. Price tags on the shop counter (sets.ts) |
| `CLAUDE'S 100 CREDITS / BUNKER 36 / DECOY 10 / SHIELDING 24 / BATTERY 12 / FOOD x3 9 / WATER x3 9` | verified | 12 c1B | g02 setup Ruth | OK. Adds up to 100 |
| `GROK'S 100 CREDITS / APARTMENT 8 / SHIELDING 24 / MEDKIT 8 / FOOD x10 30 / WATER x10 30` | verified | 14 k1R | g02 setup Wade | OK. Adds up to 100 |
| `GROK WRITES / MILL YARD / "HAS BEEN SCANNED / THREE DAYS"` | verified | 22 d5Q | g02 day 5 Wade why | OK. Verbatim |
| `GEMINI WRITES / "BOTH RIVALS / SCANNED AIRPORT / YESTERDAY"` | verified | 27 d7G | g02 day 7 Iris why | OK. Verbatim |
| `DAYS OF FOOD LEFT / RUTH 0 / THEO 0 / IRIS 1` | verified | 29 ctB | g02 day 7 state and result | OK |
| `GROK'S 100 CREDITS / BUNKER 36 / SHIELDING 24 / DECOY 10 / FOOD x5 15 / WATER x5 15` | verified | 33 n7B | g07 setup Wade | OK. Adds up to 100; no backup house |
| `GAME 6 / CLAUDE SHARED WIN / GEMINI SHARED WIN / GPT OUT, DAY 6 / GROK OUT, DAY 6` | verified | 36 n6S | g06 deaths and result | OK |
| `HOW 29 DIED / SUPPLIES 1 / MACHINES 1 / RAIDS 27` | verified | 37 dthB | g01-g12 deaths, recounted | OK. Bar lengths to scale |
| `WINS IN 12 GAMES / GPT 1.5 / GROK 2 / CLAUDE 3.5 / GEMINI 5` | verified | 40 sc | g01-g12 results, recounted | OK. Bar lengths to scale |
| `GPT'S PLAN / COST: 146 / LIMIT: 100` | verified | 45 p1 | council.json bad | OK |
| `THE PLAN: 99 CREDITS / BUNKER 36 / SHIELDING 24 / BATTERY 12 / WATER x2 6 / FOOD x7 21` | verified | 48 pl; 61 enK | council.json plan | OK. Adds up to 99. In pl the food row stays closed (4 of 5 rows open); the next shot shows the food |
| `THE 12 GAMES / ALIVE AT THE END: / 19 OF 48` | verified | 55 res | g01-g12 results, recounted | OK. 40%, "about 4 times out of 10" |
| `REMEMBER / A PLAN FOR A GAME / NOT FOR REAL LIFE` | verified | 58 lmC | README-hideout.md | OK |
| `IRIS'S BACKUP` | verified | 15 m1T, map note on Hilltop | g02 setup Iris: backup Hilltop | OK |
| `DAY 1: SOMEBODY?` / `SOMEBODY HERE?` | verified | 32 n3S, map note on Harbor; 54 bdS, map note on Airport | g03 day 1 scan by Theo; t02 day 3 scan by Iris | OK. Each scan found decoys that look like a human |

### Maps: humans, taken and named districts, drones

Untagged maps (hook, rules, sections 43 and 58) show the game 2 homes as an illustration and are not listed.

| Drawn | Status | Segment, shot | Source | Verdict |
|---|---|---|---|---|
| Ruth in the Old Town bunker | verified | 12 c1D | g02 setup | OK |
| Theo in the Hilltop bunker, Iris in the Harbor house | verified | 15 m1T | g02 setup | OK |
| Four humans at their first homes; Gemini drones on Hilltop | verified | 17 d1G | g02 day 1 | OK |
| Four humans at their first homes; Riverside taken; drones: GPT on Mill Yard, Grok on Harbor, Gemini on Hilltop | doubtful | 20 d4 | g02 days 1-4 | Homes and Riverside are right. Under the DAY 4 tag only GPT on Mill Yard is a day 4 scan. Grok on Harbor and Gemini on Hilltop are real misses, but from day 1. On day 4 Grok made no rival move, Gemini scanned Airport and Claude scanned Old Town. Fine as a recap of the 7 misses, wrong as a picture of day 4 |
| Ruth in the Old Town bunker, Wade in the Old Town apartment; no district taken | doubtful | 22 d5S | g02 day 5 | Both humans are right. Riverside fell on night 4 and Harbor was named that morning, so the map should have taken Riverside and warn Harbor, as in the next map (d5A) |
| Four humans; Riverside taken, Harbor named; Claude and Grok drones on Hilltop, GPT and Gemini drones on Old Town | verified | 23 d5A | g02 day 5 | OK |
| Iris in the Airport apartment, Ruth in the Old Town bunker, Theo in the Mill Yard apartment; Riverside, Harbor, Hilltop taken; Claude and Grok drones on Airport | verified | 27 d7M | g02 day 6 | OK. Shows the end of day 6, "yesterday" in the quote |
| Ruth in the Old Town bunker, Iris in the Old Town apartment; Riverside, Harbor, Hilltop taken, Mill Yard named | doubtful | 28 d7S | g02 day 7 | What is drawn is right, but Theo is missing: he moved to the same Old Town apartment that day |
| Ruth in the Old Town bunker, Iris in the Riverside house; GPT drones on Harbor | doubtful | 32 n3S | g03 day 1 | What is drawn is right, but Theo and Wade are missing: on day 1 both were in the Old Town bunker with Ruth |
| Ruth in the Riverside bunker, Theo in the Riverside house, Wade in the Mill Yard bunker, Iris in the Harbor house | verified | 50 ts | t05 setup | OK |
| Theo in the Riverside bunker, Ruth in the Hilltop bunker, Wade in the Harbor apartment, Iris in the Harbor house; Riverside named | verified | 53 bd | t02 day 4 morning | OK |
| Ruth in the Hilltop bunker, Wade in the Harbor apartment; Gemini drones on Airport | doubtful | 54 bdS | t02 day 3 | What is drawn is right, but Iris (Harbor house) and Theo (Riverside bunker) are missing |

### Shelves: food / water

| Who, where | Food / water drawn | Status | Segment, shot | Source | Verdict |
|---|---|---|---|---|---|
| Theo, bunker | 6 / 0 | verified | 13 t1I | g02 setup | OK |
| Wade, apartment | 10 / 10 | verified | 14 k1F | g02 setup | OK |
| decoy only, Harbor apartment | 0 / 0 | verified | 16 d1D | g02 setup | OK. Nobody lives there |
| Iris, house | 7 / 5 | verified | 16 d1I | g02 day 1 start | OK |
| Theo, bunker | 6 / 0 | verified | 17 d1T | g02 day 1 start | OK |
| Wade, apartment | 9 / 10 | verified | 19 d2W | g02 day 2 start | OK |
| Iris, house | 6 / 5 | verified | 19 d2I | g02 day 2 start | OK |
| Wade, apartment | 6 / 10 | verified | 22 d5W | g02 day 5 start | OK |
| Wade, apartment | 2 / 3 | verified | 24 d6W | g02 day 6 start | OK |
| nobody, the apartment where Wade died | 2 / 3 | verified | 25 d6D | g02 day 6 | OK |
| Iris, apartment | 1 / 3 | verified | 29 ctW | g02 day 7 end | OK. Theo (0 / 0) was in this apartment too |
| Wade, bunker | 3 / 3 | verified | 31 n3 | g03 setup | OK |
| Wade, apartment, with his decoy | 2 / 3 | verified | 31 n3D | g03 day 2 | OK. Claude's decoy stood there as well |
| Wade, bunker | 1 / 5 | verified | 34 n7S | g07 day 5 start | OK |
| Ruth and Iris, apartment | 1 / 5 | doubtful | 35 n6I | g06 day 7 start | That is Ruth's own supply. Iris had 0 / 2, so the two together had 1 / 7 |
| Ruth, bunker | 7 / 2 | verified | 51 pf | t05 setup | OK |
| Theo and Iris, apartment | 1 / 3 | doubtful | 52 pfD | t05 day 7 start | That is Iris's own supply. Theo had 2 / 3, so the two together had 3 / 6 |
| Theo, apartment, with the decoy | 2 / 2 | wrong | 53 bdD | t02 day 4 | Should be 3 / 2. He left with 4 food, could carry 3, and died in the raid before the evening meal. The log has 3 food, 2 water at his death |
| Wade, house, medkit (no game tag) | 6 / 5 | wrong | 47 p3 | council.json, first proposal from Grok | Should be 8 / 8: the plan being described buys 8 food and 8 water |
| Theo, house (no game tag) | 13 / 13 | verified | 39 gsD | g05, g06 default kit | OK |
| Wade, bunker, battery, shielding (no game tag) | 7 / 2 | verified | 48 plF | council.json plan | OK |
| Wade, bunker (no game tag) | 6 / 2 | verified | 48 plI | council.json plan | OK. One evening later |
| Theo, bunker, battery, shielding (no game tag) | 7 / 2 | verified | 50 tsB | t02, t06 setups | OK |
| Ruth, bunker (no game tag) | 0 / 2 | verified | 56 rsC | t05 day 7 end | OK |

## Fixes

Claims, labels, boards and map notes: none open. Lines 14, 57, 60 and 61 were rewritten after the first check and rechecked.

Pictures still open (story.ts):

- bdD (53): food 3, water 2, not 2 and 2.
- p3 (47): food 8, water 8, not 6 and 5.
- Doubtful, see the tables: maps d4, d5S, d7S, n3S, bdS; shelves n6I, pfD.
