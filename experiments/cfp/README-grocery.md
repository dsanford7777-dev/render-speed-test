# Four AIs feed a family of four on $500 (AIRunsEverything long-form, planned for Sun Jan 31 2027)

Four AIs get the same price sheet, family and checks. Each picks foods, dishes, a 30-day calendar and shopping days. `grocery.py`, not the AI, writes the
shopping list and the receipt and checks the nutrition. **It is a contest on paper. Nobody cooked it and no dietitian checked it.**

## Rules (written Dec 31 2026, before any paid run; do not change after it)

- **Winner**: lowest total that passes every check: food in full packs, driving at the 2027 IRS rate (76.5 cents a mile), $65 if the plan uses Costco.
  Three tries; the middle total is official. A try without a passing plan counts as worst, so an AI needs two passing tries. Under $500 = bonus point.
- **Five plans per try.** After each one the AI gets our receipt and the list of problems. Its cheapest passing plan counts.
- **Checks**: each person's calories, protein, fiber, calcium and iron against published daily recommendations, by month and by week; no food over 20% of
  calories; 400 g of fruit and vegetables a person a day (World Health Organization figure, potatoes not counted). We split each dish between the people in the
  fairest way within 60 to 150% of an even share, so a plan fails only if no fair split works.
- **Spoilage and leftovers**: food past its days is thrown out and bought again; leftovers are good for 3 days. You pay for full packs.
- **Sales**: sale prices hold for 4 packs a trip (our own cautious limit; the real ones are not in the data). Every plan is also priced without the known sales.
- **Also shown**: trips, miles, cooking hours (the AI's own estimate), different dinners, most repeated dinner, food left over.
- **Menu vote**: all four AIs read the menus without names or costs and say which one they would serve. Reported apart from the winner.
- Dropped from the first design: item wish lists, delivery fees and coupons in store apps, because we have no checked prices for them.

## Prices

| Mark | What it is | Where from |
|---|---|---|
| shelf | One real shelf price in Mountain View, photographed July to December 2026 | Open Prices, Open Food Facts contributors, Open Database License |
| ad | Average advertised price, supermarkets in Arizona, California, Nevada and Utah | USDA weekly retail reports: produce Dec 18, chicken and pork Dec 21, dairy Dec 25, eggs Nov 16, beef Oct 19 2026 |
| avg | Average price, November 2026 | Bureau of Labor Statistics, West if published, else U.S. |

Nutrition comes from package labels (Open Food Facts). Bone and peel losses, weights of bunches and heads, and days food keeps are our estimates.
Miles are straight lines from the city's center times 1.3.

**Say in the video**: which prices are real shelf prices and which are averages; they are from different weeks, so nobody could buy this exact cart on one day.
Say "meets the published targets", never healthy or safe. Compare with the USDA Thrifty Food Plan for the same family.

## Before the paid run

1. The family is a DRAFT (`draft_family` in `grocery.json`); the run refuses to start until it is settled. Change it in `make_prices.py`, set the flag to false.
2. `python3 experiments/cfp/grocery.py --gate` passes. It includes our own test plan: **$441.58** for the draft family (no optimizing), $512.40 without sales. So $500 is possible but not free.
3. `python3 experiments/cfp/build_pack.py experiments/cfp/grocery-mv`, then `bracket.json`: name grocery-1, format grocery, season grocery-mv, tries 3, kie_wait_minutes 20.
