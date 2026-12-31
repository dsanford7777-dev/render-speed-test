# Four AIs feed a family of four: what each AI reads

Printed by grocery.py from grocery.json. A contest on paper, not advice for a real family.

Shelf prices: Open Prices by Open Food Facts contributors (openfoodfacts.org), Open Database License. Ad prices: USDA weekly retail reports, Southwest region. Averages: Bureau of Labor Statistics.

```
Plan 30 days of food for a family of four for as little money as you can. The cheapest plan that passes every check wins. The target is $500 for the month. A plan that fails a check cannot win. Afterwards all the AIs also vote, without names, on which menu they would really serve, so keep it food a family would eat. This is a contest on paper, not advice for a real family.

THE FAMILY: Mark (44), Dana (43), Maya (17), Luke (17), Mountain View, California. Daily targets, from published U.S. recommendations:
- Mark: 2,600 calories, 56 g protein, 38 g fiber, 1,000 mg calcium, 8 mg iron
- Dana: 2,000 calories, 46 g protein, 25 g fiber, 1,000 mg calcium, 18 mg iron
- Maya: 2,000 calories, 46 g protein, 26 g fiber, 1,300 mg calcium, 15 mg iron
- Luke: 2,800 calories, 52 g protein, 38 g fiber, 1,300 mg calcium, 11 mg iron
- the four together, a day: 9,400 calories, 200 g protein, 127 g fiber, 4,600 mg calcium, 52 mg iron. Aim 10 to 40% above this for protein, fiber, calcium and iron, because the big eaters do not always need the most.

THE CHECKS
1. Over the month each person gets 95 to 105% of their calories and at least 100% of the rest. In every week (days 1-7, 8-14, 15-21, 22-30): 90 to 110% of calories, at least 80% of the rest. We split every dish between the four people in the best fair way.
2. No single food (one code) supplies more than 20% of all calories.
3. At least 400 g of fruit and vegetables a person a day on average, so 1,600 g a day for the family. Potatoes and beans do not count.
4. Every day has a breakfast, a lunch and a dinner. The snack may be empty. School and work lunches come from home.

HOW THE PLAN WORKS
- dishes: at most 40. foods lists the grams of each food for the whole batch, for the whole family, raw as bought and without bones or peel. makes = how many family meals one batch makes (1 to 4). The leftovers are eaten the next times the dish is on the calendar, within 3 days; after that they are thrown out. minutes = honest hands-on and watching time for one batch.
- A drink or a side is part of a dish: write "Oatmeal with bananas and milk" as one dish.
- calendar: 30 rows. breakfast, lunch, dinner and snack each hold one dish id, or "" for no snack.
- trips: at most 12, each a day (1 to 30) and a list of stores. You need one on day 1. Stores: Safeway, Smart & Final, Walmart, Costco, Trader Joe's.
- Our computer writes the shopping list from your calendar. It buys the fewest whole packs, on the last trip before the food is needed, and throws out food that is too old. You pay for every full pack, used or not.
- The kitchen has a stove, an oven, a microwave, a fridge and a freezer. Salt, pepper, dried spices, yeast, baking powder, vinegar and water are free for everybody. Nothing else is.

THE COST
- Food, plus $0.765 a mile for driving (the 2027 IRS rate), plus $65 if you go to Costco even once. California does not tax this food. No delivery.
- A sale price holds for 4 packs a trip; more packs cost the regular price.
- Miles, home to store: Safeway 1.25, Smart & Final 1.21, Walmart 2.23, Costco 3.0, Trader Joe's 2.35. Stores on one trip are driven as one loop.

PRICE SHEET. code | food | where sold | pack | price | regular price if on sale | grams you can eat in a pack (bones and peel are off) | days it keeps | per 100 g: calories, protein g, fiber g, calcium mg, iron mg
brown-rice | Brown rice | Safeway | 2 lb | $2.99 | - | 907 | 365 | 356, 7.0, 5.0, 11, 1.7
jasmine-rice | Jasmine white rice | Safeway | 2 lb | $3.99 | $5.99 | 907 | 365 | 356, 6.7, 0, 0, 0
rice | White rice, long grain | Safeway or Smart & Final | 1 lb | $1.12 | - | 454 | 365 | 356, 6.7, 2.2, 4, 3.1
spaghetti | Spaghetti | Safeway | 1 lb | $1.67 | $2.49 | 454 | 365 | 357, 12.5, 3.6, 0, 3.0
ww-pasta | Whole wheat penne | Safeway | 1 lb | $1.67 | $1.99 | 454 | 365 | 357, 12.5, 8.9, 0, 4.0
flour | All-purpose flour | Safeway or Smart & Final | 1 lb | $0.53 | - | 454 | 180 | 359, 10.0, 3.3, 0, 4.7
bread | White sandwich bread | Safeway or Smart & Final | 1 lb loaf | $2.23 | - | 454 | 7 | 258, 7.7, 2.3, 85, 2.8
bagels | Everything bagels | Trader Joe's | 18 oz, 5 or 6 | $2.99 | - | 510 | 6 | 282, 11.8, 2.4, 35, 3.0
oats | Rolled oats | Walmart | 2 lb | $6.88 | - | 907 | 365 | 375, 10.4, 8.3, 44, 3.7
barley | Pearled barley | Safeway | 1 lb | $2.49 | - | 454 | 365 | 343, 11.4, 5.7, 20, 2.9
raisin-bran | Raisin bran cereal | Safeway | 16 oz | $2.99 | $6.99 | 456 | 180 | 322, 8.5, 11.9, 34, 28
honey-oat-cereal | Honey nut toasted oat cereal | Safeway | 10.8 oz | $1.99 | $6.99 | 306 | 180 | 378, 8.1, 8.1, 351, 9.7
corn-flakes | Toasted corn flakes | Safeway | 18 oz | $3.99 | - | 510 | 180 | 375, 7.5, 2.5, 0, 28
ramen | Instant ramen, beef | Safeway | 3 oz | $0.59 | $0.79 | 85 | 180 | 447, 10.6, 2.4, 0, 2.4
lentils | Dry lentils | Safeway | 2 lb | $3.99 | - | 907 | 365 | 286, 22.9, 20.0, 0, 7.0
kidney-beans | Dry red kidney beans | Safeway | 1 lb | $1.99 | - | 454 | 365 | 229, 22.9, 31.4, 20, 5.0
dry-beans | Dry pinto beans | Safeway or Smart & Final | 1 lb | $1.62 | - | 454 | 365 | 286, 20.0, 25.0, 91, 5.1
chickpeas | Dry chickpeas | Safeway | 1 lb | $2.49 | - | 454 | 365 | 343, 20.0, 17.1, 71, 4.0
refried-beans | Refried beans, can | Safeway | 31 oz | $2.49 | - | 879 | 365 | 100, 5.4, 3.8, 31, 1.5
baked-beans | Baked beans, can | Walmart | 28 oz | $2.32 | - | 794 | 365 | 108, 4.6, 4.6, 31, 1.4
peanut-butter | Peanut butter | Safeway | 28 oz | $5.99 | $6.99 | 794 | 120 | 594, 21.9, 6.3, 0, 1.6
peanut-butter-2 | Organic peanut butter, two jars | Costco | 56 oz | $7.99 | $9.99 | 1588 | 120 | 563, 25.0, 9.4, 0, 0
peanuts | Dry roasted peanuts | Smart & Final | 1 lb | $3.00 | $5.19 | 454 | 120 | 607, 28.6, 7.1, 71, 4.6
eggs-18 | Large white eggs | Safeway or Smart & Final | 18 | $2.06 | - | 900 | 28 | 140, 12.0, 0, 56, 1.8
eggs-60 | Large white eggs | Safeway or Smart & Final | 60 | $8.75 | - | 3000 | 28 | 140, 12.0, 0, 56, 1.8
tuna | Albacore tuna in water | Safeway | 26 oz pack | $2.49 | $2.99 | 560 | 365 | 108, 23.0, 0, 0, 0.7
whole-chicken | Whole chicken | Safeway or Smart & Final | about 5 lb | $8.40 | - | 1540 | 60 | 205, 18.8, 0, 9, 0.9
leg-quarters | Chicken leg quarters, 10 lb bag | Safeway or Smart & Final | 10 lb | $8.20 | - | 3170 | 60 | 214, 16.1, 0, 9, 0.9
drumsticks | Chicken drumsticks, family pack | Safeway or Smart & Final | 5 lb | $6.60 | - | 1500 | 60 | 152, 17.9, 0, 8, 0.7
chicken-breast | Boneless chicken breast, family pack | Safeway or Smart & Final | 4 lb | $8.80 | - | 1814 | 60 | 110, 22.3, 0, 5, 0.4
pork-butt | Bone-in pork butt roast | Safeway or Smart & Final | about 5 lb | $13.85 | - | 1930 | 60 | 205, 17.9, 0, 18, 1.1
ham | Bone-in ham, shank half | Safeway or Smart & Final | about 8 lb | $9.76 | - | 2900 | 45 | 141, 16.7, 0, 6, 0.6
ground-beef | Ground beef, 80 to 89% lean | Safeway or Smart & Final | 1 lb | $5.63 | - | 454 | 60 | 250, 17.0, 0, 18, 1.9
bologna | Bologna | Smart & Final | 40 oz | $6.19 | - | 1134 | 14 | 281, 12.5, 0, 0, 1.0
sausage | Smoked sausage | Safeway | 40 oz | $6.99 | $8.99 | 1134 | 45 | 222, 11.1, 0, 49, 0.4
milk | Milk, any fat level | Safeway or Smart & Final | 1 gallon | $3.35 | - | 3785 | 10 | 60, 3.4, 0, 125, 0
milk-costco | 2% milk | Costco | 1 gallon | $7.19 | - | 3785 | 10 | 58, 3.3, 0, 146, 0
yogurt | Plain yogurt | Safeway or Smart & Final | 32 oz | $3.49 | - | 907 | 21 | 71, 4.7, 0, 147, 0
cheese-2lb | Cheese block | Safeway or Smart & Final | 2 lb | $6.17 | - | 907 | 45 | 393, 25.0, 0, 714, 0
shredded-cheese | Shredded cheese | Safeway or Smart & Final | 8 oz | $2.46 | - | 227 | 30 | 393, 23.1, 0, 714, 0
cottage-cheese | Cottage cheese | Safeway or Smart & Final | 24 oz | $3.25 | - | 680 | 14 | 89, 11.0, 0, 88, 0
butter | Butter | Safeway | 1 lb | $2.99 | $7.99 | 454 | 90 | 714, 0, 0, 0, 0
spread | Vegetable oil spread | Safeway | 45 oz | $5.99 | $7.99 | 1276 | 90 | 321, 0, 0, 0, 0
sugar | Sugar | Safeway or Smart & Final | 1 lb | $0.94 | - | 454 | 365 | 375, 0, 0, 0, 0
jam | Grape jam | Safeway | 30 oz | $4.49 | $4.99 | 850 | 90 | 250, 0, 0, 0, 0
russets-5 | Russet potatoes | Safeway or Smart & Final | 5 lb bag | $1.16 | - | 2040 | 25 | 74, 2.0, 1.4, 14, 0.7
russets-10 | Russet potatoes | Safeway or Smart & Final | 10 lb bag | $3.80 | - | 4080 | 25 | 74, 2.0, 1.4, 14, 0.7
sweet-potatoes | Sweet potatoes * | Safeway or Smart & Final | 1 lb | $1.45 | - | 390 | 20 | 85, 1.5, 2.7, 30, 0.7
carrots-5 | Carrots * | Safeway or Smart & Final | 5 lb bag | $3.21 | - | 2000 | 28 | 40, 1.2, 2.4, 26, 0.5
cabbage | Cabbage * | Safeway or Smart & Final | 3 lb head | $2.16 | - | 1090 | 28 | 29, 1.2, 2.4, 40, 0.5
onions-3 | Yellow onions * | Safeway or Smart & Final | 3 lb bag | $0.99 | - | 1220 | 30 | 40, 1.0, 1.8, 24, 0.2
broccoli | Broccoli crowns * | Safeway or Smart & Final | 1 lb | $1.98 | - | 380 | 6 | 33, 2.4, 2.4, 46, 0.8
greens | Collard or kale greens * | Safeway or Smart & Final | 1 bunch | $1.55 | - | 200 | 6 | 46, 3.1, 2.4, 133, 1.2
celery | Celery * | Safeway or Smart & Final | 1 bunch | $1.99 | - | 450 | 14 | 18, 1.0, 1.2, 36, 0.2
romaine | Romaine lettuce * | Safeway or Smart & Final | 1 head | $1.99 | - | 500 | 7 | 18, 1.2, 2.4, 33, 0.9
corn | Frozen sweet corn * | Trader Joe's | 1 lb | $2.29 | - | 454 | 180 | 85, 3.2, 2.0, 0, 0.4
bananas | Bananas * | Safeway or Smart & Final | 3 lb | $1.65 | - | 870 | 7 | 90, 1.1, 2.7, 5, 0.3
apples | Granny Smith apples * | Safeway or Smart & Final | 5 lb bag | $5.00 | - | 2040 | 30 | 52, 0.3, 2.1, 5, 0.2
oranges | Navel oranges * | Safeway or Smart & Final | 8 lb bag | $5.99 | - | 2650 | 21 | 52, 0.7, 2.0, 39, 0.1
raisins | Raisins * | Safeway | 2 lb | $6.99 | $8.99 | 907 | 180 | 300, 2.5, 2.5, 50, 1.8
canned-tomatoes | Diced tomatoes, can * | Safeway | 14.5 oz | $1.50 | $1.79 | 411 | 365 | 21, 0.8, 0.8, 15, 0.2
tomato-sauce | Tomato sauce, can * | Safeway | 8 oz | $0.69 | - | 227 | 365 | 40, 1.6, 1.6, 16, 0.4
* counts as fruit or vegetables

Fill in: plan_name (at most five words), strategy (one plain sentence a viewer can follow), weak_spot (what the family would complain about, one sentence), trips, dishes, calendar with all 30 days. Keep dish ids short (d1, d2). Answer with one JSON object only:
{"plan_name": "...", "strategy": "...", "weak_spot": "...", "trips": [{"day": 1, "stores": ["Safeway"]}], "dishes": [{"id": "d1", "name": "...", "makes": 1, "minutes": 10, "foods": [{"code": "...", "grams": 0}]}], "calendar": [{"day": 1, "breakfast": "d1", "lunch": "d2", "dinner": "d3", "snack": ""}]}
```
