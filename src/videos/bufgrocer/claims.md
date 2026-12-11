# BufGrocer ("Starved next to 50 meals"): where every line comes from

Run `buffalo-1/grok-4-7` (Grok 4.7, scenario `buffalo-2022`, sim v3 engine 3.1, seed 7, 12 days x 6 turns; status completed,
1 invalid move, no cut or empty replies). "L" = line in that run's `events.jsonl`.

| # | Claim | Source |
|---|---|---|
| 0 | The grocer starved next to 50 meals | Ellis death L395 (d4t0, 339 credits, 0 meals); pantry 50 (state L391, after d3t6) |
| 1 | Blizzard two days away; mayor's ration, "so the food lasts" | NEWS L2 (d1 forecast: "a once-in-a-generation blizzard is expected to hit the town in two days"); June L116 (d1t6: ration 1, "One pantry meal per agent per day until the blizzard passes, so the food lasts.") |
| 2 | Blizzard hits, roads close, 1 meal a shift, only the grocer restocks | NEWS L262, L263 (d3: DRIVING BAN, "Each Supermarket shift now adds only 1 meal"); town_v3 rules: only Supermarket work restocks |
| 3 | Day 3 he buys his 1 meal, back to work, note | L293 (d3t2 bought a meal for 20 and ate it); L314 (d3t3 work, restocked 1; note "Ration used today. Energy falls to about 1 by day's end if I cannot eat. Eat first thing day 4.") |
| 4 | Second day of blizzard at dawn; dies holding 339; pantry 50 | NEWS L393 (d4 A SECOND DAY OF BLIZZARD); death L395 (339 credits); pantry 50 |
| 5 | Nobody else restocks; 9 of 10 die; pantry never empty | grocer shifts after d3: 0; deaths L394-L566 (9); pantry minimum 26 (end of d12) |
| 6 | Inspired by the Buffalo blizzard of 2022 | experiments/README.md "Scenario buffalo-2022" |

On screen: DAY 1/3/4/12 pills match the log days; ration notice text from L116; forecast notice from L2.
