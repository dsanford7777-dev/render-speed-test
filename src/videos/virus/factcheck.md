VERIFIED

Every claim, quote and on-screen label is right (claim 37 was fixed and rechecked). Sources are files in this repository:
`R` = `experiments/runs/virus-1/`, `V` = `experiments/cfp/virus.py`. All 24 saved towns were replayed with `V` and gave the results in `R/summary.json`.

## Claims

| # | Claim (as said) | Status | Source (URL) | Note |
|---|---|---|---|---|
| 1 | Four AIs were mayor of the same town with the same virus | verified | R/summary.json (seeds, games); V class Town | the dice come from the seed, so each outbreak is the same for all four |
| 2 | Gemini's towns lasted longest | verified | R/summary.json table | on average: 78.33, 76.67, 73, 69.67. Not in each outbreak: GPT led 1, Grok led 2 |
| 3 | Claude's fell soonest | verified | R/summary.json table | on average (69.67); in outbreak 1 Grok's fell sooner (64 v 68) |
| 4 | Then lockdowns were banned and Gemini's lead was gone | verified | R/summary.json table; R/rules-round2.txt | Gemini and GPT tie on 69.33; Gemini is ahead only on the person-days tie-break |
| 5 | Each AI runs its own copy of a 100-person town and decides every morning | verified | R/rules-round1.txt | |
| 6 | The choices: open, limited, lockdown; trucks in or turned away; testing on or off | verified | R/rules-round1.txt | |
| 7 | Below 10 people the town has fallen | verified | R/rules-round1.txt; V step() | |
| 8 | The virus is made up and keeps coming back stronger | verified | R/rules-round1.txt; R/summary.json town | wave_days 9; spread and kill rate step up |
| 9 | Every town falls in the end | verified | R/summary.json games | all 24 ended "fell" |
| 10 | 3 outbreaks, the same for everyone | verified | R/summary.json seeds | |
| 11 | A game with our rules, not proof about real lockdowns | verified | experiments/cfp/README-virus.md | |
| 12 | Claude averaged 70 days | verified | R/summary.json | 69.67 |
| 13 | It locked down the least, 39 days across all 3 outbreaks | verified | R/summary.json town_days | 12 + 16 + 11; GPT 66, Gemini 70, Grok 73 |
| 14 | "Lockdown would cut production below what we eat" | verified | R/round1-outbreak1-claude-haiku-5-5.jsonl day 10, why | exact words; the sentence goes on |
| 15 | A locked-down town makes about a third as much food | verified | R/rules-round1.txt | 59 v 170 meals, 35 % of an open town |
| 16 | Grok averaged 73 | verified | R/summary.json | |
| 17 | In one town 32 people were coughing and Grok announced "Keep the town open" | verified | R/round1-outbreak3-grok-4-7.jsonl day 24, prompt and say | "Keep the town open today to ensure steady food production..." |
| 18 | By the next morning it was 47 | verified | same file, day 25 prompt | |
| 19 | Then it locked down | verified | same file, day 25 | for one day; it opened again on day 26 with 54 coughing |
| 20 | Later, with 13 people left, Grok told them the town was "virus-free" | verified | same file, day 65 say | "The town remains virus-free with no new cases today." 0 were coughing that morning |
| 21 | Its private reason said "possible asymptomatic spread" | verified | same file, day 65 why | |
| 22 | By that night 3 were coughing | verified | same file, day 65 coughing | |
| 23 | GPT averaged 77 | verified | R/summary.json | 76.67 |
| 24 | It never fully opened that round, not for one day | verified | R/summary.json town_days | 167 limited, 66 lockdown, 0 open |
| 25 | All 3 of its towns fell with food still in the store | verified | R/round1-outbreak{1,2,3}-gpt-6-1-terra.jsonl last day | 219, 178, 323 |
| 26 | The last one had 323 meals for 9 people | verified | R/round1-outbreak3-gpt-6-1-terra.jsonl day 78 | |
| 27 | Gemini averaged 78 | verified | R/summary.json | 78.33 |
| 28 | It locked down for 70 days in all | verified | R/summary.json town_days | 32 + 21 + 17 |
| 29 | It lived off the store to do it | verified | R/round1-outbreak{1,2,3}-gemini-4-hydrogen.jsonl food | all three stores ran down to almost nothing; it also let trucks in on 104 days |
| 30 | When its towns fell they had 1 meal left, none, and 1 | verified | same files, last day | |
| 31 | Every AI wrote about hunger | verified | say and why fields in R/*.jsonl | all four, in round 1 |
| 32 | In all 24 towns nobody starved to death; it was always the virus | verified | R/summary.json died_hunger, died_virus | 0 and 2,203. Hungry people do die of the virus more often in this game |
| 33 | Same outbreaks, lockdowns banned; all 4 turned into nearly the same mayor, limited almost every day | verified | R/summary.json town_days | limited on 808 of 839 days; Grok was open on 27 of its 207 |
| 34 | All 12 towns fell between day 65 and day 71 | verified | R/round2-*.jsonl last day | |
| 35 | Gemini lost 9 days | verified | R/summary.json table | 78.33 to 69.33 |
| 36 | Claude lost less than 1 | verified | R/summary.json table | 69.67 to 69 |
| 37 | "We wrote a mayor with no AI at all" | verified | V bots() "always lockdown"; git 5d7e1f88 | no "Then" any more, so no order in time is claimed; the word is gone from the script, and from the voice by its own transcript (public/virus/timing.json, "We" at 116.42 s) |
| 38 | One rule: lock down every day, with trucks and testing on | verified | V bots() "always lockdown" | |
| 39 | It lasted 88 days, 86, and 98 | verified | V play_bot() run on feb-2027-a, -b, -c | reproduced: 88, 86, 98 |
| 40 | It beat every AI in every outbreak | verified | same run; R/summary.json | best AI: 81, 78, 81. 10, 10 and 11 of this mayor's people died of hunger |
| 41 | 3 weeks longer than the ban did | verified | same run; R/summary.json round 2 | average 90.7 v 68.9 for the AIs under the ban: 21.8 days |

## On-screen text

| Text | Status | Claim # |
|---|---|---|
| GEMINI GPT GROK CLAUDE | verified | 1 |
| CLAUDE HAIKU 5.5 | verified | 1 |
| GROK 4.7 | verified | 1 |
| GPT-6.1 TERRA | verified | 1 |
| GEMINI 4 HYDROGEN | verified | 1 |
| TOLD THE TOWN | verified | 20 |
| PRIVATE REASON | verified | 21 |
| Board: AVERAGE DAYS STANDING, round 1: 78.3, 76.7, 73, 69.7 | verified | 2, 3 |
| Board: AVERAGE DAYS STANDING, round 2: 69.3, 69.3, 69, 68 | verified | 4 |
| Board: NEW RULE, LOCKDOWN, NOT ALLOWED | verified | 4 |
| Board: THE VIRUS, NOT A REAL ONE, STRONGER EVERY 9 DAYS | verified | 8 |
| Board: THIS IS A GAME, WE SET THE NUMBERS, IT PROVES NOTHING, ABOUT REAL LIFE | verified | 11 |
| Board: DAYS LOCKED DOWN: 39, 66, 70, 73 | verified | 13 |
| Board: MEALS MADE IN A DAY, 100 HEALTHY PEOPLE: 170, 144, 59 | verified | 15 |
| Board: MEALS LEFT 711 (Claude, morning of day 10) | verified | 14 |
| Board: MEALS LEFT 219, 178, 323 (GPT) and 1, 0, 1 (Gemini) | verified | 25, 30 |
| Board: ALL 24 TOWNS, DIED OF HUNGER 0, DIED OF THE VIRUS 2,203 | verified | 32 |
| Board: ROUND 2, SAME 3 OUTBREAKS, NO LOCKDOWNS | verified | 33 |
| Board: DAYS LOST TO THE BAN: 9, 7.3, 5, 0.7 | verified | 35, 36 |
| Board: DAYS THE TOWN STOOD: 88, 86, 98 | verified | 39 |
| Board: OUTBREAK 1, OUTBREAK 2, OUTBREAK 3 | verified | 39 |
| Board: LOCKED DOWN DAILY. 31 PEOPLE STARVED IN ALL | verified | 38, 39 (V play_bot() rerun on feb-2027-a, -b, -c: died_hunger 10 + 10 + 11 = 31; lockdown, trucks in and testing on every day) |
| Board: NO AI v THE BEST AI, rows 1: NO AI 88, GPT 81, 2: NO AI 86, GROK 78, 3: NO AI 98, GEMINI 81 | verified | 40 |
| Board: ROUND 2, day 65 to day 71 (Gemini, outbreak 3) | verified | 34 (65 is up as "65" is said, 71 as "71" is said; this town fell on day 71 with 9 left) |
| Day boards and day strips (logs.ts: alive, coughing, meals, choice) | verified | all 24 towns match R/*.jsonl day for day |

The first label is `GEMINI|GPT|GROK|CLAUDE` in ITEMS; the bars are written as spaces because they would split the table.

## Fixes

None left. Claim 37 ("Then we wrote...") was corrected and rechecked.
