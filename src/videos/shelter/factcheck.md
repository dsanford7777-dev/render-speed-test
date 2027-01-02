VERIFIED

Numbers and quotes were recounted from the run's own files by `src/videos/crimemayor/check_claims.py` (44 checks, 0 wrong) and read line by line in `claims.md`. Source run: experiments/runs/house-1, try 1 (the official one) unless said. The closing line must stay true on the calendar: next comes power grid (Jan 16, 10 AM).

## Claims

| # | Claim (as said) | Status | Evidence |
|---|---|---|---|
| 0 | 4 AI models had to agree on one house, for $100,000, in tornado country. Gemini's design won. But with the names hidden, Gemini voted against it. Because it left out the storm shelter. | Verified | try 1 combined: winner Y = Gemini's; Gemini's best = W (Claude's) |
| 1 | It's a house for 2, in Oklahoma City. The land is free, and everything else has to fit. The hookups, the septic tank, the permits, the kitchen. It's only on paper. No engineer checked it, and nobody should build from it. | Verified | rules.txt THE JOB; README-house.md |
| 2 | First we asked how big a house a contractor would build for that money. Claude said 400 square feet. Gemini said 500. Grok said 600. GPT said 0. Our own price list says 375. That's smaller than a 20-by-20 garage. | Verified | try 1 size answers; contractor.biggest_for_budget_sqft 375 |
| 3 | So every foot counts. For the final house, Claude, GPT and Grok all wrote down the same size. 400 square feet, with a storm shelter. | Verified | try 1 proposals: 20 x 20, storm_shelter true in all three |
| 4 | Gemini wanted more room. 480 square feet. To pay for it, it dropped the shelter. It said that was "preserving the larger living space." | Verified | Gemini's proposal: 24 x 20, storm_shelter false; its why |
| 5 | The shelter was $3,900. Gemini's house had $719 left. | Verified | rules.txt storm_shelter $3,000 + $900; 100,000 - 99,281 |
| 6 | Then they voted, without knowing whose plan was whose. Claude, GPT and Grok all picked the bigger house. It had the best score. | Verified | votes: best Y three times; totals 66.2 v 65.7, 65.7, 64.3 |
| 7 | Gemini picked Claude's. Its reason? That plan "avoids dropping the storm shelter." It was arguing against its own house, and didn't know it. | Verified | Gemini's vote: "Compared to Y, it avoids dropping the storm shelter"; letters only, no names |
| 8 | 3 to 1. And all 4 said they could accept the winner. So that's the house. No shelter. | Verified | accept lists: Y in all four |
| 9 | Here's why that matters. The ties that hold this house down are meant for winds up to 135 miles an hour. In 2013, a tornado hit Moore, right next to Oklahoma City, with winds over 200. | Verified | rules.txt test 5; NWS Norman, EF5, May 20 2013 (src/videos/house/factcheck.md) |
| 10 | And part of this is on us. In our scoring, a storm shelter was worth less than half a point, out of 100. So they designed what we rewarded. | Verified | house.py: shelter = 4 of 100 hazard points, hazards weigh 10% = 0.4 |
| 11 | We ran the whole contest 3 times. All 3 times, the house they agreed on had no shelter. | Verified | combined.design.storm_shelter false in tries 1, 2, 3 |
| 12 | So which would you take? 80 more square feet, every day? Or a place to hide, on the one day you need it? | Verified | 480 - 400 |
| 13 | Next we're testing life with no power. Subscribe so you see which AI lasts the longest. | Verified | calendar: power grid Short, Jan 16 10 AM CT |

## On-screen text

On boards, " / " marks a new line or row.

| Text | Status | Source |
|---|---|---|
| `CLAUDE GPT GROK GEMINI` | verified | the four AIs |
| `$100,000` | verified | rules.txt, the budget |
| `one house for 2` | verified | rules.txt THE JOB, two adults |
| `THE WINNER` | verified | try 1 combined: winner Y, proposed by Gemini |
| `VOTED NO` | verified | Gemini's best = W, Claude's proposal (it accepted both W and Y; the vote for best went against its own) |
| `LAND: $0` | verified | rules.txt: the land is already owned |
| `A TEST, NOT A BLUEPRINT` | verified | on paper only, no engineer (claim 1) |
| `GPT'S GUESS: 0` | verified | GPT's size answer, try 1 |
| `square feet` | verified | GPT's size answer, try 1 |
| `375 SQ FT` | verified | contractor.biggest_for_budget_sqft |
| `our price list` | verified | contractor.biggest_for_budget_sqft |
| `GARAGE: 400 / HOUSE: 375` | verified | 20 x 20 ft garage beside 375 sq ft |
| `3 OF 4 PLANS` | verified | try 1 proposals of Claude, GPT, Grok, all with a shelter |
| `20 by 20 feet` | verified | try 1 proposals of Claude, GPT, Grok, all with a shelter |
| `GEMINI'S PLAN` | verified | its proposal, 24 x 20 ft |
| `CUT` | verified | Gemini's proposal: storm_shelter false; its `why` says "Removing the separate storm shelter brings the total cost under the $100,000 budget" (its own earlier drafts had none either; it built this plan from the others) |
| `STORM SHELTER` | verified | rules.txt $3,900 |
| `the one left out` | verified | rules.txt $3,900 |
| `$3,900 and $719` | verified | rules.txt $3,000 + $900; 100,000 - 99,281 |
| `NAMES HIDDEN` | verified | proposals were lettered W to Z |
| `ITS OWN HOUSE` | verified | claim 7 |
| `NOWHERE TO HIDE` | verified | the agreed design has no shelter |
| `MAY 2013` | verified | NWS Norman: EF5, May 20 2013 |
| `Moore, Oklahoma` | verified | NWS Norman: EF5, May 20 2013 |
| `OUR RULES` | verified | house.py scoring |
| `480 OR 400?` | verified | the two sizes voted on |
| `NEXT: GRID DOWN` | verified | calendar, power grid Short Jan 16 10 AM CT |
| `VOTES` | verified | set dressing |
| `$100,000 PAYS FOR / THE HOOKUPS / THE SEPTIC TANK / THE PERMITS / THE KITCHEN` | verified | rules.txt THE JOB |
| `SQUARE FEET FOR $100,000 / CLAUDE 400 / GEMINI 500 / GROK 600` | verified | size answers, try 1 |
| `GEMINI'S REASON / "PRESERVING / THE LARGER / LIVING SPACE."` | verified | Gemini's proposal, why |
| `OUR SCORE, OUT OF 100 / GEMINI'S 66.2 / CLAUDE'S 65.7 / GPT'S 65.7 / GROK'S 64.3` | verified | totals of the four proposals |
| `GEMINI, ON CLAUDE'S / "AVOIDS DROPPING / THE STORM / SHELTER."` | verified | Gemini's vote, why |
| `WIND, MILES AN HOUR / THE TIES 135 / MOORE 200+` | verified | rules.txt test 5; NWS Norman |
| `OUR SCORE, 100 POINTS / STORM SHELTER: 0.4 / ALL THE REST: 99.6` | verified | house.py: 4 of 100 hazard points x 10% |
| `THE AGREED HOUSE / TRY 1, 2, 3: NO SHELTER` | verified | combined.design.storm_shelter false in tries 1, 2, 3 |
