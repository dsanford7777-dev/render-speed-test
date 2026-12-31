VERIFIED

## Claims

| # | Claim (as said) | Status | Source | Note |
|---|---|---|---|---|
| 0 | We gave four A.I. models a hundred thousand dollars each to design a house in Oklahoma City. Grok won. Then all four had to agree on one house. And in tornado country, they left out the storm shelter. | verified | experiments/runs/house-1/summary.json, tries 1 to 3; experiments/runs/house-1/rules.txt | Budget is $100,000 per house. Grok 65.7 is the top score of official try 1. Agreed house has storm_shelter false. |
| 1 | The money has to cover everything. Permits. Power. Water. A septic tank. The kitchen. The land is free, and it still barely works. | verified | experiments/runs/house-1/rules.txt | Fixed costs, kitchen and septic are all in the bill; land is excluded. The contractor's 400 sq ft house is over $100,000. |
| 2 | Now, the honest part. These houses only exist on paper. No engineer has checked them, and nobody should build from them. The prices are mostly from published cost guides. Where we couldn't find one, we made an estimate. | verified | experiments/cfp/house-2027/house.json; experiments/cfp/README-house.md | By my count 70 priced items point to a published source and 18 are marked est, so "mostly" is fair. |
| 3 | The house is for Mark and Dana Bennett. We made them up. Their twins, Maya and Luke, are seventeen, and about to move out. So this is a house for two. | verified | The script itself; experiments/runs/house-1/rules.txt | Openly invented family. The designers were told "two adults". |
| 4 | They own a flat lot at the edge of the city. There's power and water at the road. No sewer. No gas. Before anybody buys a single wall, the hookups, the septic tank, permits, plans, insurance and dirt work cost twenty-three thousand dollars. | verified | experiments/cfp/house-2027/house.json, "fixed"; experiments/runs/house-1/rules.txt | Second check, after the line was changed. Power $5,750, water $3,500, septic $6,950, permits $1,000, plans $1,800, insurance $800 and clearing, grading and trash $3,000 add up to $22,800. The only fixed item not named is a $275 gravel driveway; the total is $23,075. Both round to $23,000. The 5 percent for surprises is not in it. |
| 5 | So we started with a simple question. What would a normal contractor build you for a hundred thousand dollars? | verified | experiments/cfp/house.py size_prompt | This is the first question asked. |
| 6 | Claude said four hundred square feet. Gemini said five hundred. Grok said six hundred. And GPT said zero. | verified | experiments/runs/house-1/calls.jsonl, try 1, stage size | Claude 400, Gemini 500, Grok 600, GPT 0. |
| 7 | Its words: "a normal contractor could not deliver a move-in-ready new house." We ran the whole contest three times, and GPT said zero all three times. | verified | experiments/runs/house-1/calls.jsonl, stage size | Quote is verbatim from GPT's first try 1 answer. It gave 0 in all three tries, each time it was asked. |
| 8 | Our price list says three hundred and seventy-five. That's smaller than a twenty-by-twenty garage. | verified | experiments/runs/house-1/summary.json, contractor | biggest_for_budget_sqft is 375; 20 x 20 is 400. |
| 9 | Our rules ask for at least four hundred. So here's the contractor's house. One bedroom. One bath. No help from the owners. A hundred and one thousand, nine hundred and thirty-nine dollars. It's over budget before the contest even starts. | verified | experiments/runs/house-1/summary.json, contractor; experiments/runs/house-1/rules.txt | 400 sq ft, $101,939, no owner hours, one bedroom, one bath. |
| 10 | That's the house to beat. And the A.I.s get something the contractor didn't. Mark and Dana can help. | verified | experiments/runs/house-1/rules.txt | The contractor's house has owner_manages false and no owner tasks. |
| 11 | They can paint. Lay floors. Hang drywall. Put in cabinets. Up to a thousand hours, and we assume they take twice as long as a pro. The foundation, the main wiring, the pipes and the roof are off limits. Those get hired out. | verified | experiments/runs/house-1/rules.txt | Limit 1,000 hours; 2 owner hours for each professional hour; hired-only list matches. |
| 12 | Then there's the menu. Fifteen kinds of walls. Plain wood. Concrete. Shipping containers. Straw. Mud. A dome. Even a 3-D printed house. | verified | experiments/cfp/house-2027/house.json | 15 wall types; cob is the mud wall. |
| 13 | Our program adds up the bill. A building simulator, from the U.S. Department of Energy, runs the weather. And every house gets a score out of a hundred. Cost, upkeep and how long it lasts count the most. | verified | https://www.energy.gov/eere/buildings/articles/energyplus ; experiments/cfp/house_energy.py ; experiments/runs/house-1/rules.txt | DOE page calls EnergyPlus "DOE's open-source whole-building energy modeling" engine. Construction, maintenance and durability weigh 20 each, the most. |
| 14 | So which wild idea did they pick? None of them. | verified | experiments/runs/house-1/summary.json, try 1 | Only modular and 2x6 wood walls were chosen. |
| 15 | Three of the four picked the same thing. A house built in a factory, and delivered to the lot. Gemini went with plain wood walls. | verified | experiments/runs/house-1/summary.json, try 1 | Claude, GPT and Grok: modular. Gemini: stud_2x6. |
| 16 | In three full runs, nobody ever turned in straw, or mud, or a dome, or a shipping container. On our price list, the factory house comes with the wiring, the pipes, the kitchen cabinets and the floors. It's boring. And it's cheap. | verified | experiments/runs/house-1/calls.jsonl, every design answer; experiments/runs/house-1/rules.txt | I read the walls field of every design, correction and proposal in all three tries: only modular and stud_2x6 appear. Second check: my own count over all 93 calls finds only modular (42 answers) and stud_2x6 (13). |
| 17 | Here are the first drafts. GPT goes small and cheap. Four hundred square feet, for eighty-seven thousand, seven hundred. | verified | experiments/runs/house-1/summary.json, try 1 | 400 sq ft, $87,659. |
| 18 | Claude goes a little bigger. Four hundred and eighty square feet, ninety-three thousand dollars, and a wood stove, in case the power goes out. | verified | experiments/runs/house-1/summary.json, try 1 | 480 sq ft, $93,033, wood_stove true; Claude's reason names a winter power failure. |
| 19 | Grok puts solar panels on the roof. Four hundred square feet, ninety-six thousand, eight hundred. The lowest power bill of the group. | verified | experiments/runs/house-1/summary.json, try 1 | 400 sq ft, $96,773, 3 kW solar; bill $372, against $649, $677 and $688. |
| 20 | And Gemini wants the biggest house. Its first try drew the kitchen and the living room as one room, and our program wants the kitchen marked on its own. Its second try cost more than a hundred and ten thousand dollars. Both got sent back. | verified | experiments/runs/house-1/calls.jsonl, try 1, Gemini design-1 to design-3 | First answer had one room "Living and Kitchen" and was refused for lack of a kitchen. Second was priced at $110,540. |
| 21 | The third one fits. Five hundred and seventy-six square feet, because Mark and Dana do the siding, the drywall, the cabinets, and more. Seven hundred hours. If they both work eight-hour days, that's every weekend for five months. | verified | experiments/runs/house-1/summary.json, try 1 | 576 sq ft, $97,392, 701 hours, which include 200 hours of running the job. 701 / 32 hours a weekend is 21.9 weekends, about 5 months. Hiring the tasks out would cost about $113,000. Second check: 701 hours confirmed; without the owners' work the same house is $113,170 before a builder's fee, so the size does depend on it. |
| 22 | Then we try to break them. Thirty days at a hundred and five degrees. That's worse than anything Oklahoma City has on record. With the air conditioning on, all four stay under eighty. | verified | https://www.weather.gov/oun/climate-okc-heatwave ; experiments/runs/house-1/summary.json, try 1 | NWS Norman: longest run of 105 F days in Oklahoma City is 7 (2011 and 2012), most in one year is 21 (2011). Hottest inside: 78.1 to 79.1 F. |
| 23 | Then a week of deep cold. Twelve below at night. Gemini's house slips below sixty-two degrees. Its heater is too small. | verified | experiments/runs/house-1/summary.json, try 1 | Gemini's first design: 61.6 F with the 12,000 BTU unit; same house with 18,000 BTU holds 66.9 F. |
| 24 | And then we cut the power, for that whole frozen week. Claude's house has the stove. As long as somebody keeps it lit, it stays at sixty-six. The other three drop to the thirties, or worse. | verified | experiments/runs/house-1/summary.json, try 1 | First designs: Claude 66.3, Grok 35.4, GPT 32.5, Gemini 27.5 F. |
| 25 | Now they read each other's plans, with the names taken off, and go after the weak spots. Claude calls GPT's cold house "a real safety failure." | verified | experiments/runs/house-1/calls.jsonl, try 1, Claude attack | Verbatim: "the worst cold-outage result of the three and a real safety failure". Houses were shown by letter only. |
| 26 | Claude also goes after Grok's solar panels. They save power every month. But Claude adds up the price, plus a new set after twenty-five years, and says, "The bill savings do not cover that." | verified | experiments/runs/house-1/calls.jsonl, try 1, Claude attack | Verbatim. "That" is $7,680 up front plus $8,832 of replacement on a 25-year life. |
| 27 | Everybody gets one correction. Grok pulls the solar panels off, and buys a wood stove. GPT buys a wood stove. | verified | experiments/runs/house-1/summary.json, try 1 | Grok: solar 3 to 0 kW, stove added. GPT: stove added. |
| 28 | Gemini gets some strange advice. GPT tells it to swap the heat pump for a stove. But the heat pump is also the air conditioner. In Oklahoma. Gemini says no, and buys a bigger one. | verified | experiments/runs/house-1/calls.jsonl, try 1, GPT attack and Gemini correction | GPT advised "replacing the 12,000-BTU mini-split with a wood stove". Gemini refused because it would remove air conditioning, and bought the 18,000 BTU unit. |
| 29 | That fixes the cold week. It doesn't fix the blackout. With the power out, Gemini's house still falls below freezing. | verified | experiments/runs/house-1/summary.json, try 1 | Cold week 66.9 F; outage low 27.5 F. |
| 30 | Claude ties its house down for stronger wind. Then it looks at a storm shelter, and turns it down, because it "would push the price past" a hundred thousand dollars. | verified | experiments/runs/house-1/calls.jsonl, try 1, Claude correct-1 | Verbatim part of "would push the price past $100,000". Tornado connections added, 115 to 135 mph. |
| 31 | And one test beat all of them. A week with no power, in that heat. Every house spends more than a hundred of those hundred and sixty-eight hours at a heat index of ninety or more. Nobody solved it. | verified | experiments/runs/house-1/summary.json, try 1 | Final designs: 117, 122, 127 and 133 of 168 hours. |
| 32 | Hey, real quick. If you like watching A.I.s pick apart each other's homework, subscribe. It really helps. | verified | None needed | No factual claim. |
| 33 | Okay. The final scores. The contractor's house, fifty-eight. Gemini, sixty-three. GPT, sixty-four. Claude, sixty-five. | verified | experiments/runs/house-1/summary.json, try 1 | 58.3, 63.3, 64.3, 64.9. |
| 34 | And Grok wins, with not quite sixty-six. Twenty feet by twenty feet. A bedroom, a bath, a kitchen, a living room. A wood stove and a storm shelter. Ninety-four thousand, four hundred and eighty-four dollars. | verified | experiments/runs/house-1/summary.json, try 1 | 65.7; 20 x 20 ft; stove and shelter; $94,484; four rooms as named. |
| 35 | But look how close that is. And when we ran it all again, GPT won the second time, and Claude won the third. So don't pick an architect from this. | verified | experiments/runs/house-1/summary.json, tries 1 to 3 | Try 2 winner GPT (65.7), try 3 winner Claude (65.1). |
| 36 | In that second run, Grok didn't even finish. It couldn't draw a floor plan where the rooms fit. Four tries. Disqualified. | verified | experiments/runs/house-1/summary.json, try 2 | Four answers, all refused for rooms that overlap or fall outside the floor. |
| 37 | And there's a catch in every one of these houses. They only fit the budget because Mark and Dana run the job themselves. The hiring. The scheduling. The inspections. We counted two hundred hours for that. | verified | experiments/runs/house-1/summary.json, try 1; experiments/runs/house-1/rules.txt | With the 15 percent builder's fee every final design is over $100,000. manage_hours is 200. Second check: adding only the 15 percent fee gives $107,449, $108,657, $111,093 and $113,510. |
| 38 | Hand the same job to a contractor, and Grok's house costs almost a hundred and nine thousand dollars. All four go over. | verified | experiments/runs/house-1/summary.json, try 1 | contractor_price: GPT $107,449, Grok $108,657, Claude $111,094, Gemini $131,654. |
| 39 | Now, fast forward fifty years. Power bills. New heat pumps. New water heaters. Paint. The contractor's house costs two hundred and twenty-four thousand dollars, in today's money. | verified | experiments/runs/house-1/summary.json, contractor | $223,932 for price, power and repairs over 50 years at constant prices. |
| 40 | Grok's costs two hundred and ten thousand. So after fifty years, the winner saves you fourteen thousand dollars. That leaves out insurance, property tax, water and firewood. | verified | experiments/runs/house-1/summary.json, contractor and try 1; experiments/cfp/house.py ("own" in measure, and upkeep); experiments/cfp/README-house.md | Second check, after the line was changed. $223,932 minus $210,032 is $13,900. The 50-year figure is only the cash price, 50 years of electricity, and replacements, repainting and septic pumping. Home insurance, property tax, water bills and firewood are in none of these. The price does hold the one-time $800 insurance while building and the $3,500 water connection, for both houses. The owners' 200 unpaid hours (line 37) are not in the figure either. |
| 41 | And the cheapest house to own in that whole run? It's one that doesn't exist anymore. GPT's first draft. A hundred and ninety-nine thousand. Then it bought the stove. | verified | experiments/runs/house-1/summary.json, try 1 | $199,497 is the lowest 50-year cost of all first designs, finals and proposals in try 1. Second check: confirmed against all eight contest designs, the four proposals and the contractor's house. |
| 42 | The stove adds twelve thousand dollars over fifty years, and GPT's score actually went down a hair. That's the price of not freezing in a blackout. You tell me if it's worth it. | verified | experiments/runs/house-1/summary.json, try 1 | $211,597 minus $199,497 is $12,100. Score 64.4 to 64.3. Fuel for the stove is not priced. |
| 43 | Last round. No more competing. Each A.I. takes the best ideas from all four houses, and designs one that everybody could live with. Then they vote. No names on the ballots. | verified | experiments/cfp/house.py combine_prompt and vote_prompt | Matches the instructions; proposals carry letters only. |
| 44 | Claude, GPT and Grok all come back with four hundred square feet, a wood stove, and a storm shelter. | verified | experiments/runs/house-1/summary.json, try 1 | All three proposals: 400 sq ft, stove and shelter. |
| 45 | Gemini does something else. It makes the house eighty square feet bigger. And to pay for it, it drops the shelter. It says that keeps the cost under the limit "while preserving the larger living space." | verified | experiments/runs/house-1/calls.jsonl, try 1, Gemini propose-1 and propose-2 | 480 against 400 sq ft. With the shelter it cost $103,376 and was refused; without it $99,281. Quote is verbatim. Second check: $103,376 less the shelter ($3,900 plus 5 percent) is $99,281, and the quote is verbatim. |
| 46 | The vote. Claude picks Gemini's house. GPT picks Gemini's house. Grok picks Gemini's house. | verified | experiments/runs/house-1/calls.jsonl, try 1, vote-1 | All three name Y, Gemini's proposal, as best. |
| 47 | And Gemini picks Claude's. Nobody told it which one was its own. Its reason? Claude's house "avoids dropping the storm shelter." | verified | experiments/runs/house-1/calls.jsonl, try 1, vote-1 | Gemini names W, Claude's proposal. The prompt says only "One of them is yours". Quote is verbatim. |
| 48 | But all four said they could accept Gemini's house. So that's the deal. One vote, and they agree. | verified | experiments/runs/house-1/calls.jsonl, try 1, vote-1 | Y is in all four accept lists, in the first vote. |
| 49 | Here it is. Twenty-four feet by twenty. Four hundred and eighty square feet. The living room and the kitchen share one side. The bedroom, the bath and a laundry room share the other. | verified | experiments/runs/house-1/summary.json, try 1, combined design | 24 x 20 ft. Living and kitchen on the north side; bedroom, bath, hall and laundry on the south side. |
| 50 | It's built in a factory, and set on a foundation that lifts the floor eighteen inches off the ground. There's a heat pump, a wood stove, and a machine that brings in fresh air. | verified | experiments/runs/house-1/summary.json, try 1, combined design; experiments/runs/house-1/rules.txt | modular, stem_slab (floor 18 in. above ground), minisplit_12k, wood stove, fresh_air_machine. |
| 51 | The price is ninety-nine thousand, two hundred and eighty-one dollars. They have seven hundred and nineteen dollars left. And it scores sixty-six point two, better than any of the four on their own. | verified | experiments/runs/house-1/summary.json, try 1, combined report | $99,281, $719 left, 66.2. Best single design in try 1 was 65.8 (Grok's first). |
| 52 | Its power costs six hundred and fifty-nine dollars a year. The contractor's house costs about a thousand. | verified | experiments/runs/house-1/summary.json, try 1 | $659 and $1,006. |
| 53 | But over fifty years, it saves you one thousand, three hundred dollars. Total. After fifty years, it's basically a tie. | verified | experiments/runs/house-1/summary.json, try 1 | $223,932 minus $222,583 is $1,349. |
| 54 | So what did all that work get them? Eighty more square feet than the contractor's. And a house that stays at sixty-six in a winter blackout, instead of falling below twenty-four. | verified | experiments/runs/house-1/summary.json, try 1 | 480 against 400 sq ft; 66.5 F against 23.5 F as the outage lows. |
| 55 | What it doesn't have is a place to hide. Its ties are meant for winds up to a hundred and thirty-five miles an hour. In twenty thirteen, a tornado hit Moore, right next to Oklahoma City, with winds over two hundred. | verified | https://www.weather.gov/oun/tornadodata-city-ok-moore ; https://www.weather.gov/oun/efscale ; https://www.wunderground.com/blog/JeffMasters/moore-tornado-an-ef5-2-billion-damage-estimate-3rd-costliest-torna.html ; https://www.greateroklahomacity.com/communities/communities/moore/ ; experiments/runs/house-1/rules.txt | NWS lists it as EF5 on May 20, 2013, and EF5 means gusts over 200 mph. Weather Underground reports the NWS survey's 200 to 210 mph. This is an estimate from damage. Moore is "immediately south of Oklahoma City". |
| 56 | On our price list, a shelter is thirty-nine hundred dollars. They had seven hundred and nineteen. | verified | experiments/runs/house-1/rules.txt; experiments/runs/house-1/summary.json, try 1 | $3,000 plus $900 is $3,900, before the 5 percent for surprises. |
| 57 | And that wasn't a fluke. In all three runs, the four A.I.s agreed on a house. And in all three runs, the house they agreed on had no storm shelter. | verified | experiments/runs/house-1/summary.json, tries 1 to 3 | agreed is true and storm_shelter is false in all three combined houses. |
| 58 | So, can A.I. solve affordable housing? Not like this. The land was free, and a hundred thousand dollars still bought a very small house. They didn't find a magic wall. They found a small box, from a factory, that you manage yourself. | verified | experiments/runs/house-1/summary.json, try 1 | A summary that fits the results: free land, 400 to 576 sq ft finals, and a factory-built agreed house run by the owners. |
| 59 | So it's your hundred thousand dollars. Do you take the extra eighty square feet? Or the storm shelter? | verified | experiments/runs/house-1/summary.json, try 1 | Question to the viewer; the 80 sq ft against shelter trade matches lines 44 and 45. |
| 60 | Next, the A.I.s feed this family on five hundred dollars a month. | verified | None needed | A plan for the next video, not a result. Not checked as a result. |

## On-screen text

| Text | Status | Claim # |
|---|---|---|
| WINNER: GROK | verified | 34 |
| $100,000 LIMIT | verified | 0 |
| NOT BUILDING PLANS | verified | 2 |
| GPT-6.1 TERRA | verified | 6 |
| THE BENNETTS | verified | 3 |
| two adults, 44 and 43 | verified | 3 |
| $1,939 OVER | verified | 9 |
| 1,000 HOURS MAX | verified | 11 |
| MODULAR HOUSE | verified | 15 |
| GPT-6.1 TERRA | verified | 17 |
| CLAUDE HAIKU 5.5 | verified | 18 |
| GROK 4.7 | verified | 19 |
| GEMINI 4 HYDROGEN | verified | 20 |
| GEMINI 4 HYDROGEN | verified | 21 |
| $87,659 | verified | 17 |
| $93,033 | verified | 18 |
| $372 A YEAR | verified | 19 |
| REJECTED TWICE | verified | 20 |
| 701 OWNER HOURS | verified | 21 |
| HOTTEST INSIDE: 79°F | verified | 22 |
| INSIDE: 61.6°F | verified | 23 |
| NO POWER NEEDED | verified | 24 |
| $7,680 OF PANELS | verified | 26 |
| NO MORE SOLAR | verified | 27 |
| 18,000 BTU | verified | 28 |
| NO SHELTER | verified | 30 |
| 65.7 | verified | 34 |
| $94,484 | verified | 34 |
| DISQUALIFIED | verified | 36 |
| 200 HOURS | verified | 37 |
| SAVES $13,900 | verified | 40 |
| $199,497 | verified | 41 |
| +$12,100 | verified | 42 |
| SECRET VOTE | verified | 43 |
| PICKS CLAUDE'S | verified | 47 |
| 4 OUT OF 4 | verified | 48 |
| FLOOR: 18 INCHES UP | verified | 50 |
| $99,281 | verified | 51 |
| $659 A YEAR | verified | 52 |
| $1,006 A YEAR | verified | 52 |
| $1,349 APART | verified | 53 |
| 66.5°F INSIDE | verified | 54 |
| 23.5°F INSIDE | verified | 54 |
| TIES: 135 MPH | verified | 55 |
| MOORE, MAY 20, 2013 | verified | 55 |
| 3 AGREED HOUSES, 0 SHELTERS | verified | 57 |
| 480 SQUARE FEET | verified | 59 |
| ON PAPER | verified | 49 |
| floor plan 24 x 20 ft | verified | 49 |
| BEDROOM 10x12 | verified | 49 |
| BATH 5x8 | verified | 49 |
| HALL 5x4 | verified | 49 |
| LAUNDRY 9x12 | verified | 49 |
| LIVING 12x8 | verified | 49 |
| KITCHEN 12x8 | verified | 49 |
| BEFORE ANY WALLS | verified | 4 |
| HOOKUPS | verified | 4 |
| SEPTIC | verified | 4 |
| PERMITS | verified | 4 |
| PLANS | verified | 4 |
| INSURANCE | verified | 4 |
| DIRT WORK | verified | 4 |
| SQUARE FEET FOR $100,000 | verified | 6 |
| CLAUDE 400 | verified | 6 |
| GEMINI 500 | verified | 6 |
| GROK 600 | verified | 6 |
| GPT 0 | verified | 6 |
| PROS ONLY | verified | 11 |
| FOUNDATION | verified | 11 |
| MAIN WIRING | verified | 11 |
| PIPES | verified | 11 |
| ROOF | verified | 11 |
| THE SCORE, OUT OF 100 | verified | 13 |
| COST 20 | verified | 13 |
| UPKEEP 20 | verified | 13 |
| LASTS 20 | verified | 13 |
| ENERGY 15 | verified | 13 |
| HAZARDS 10 | verified | 13 |
| COMFORT 10 | verified | 13 |
| EASE 5 | verified | 13 |
| INSIDE, NO POWER (°F) | verified | 24 |
| CLAUDE 66.3 | verified | 24 |
| GROK 35.4 | verified | 24 |
| GPT 32.5 | verified | 24 |
| GEMINI 27.5 | verified | 24 |
| HEAT INDEX 90+: HOURS | verified | 31 |
| GEMINI 117 | verified | 31 |
| CLAUDE 122 | verified | 31 |
| GROK 127 | verified | 31 |
| GPT 133 | verified | 31 |
| FINAL SCORES | verified | 33 |
| CONTRACTOR 58.3 | verified | 33 |
| GEMINI 63.3 | verified | 33 |
| GPT 64.3 | verified | 33 |
| CLAUDE 64.9 | verified | 33 |
| GROK ? | verified | 33 |
| WHO WON EACH RUN | verified | 35 |
| RUN 1: GROK | verified | 35 |
| RUN 2: GPT | verified | 35 |
| RUN 3: CLAUDE | verified | 35 |
| RUN 2: GROK'S PLAN | verified | 36 |
| floor plan 22 x 20 ft | verified | 36 |
| LIVING 20x12 | verified | 36 |
| BEDROOM 10x7 | verified | 36 |
| KITCHEN 10x7 | verified | 36 |
| BATH 6x7 | verified | 36 |
| IF A CONTRACTOR DOES IT ALL | verified | 38 |
| GPT $107K | verified | 38 |
| GROK $109K | verified | 38 |
| CLAUDE $111K | verified | 38 |
| GEMINI $132K | verified | 38 |
| GEMINI'S TRADE | verified | 45 |
| +80 SQUARE FEET | verified | 45 |
| NO STORM SHELTER | verified | 45 |
| SCORE | verified | 51 |
| AGREED 66.2 | verified | 51 |
| GROK 65.7 | verified | 51 |
| CLAUDE 64.9 | verified | 51 |
| GPT 64.3 | verified | 51 |
| GEMINI 63.3 | verified | 51 |
| Thermometer to 105 | verified | 22 |
| Thermometer to -12 | verified | 23 |
| Thermometer to 27.5 (shows 28 or 27) | verified | 29 |
| GARAGE: 400 | verified | 8 |
| HOUSE: 375 | verified | 8 |
| $224K | verified | 39 |
| $210K | verified | 40 |
| $223K | verified | 53 |
| $3,900 | verified | 56 |
| $719 | verified | 56 |
| WOOD | verified | 12 |
| CONCRETE | verified | 12 |
| CONTAINER | verified | 12 |
| STRAW | verified | 12 |
| MUD | verified | 12 |
| DOME | verified | 12 |
| 3D-PRINTED | verified | 12 |
| VOTES | verified | 46 |
| CLAUDE HAIKU 5.5 | verified | 33 |
| GPT-6.1 TERRA | verified | 33 |
| GROK 4.7 | verified | 33 |
| GEMINI 4 HYDROGEN | verified | 33 |

## Fixes

None.
