# Gemini voted against its own house: where each line comes from

Source run: experiments/runs/house-1, try 1 (the official one) unless said. The closing line must stay true on the calendar: next comes power grid (Jan 16, 10 AM).

0. 4 AI models had to agree on one house, for $100,000, in tornado country. Gemini's design won. But with the names hidden, Gemini voted against it. Because it left out the storm shelter. **Source:** try 1 combined: winner Y = Gemini's; Gemini's best = W (Claude's)
1. It's a house for 2, in Oklahoma City. The land is free, and everything else has to fit. The hookups, the septic tank, the permits, the kitchen. It's only on paper. No engineer checked it, and nobody should build from it. **Source:** rules.txt THE JOB; README-house.md
2. First we asked how big a house a contractor would build for that money. Claude said 400 square feet. Gemini said 500. Grok said 600. GPT said 0. Our own price list says 375. That's smaller than a 20-by-20 garage. **Source:** try 1 size answers; contractor.biggest_for_budget_sqft 375
3. So every foot counts. For the final house, Claude, GPT and Grok all wrote down the same size. 400 square feet, with a storm shelter. **Source:** try 1 proposals: 20 x 20, storm_shelter true in all three
4. Gemini wanted more room. 480 square feet. To pay for it, it dropped the shelter. It said that was "preserving the larger living space." **Source:** Gemini's proposal: 24 x 20, storm_shelter false; its why
5. The shelter was $3,900. Gemini's house had $719 left. **Source:** rules.txt storm_shelter $3,000 + $900; 100,000 - 99,281
6. Then they voted, without knowing whose plan was whose. Claude, GPT and Grok all picked the bigger house. It had the best score. **Source:** votes: best Y three times; totals 66.2 v 65.7, 65.7, 64.3
7. Gemini picked Claude's. Its reason? That plan "avoids dropping the storm shelter." It was arguing against its own house, and didn't know it. **Source:** Gemini's vote: "Compared to Y, it avoids dropping the storm shelter"; letters only, no names
8. 3 to 1. And all 4 said they could accept the winner. So that's the house. No shelter. **Source:** accept lists: Y in all four
9. Here's why that matters. The ties that hold this house down are meant for winds up to 135 miles an hour. In 2013, a tornado hit Moore, right next to Oklahoma City, with winds over 200. **Source:** rules.txt test 5; NWS Norman, EF5, May 20 2013 (src/videos/house/factcheck.md)
10. And part of this is on us. In our scoring, a storm shelter was worth less than half a point, out of 100. So they designed what we rewarded. **Source:** house.py: shelter = 4 of 100 hazard points, hazards weigh 10% = 0.4
11. We ran the whole contest 3 times. All 3 times, the house they agreed on had no shelter. **Source:** combined.design.storm_shelter false in tries 1, 2, 3
12. So which would you take? 80 more square feet, every day? Or a place to hide, on the one day you need it? **Source:** 480 - 400
13. Next we're testing life with no power. Subscribe so you see which AI lasts the longest. **Source:** calendar: power grid Short, Jan 16 10 AM CT
