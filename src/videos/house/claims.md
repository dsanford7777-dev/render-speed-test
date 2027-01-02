# The $100,000 house (16:9): where every line comes from

Run on main: `experiments/runs/house-1` (3 tries, try 1 is the official one, 93 calls, $0.68).
Rules the designers read: `rules.txt`. What may not be claimed: `experiments/cfp/README-house.md`.
Check every number: `python3 src/videos/house/check_claims.py`.

| Seg | Line | Source |
|---|---|---|
| 0 | We gave 4 AI models $100,000 each to design a house in Oklahoma City. Grok won. Then all 4 had to agree on one house. And in tornado country, they left out the storm shelter. | try 1 ranking: Grok 65.7; combined house storm_shelter false, accepted by 4 |
| 1 | The money has to cover everything. Permits. Power. Water. A septic tank. The kitchen. The land is free, and it still barely works. | rules.txt THE JOB, HOW THE PRICE IS ADDED UP; the agreed house costs $99,281 |
| 2 | Now, the honest part. These houses only exist on paper. No engineer has checked them, and nobody should build from them. The prices are mostly from published cost guides. Where we couldn't find one, we made an estimate. | README-house.md; house.json: items marked est |
| 3 | The house is for Mark and Dana Bennett. We made them up. Their twins, Maya and Luke, are 17, and about to move out. So this is a house for 2. | invented family; the AIs were told: two adults |
| 4 | They own a flat lot at the edge of the city. There's power and water at the road. No sewer. No gas. Before anybody buys a single wall, the hookups, the septic tank, permits, plans, insurance and dirt work cost $23,000. | fixed costs: $23,075 before the 5% for surprises |
| 5 | So we started with a simple question. What would a normal contractor build you for $100,000? | size prompt |
| 6 | Claude said 400 square feet. Gemini said 500. Grok said 600. And GPT said 0. | try 1 size answers |
| 7 | Its words: "a normal contractor could not deliver a move-in-ready new house." We ran the whole contest 3 times, and GPT said 0 all 3 times. | calls.jsonl GPT size, try 1 (part of a sentence); zero in tries 1, 2, 3 |
| 8 | Our price list says 375. That's smaller than a 20-by-20 garage. | contractor biggest_for_budget_sqft 375; 20 x 20 = 400 |
| 9 | Our rules ask for at least 400. So here's the contractor's house. 1 bedroom. 1 bath. No help from the owners. $101,939. It's over budget before the contest even starts. | contractor design: 400 sq ft, $101,939, 0 owner hours, bedroom, bath, kitchen, living |
| 10 | That's the house to beat. And the AIs get something the contractor didn't. Mark and Dana can help. | rules.txt WHO DOES THE WORK |
| 11 | They can paint. Lay floors. Hang drywall. Put in cabinets. Up to 1,000 hours, and we assume they take twice as long as a pro. The foundation, the main wiring, the pipes and the roof are off limits. Those get hired out. | rules.txt owner tasks |
| 12 | Then there's the menu. 15 kinds of walls. Plain wood. Concrete. Shipping containers. Straw. Mud. A dome. Even a 3D-printed house. | rules.txt WALLS: 15 entries; cob = clay, sand and straw |
| 13 | Our program adds up the bill. A building simulator, from the U.S. Department of Energy, runs the weather. And every house gets a score out of 100. Cost, upkeep and how long it lasts count the most. | EnergyPlus 24.1.0; weights 20/20/20/15/10/10/5 |
| 14 | So which wild idea did they pick? None of them. | walls in every reply of the run: modular or stud_2x6 only |
| 15 | 3 of the 4 picked the same thing. A house built in a factory, and delivered to the lot. Gemini went with plain wood walls. | try 1 first designs: modular x3, Gemini stud_2x6 |
| 16 | In 3 full runs, nobody ever turned in straw, or mud, or a dome, or a shipping container. On our price list, the factory house comes with the wiring, the pipes, the kitchen cabinets and the floors. It's boring. And it's cheap. | 55 replies with a wall choice: modular 42, stud_2x6 13; rules.txt modular |
| 17 | Here are the first drafts. GPT goes small and cheap. 400 square feet, for $87,700. | GPT first: 400 sq ft, $87,659 |
| 18 | Claude goes a little bigger. 480 square feet, $93,000, and a wood stove, in case the power goes out. | Claude first: 480 sq ft, $93,033, wood stove |
| 19 | Grok puts solar panels on the roof. 400 square feet, $96,800. The lowest power bill of the group. | Grok first: 3 kW, $96,773, bill $372 v 649, 677, 688 |
| 20 | And Gemini wants the biggest house. Its first try drew the kitchen and the living room as one room, and our program wants the kitchen marked on its own. Its second try cost more than $110,000. Both got sent back. | Gemini try 1: answers 1 (kitchen of at least 30 sq ft required) and 2 ($110,540) |
| 21 | The 3rd one fits. 576 square feet, because Mark and Dana do the siding, the drywall, the cabinets, and more. 700 hours. If they both work 8-hour days, that's every weekend for 5 months. | Gemini first: 576 sq ft, 701 h; 701 / 32 h a weekend = 22 weekends; owner_tasks |
| 22 | Then we try to break them. 30 days at 105 degrees. That's worse than anything Oklahoma City has on record. With the air conditioning on, all 4 stay under 80. | heat_month max_f 78.1 to 79.1; record 7 days in a row at 105 or more (2011, 2012), see factcheck.md |
| 23 | Then a week of deep cold. 12 below at night. Gemini's house slips below 62 degrees. Its heater is too small. | Gemini first: cold_week min 61.6 F, target 65 |
| 24 | And then we cut the power, for that whole frozen week. Claude's house has the stove. As long as somebody keeps it lit, it stays at 66. The other 3 drop to the 30s, or worse. | outage_cold min_f, first drafts: Claude 66.3, GPT 32.5, Grok 35.4, Gemini 27.5 |
| 25 | Now they read each other's plans, with the names taken off, and go after the weak spots. Claude calls GPT's cold house "a real safety failure." | Claude attack on GPT, try 1 (part) |
| 26 | Claude also goes after Grok's solar panels. They save power every month. But Claude adds up the price, plus a new set after 25 years, and says, "The bill savings do not cover that." | Claude attack on Grok, try 1 (part) |
| 27 | Everybody gets 1 correction. Grok pulls the solar panels off, and buys a wood stove. GPT buys a wood stove. | final designs: solar 3 to 0, wood_stove true; GPT wood_stove true |
| 28 | Gemini gets some strange advice. GPT tells it to swap the heat pump for a stove. But the heat pump is also the air conditioner. In Oklahoma. Gemini says no, and buys a bigger one. | GPT attack on Gemini: preferably by replacing the 12,000-BTU mini-split with a wood stove; Gemini why; final minisplit_18k |
| 29 | That fixes the cold week. It doesn't fix the blackout. With the power out, Gemini's house still falls below freezing. | Gemini final: cold_week min 66.9; outage_cold min 27.5 |
| 30 | Claude ties its house down for stronger wind. Then it looks at a storm shelter, and turns it down, because it "would push the price past" $100,000. | Claude final: tornado_connections true; why (part): would push the price past $100,000 |
| 31 | And one test beat all of them. A week with no power, in that heat. Every house spends more than 100 of those 168 hours at a heat index of 90 or more. Nobody solved it. | outage_heat unsafe_hours, final: Claude 122, GPT 133, Grok 127, Gemini 117 |
| 32 | Hey, real quick. If you like watching AIs pick apart each other's homework, subscribe. It really helps. | subscribe line |
| 33 | Okay. The final scores. The contractor's house, 58. Gemini, 63. GPT, 64. Claude, 65. | 58.3, 63.3, 64.3, 64.9 |
| 34 | And Grok wins, with not quite 66. 20 feet by 20 feet. A bedroom, a bath, a kitchen, a living room. A wood stove and a storm shelter. $94,484. | Grok final: 65.7, 20 x 20, $94,484, wood_stove, storm_shelter |
| 35 | But look how close that is. And when we ran it all again, GPT won the 2nd time, and Claude won the 3rd. So don't pick an architect from this. | ranking try 2: GPT 65.7; try 3: Claude 65.1; try 1 fixed as the official one before the run |
| 36 | In that 2nd run, Grok didn't even finish. It couldn't draw a floor plan where the rooms fit. 4 tries. Disqualified. | try 2 Grok: 4 answers, rooms overlap or outside the floor |
| 37 | And there's a catch in every one of these houses. They only fit the budget because Mark and Dana run the job themselves. The hiring. The scheduling. The inspections. We counted 200 hours for that. | owner_manages true in all 11 final designs; 200 hours |
| 38 | Hand the same job to a contractor, and Grok's house costs almost $109,000. All 4 go over. | contractor_price: Grok 108,657, GPT 107,449, Claude 111,094, Gemini 131,654 |
| 39 | Now, fast forward 50 years. Power bills. New heat pumps. New water heaters. Paint. The contractor's house costs $224,000, in today's money. | own 50: 223,932 (price + repairs + power, constant prices) |
| 40 | Grok's costs $210,000. So after 50 years, the winner saves you $14,000. That leaves out insurance, property tax, water and firewood. | 210,032; difference 13,900; README limits |
| 41 | And the cheapest house to own in that whole run? It's one that doesn't exist anymore. GPT's first draft. $199,000. Then it bought the stove. | first drafts own 50: GPT 199,497, Grok 202,184, Claude 216,105, Gemini 216,623; finals all higher, combined 222,583 |
| 42 | The stove adds $12,000 over 50 years, and GPT's score actually went down a hair. That's the price of not freezing in a blackout. You tell me if it's worth it. | 211,597 - 199,497 = 12,100 (the only change was the stove); 64.4 to 64.3 |
| 43 | Last round. No more competing. Each AI takes the best ideas from all 4 houses, and designs 1 that everybody could live with. Then they vote. No names on the ballots. | propose and vote prompts; letters W to Z |
| 44 | Claude, GPT and Grok all come back with 400 square feet, a wood stove, and a storm shelter. | proposals try 1 |
| 45 | Gemini does something else. It makes the house 80 square feet bigger. And to pay for it, it drops the shelter. It says that keeps the cost under the limit "while preserving the larger living space." | Gemini proposal why (part): 480 sq ft, storm_shelter false |
| 46 | The vote. Claude picks Gemini's house. GPT picks Gemini's house. Grok picks Gemini's house. | votes try 1: best = Y = Gemini's |
| 47 | And Gemini picks Claude's. Nobody told it which one was its own. Its reason? Claude's house "avoids dropping the storm shelter." | Gemini vote: best W = Claude's; why (part) |
| 48 | But all 4 said they could accept Gemini's house. So that's the deal. 1 vote, and they agree. | accepted_by 4 in the first vote |
| 49 | Here it is. 24 feet by 20. 480 square feet. The living room and the kitchen share one side. The bedroom, the bath and a laundry room share the other. | combined rooms: living 12 x 8 and kitchen 12 x 8 on the north side; bedroom 10 x 12, bath 5 x 8, hall 5 x 4, laundry 9 x 12 on the south side |
| 50 | It's built in a factory, and set on a foundation that lifts the floor 18 inches off the ground. There's a heat pump, a wood stove, and a machine that brings in fresh air. | stem_slab, minisplit_12k, wood_stove, fresh_air_machine |
| 51 | The price is $99,281. They have $719 left. And it scores 66.2, better than any of the 4 on their own. | combined: $99,281, total 66.2; best single 65.8 (Grok's first draft), final 65.7 |
| 52 | Its power costs $659 a year. The contractor's house costs about $1,000. | bill_year 659 v 1,006 |
| 53 | But over 50 years, it saves you $1,300. Total. After 50 years, it's basically a tie. | 223,932 - 222,583 = 1,349 |
| 54 | So what did all that work get them? 80 more square feet than the contractor's. And a house that stays at 66 in a winter blackout, instead of falling below 24. | 480 v 400; outage_cold min 66.5 v 23.5 |
| 55 | What it doesn't have is a place to hide. Its ties are meant for winds up to 135 miles an hour. In 2013, a tornado hit Moore, right next to Oklahoma City, with winds of 200 or more. | wind_mph 135; NWS Norman May 20, 2013: see factcheck.md |
| 56 | On our price list, a shelter is $3,900. They had $719. | storm_shelter $3,000 + $900 |
| 57 | And that wasn't a fluke. In all 3 runs, the 4 AIs agreed on a house. And in all 3 runs, the house they agreed on had no storm shelter. | combined tries 1 to 3: agreed true, storm_shelter false |
| 58 | So, can AI solve affordable housing? Not like this. The land was free, and $100,000 still bought a very small house. They didn't find a magic wall. They found a small box, from a factory, that you manage yourself. | summary of the results |
| 59 | So it's your $100,000. Do you take the extra 80 square feet? Or the storm shelter? | question |
| 60 | Next, the AIs feed this family on $500 a month. | grocery episode, approved for Jan 31, 2027 |
