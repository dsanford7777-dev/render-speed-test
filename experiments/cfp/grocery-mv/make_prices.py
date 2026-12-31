"""Writes grocery.json: the one price sheet, the family and the rules every AI gets. Run: python3 experiments/cfp/grocery-mv/make_prices.py [family]

Prices. shelf = one real shelf price in Mountain View, California, photographed by an Open Prices volunteer (openfoodfacts.org, ODbL), with its date.
ad = weighted average advertised price in supermarket weekly ads of the Southwest region (Arizona, California, Nevada, Utah), U.S. Department of Agriculture
weekly retail reports. avg = Bureau of Labor Statistics average price, November 2026 (West where it is published, otherwise the whole country).
Nutrition: package labels (Open Food Facts). Shelf items: the label of that product. ad and avg items: the median label of that food sold in the U.S.
Part you can eat (bones, peel) and days it keeps are our own estimates, the same for all four."""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
LB = 453.6
# code, name, store, pack text, price, regular price or None, grams you can eat in a pack, days it keeps, per 100 g: kcal, protein g, fiber g, calcium mg, iron mg, source, date, group
S, F, W, C, T, M = "Safeway", "Smart & Final", "Walmart", "Costco", "Trader Joe's", "Supermarket"
I = [
 ("brown-rice", "Brown rice", S, "2 lb", 2.99, 2.99, 907, 365, 356, 7.0, 5.0, 11, 1.7, "shelf", "2026-08-11", "grain"),
 ("jasmine-rice", "Jasmine white rice", S, "2 lb", 3.99, 5.99, 907, 365, 356, 6.7, 0, 0, 0, "shelf", "2026-08-11", "grain"),
 ("rice", "White rice, long grain", M, "1 lb", 1.12, 1.12, 454, 365, 356, 6.7, 2.2, 4, 3.1, "avg", "2026-11 U.S.", "grain"),
 ("spaghetti", "Spaghetti", S, "1 lb", 1.67, 2.49, 454, 365, 357, 12.5, 3.6, 0, 3.0, "shelf", "2026-08-11", "grain"),
 ("ww-pasta", "Whole wheat penne", S, "1 lb", 1.67, 1.99, 454, 365, 357, 12.5, 8.9, 0, 4.0, "shelf", "2026-08-11", "grain"),
 ("flour", "All-purpose flour", M, "1 lb", 0.53, 0.53, 454, 180, 359, 10.0, 3.3, 0, 4.7, "avg", "2026-11 U.S.", "grain"),
 ("bread", "White sandwich bread", M, "1 lb loaf", 2.23, 2.23, 454, 7, 258, 7.7, 2.3, 85, 2.8, "avg", "2026-11 West", "grain"),
 ("bagels", "Everything bagels", T, "18 oz, 5 or 6", 2.99, 2.99, 510, 6, 282, 11.8, 2.4, 35, 3.0, "shelf", "2026-09-19", "grain"),
 ("oats", "Rolled oats", W, "2 lb", 6.88, 6.88, 907, 365, 375, 10.4, 8.3, 44, 3.7, "shelf", "2026-10-30", "grain"),
 ("barley", "Pearled barley", S, "1 lb", 2.49, 2.49, 454, 365, 343, 11.4, 5.7, 20, 2.9, "shelf", "2026-08-11", "grain"),
 ("raisin-bran", "Raisin bran cereal", S, "16 oz", 2.99, 6.99, 456, 180, 322, 8.5, 11.9, 34, 28, "shelf", "2026-07-24", "grain"),
 ("honey-oat-cereal", "Honey nut toasted oat cereal", S, "10.8 oz", 1.99, 6.99, 306, 180, 378, 8.1, 8.1, 351, 9.7, "shelf", "2026-07-24", "grain"),
 ("corn-flakes", "Toasted corn flakes", S, "18 oz", 3.99, 3.99, 510, 180, 375, 7.5, 2.5, 0, 28, "shelf", "2026-07-24", "grain"),
 ("ramen", "Instant ramen, beef", S, "3 oz", 0.59, 0.79, 85, 180, 447, 10.6, 2.4, 0, 2.4, "shelf", "2026-07-19", "grain"),
 ("lentils", "Dry lentils", S, "2 lb", 3.99, 3.99, 907, 365, 286, 22.9, 20.0, 0, 7.0, "shelf", "2026-08-11", "bean"),
 ("kidney-beans", "Dry red kidney beans", S, "1 lb", 1.99, 1.99, 454, 365, 229, 22.9, 31.4, 20, 5.0, "shelf", "2026-08-11", "bean"),
 ("dry-beans", "Dry pinto beans", M, "1 lb", 1.62, 1.62, 454, 365, 286, 20.0, 25.0, 91, 5.1, "avg", "2026-11 U.S.", "bean"),
 ("chickpeas", "Dry chickpeas", S, "1 lb", 2.49, 2.49, 454, 365, 343, 20.0, 17.1, 71, 4.0, "shelf", "2026-08-11", "bean"),
 ("refried-beans", "Refried beans, can", S, "31 oz", 2.49, 2.49, 879, 365, 100, 5.4, 3.8, 31, 1.5, "shelf", "2026-08-11", "bean"),
 ("baked-beans", "Baked beans, can", W, "28 oz", 2.32, 2.32, 794, 365, 108, 4.6, 4.6, 31, 1.4, "shelf", "2026-12-11", "bean"),
 ("peanut-butter", "Peanut butter", S, "28 oz", 5.99, 6.99, 794, 120, 594, 21.9, 6.3, 0, 1.6, "shelf", "2026-10-18", "bean"),
 ("peanut-butter-2", "Organic peanut butter, two jars", C, "56 oz", 7.99, 9.99, 1588, 120, 563, 25.0, 9.4, 0, 0, "shelf", "2026-08-30", "bean"),
 ("peanuts", "Dry roasted peanuts", F, "1 lb", 3.00, 5.19, 454, 120, 607, 28.6, 7.1, 71, 4.6, "shelf", "2026-10-17", "bean"),
 ("eggs-18", "Large white eggs", M, "18", 2.06, None, 900, 28, 140, 12.0, 0, 56, 1.8, "ad", "2026-11-16", "protein"),
 ("eggs-60", "Large white eggs", M, "60", 8.75, None, 3000, 28, 140, 12.0, 0, 56, 1.8, "ad", "2026-11-16", "protein"),
 ("tuna", "Albacore tuna in water", S, "26 oz pack", 2.49, 2.99, 560, 365, 108, 23.0, 0, 0, 0.7, "shelf", "2026-07-19", "protein"),
 ("whole-chicken", "Whole chicken", M, "about 5 lb", 8.40, None, 1540, 60, 205, 18.8, 0, 9, 0.9, "ad", "2026-12-21", "protein"),
 ("leg-quarters", "Chicken leg quarters, 10 lb bag", M, "10 lb", 8.20, None, 3170, 60, 214, 16.1, 0, 9, 0.9, "ad", "2026-12-21", "protein"),
 ("drumsticks", "Chicken drumsticks, family pack", M, "5 lb", 6.60, None, 1500, 60, 152, 17.9, 0, 8, 0.7, "ad", "2026-12-21", "protein"),
 ("chicken-breast", "Boneless chicken breast, family pack", M, "4 lb", 8.80, None, 1814, 60, 110, 22.3, 0, 5, 0.4, "ad", "2026-12-21", "protein"),
 ("pork-butt", "Bone-in pork butt roast", M, "about 5 lb", 13.85, None, 1930, 60, 205, 17.9, 0, 18, 1.1, "ad", "2026-12-21", "protein"),
 ("ham", "Bone-in ham, shank half", M, "about 8 lb", 9.76, None, 2900, 45, 141, 16.7, 0, 6, 0.6, "ad", "2026-12-21", "protein"),
 ("ground-beef", "Ground beef, 80 to 89% lean", M, "1 lb", 5.63, None, 454, 60, 250, 17.0, 0, 18, 1.9, "ad", "2026-10-19", "protein"),
 ("bologna", "Bologna", F, "40 oz", 6.19, 6.19, 1134, 14, 281, 12.5, 0, 0, 1.0, "shelf", "2026-10-17", "protein"),
 ("sausage", "Smoked sausage", S, "40 oz", 6.99, 8.99, 1134, 45, 222, 11.1, 0, 49, 0.4, "shelf", "2026-07-17", "protein"),
 ("milk", "Milk, any fat level", M, "1 gallon", 3.35, None, 3785, 10, 60, 3.4, 0, 125, 0, "ad", "2026-12-25", "dairy"),
 ("milk-costco", "2% milk", C, "1 gallon", 7.19, 7.19, 3785, 10, 58, 3.3, 0, 146, 0, "shelf", "2026-08-07", "dairy"),
 ("yogurt", "Plain yogurt", M, "32 oz", 3.49, None, 907, 21, 71, 4.7, 0, 147, 0, "ad", "2026-12-25", "dairy"),
 ("cheese-2lb", "Cheese block", M, "2 lb", 6.17, None, 907, 45, 393, 25.0, 0, 714, 0, "ad", "2026-12-25", "dairy"),
 ("shredded-cheese", "Shredded cheese", M, "8 oz", 2.46, None, 227, 30, 393, 23.1, 0, 714, 0, "ad", "2026-12-25", "dairy"),
 ("cottage-cheese", "Cottage cheese", M, "24 oz", 3.25, None, 680, 14, 89, 11.0, 0, 88, 0, "ad", "2026-12-25", "dairy"),
 ("butter", "Butter", S, "1 lb", 2.99, 7.99, 454, 90, 714, 0, 0, 0, 0, "shelf", "2026-11-20", "fat"),
 ("spread", "Vegetable oil spread", S, "45 oz", 5.99, 7.99, 1276, 90, 321, 0, 0, 0, 0, "shelf", "2026-11-20", "fat"),
 ("sugar", "Sugar", M, "1 lb", 0.94, 0.94, 454, 365, 375, 0, 0, 0, 0, "avg", "2026-11 West", "sweet"),
 ("jam", "Grape jam", S, "30 oz", 4.49, 4.99, 850, 90, 250, 0, 0, 0, 0, "shelf", "2026-10-18", "sweet"),
 ("russets-5", "Russet potatoes", M, "5 lb bag", 1.16, None, 2040, 25, 74, 2.0, 1.4, 14, 0.7, "ad", "2026-12-18", "potato"),
 ("russets-10", "Russet potatoes", M, "10 lb bag", 3.80, None, 4080, 25, 74, 2.0, 1.4, 14, 0.7, "ad", "2026-12-18", "potato"),
 ("sweet-potatoes", "Sweet potatoes", M, "1 lb", 1.45, None, 390, 20, 85, 1.5, 2.7, 30, 0.7, "ad", "2026-12-18", "produce"),
 ("carrots-5", "Carrots", M, "5 lb bag", 3.21, None, 2000, 28, 40, 1.2, 2.4, 26, 0.5, "ad", "2026-12-18", "produce"),
 ("cabbage", "Cabbage", M, "3 lb head", 2.16, None, 1090, 28, 29, 1.2, 2.4, 40, 0.5, "ad", "2026-12-18", "produce"),
 ("onions-3", "Yellow onions", M, "3 lb bag", 0.99, None, 1220, 30, 40, 1.0, 1.8, 24, 0.2, "ad", "2026-12-18", "produce"),
 ("broccoli", "Broccoli crowns", M, "1 lb", 1.98, None, 380, 6, 33, 2.4, 2.4, 46, 0.8, "ad", "2026-12-18", "produce"),
 ("greens", "Collard or kale greens", M, "1 bunch", 1.55, None, 200, 6, 46, 3.1, 2.4, 133, 1.2, "ad", "2026-12-18", "produce"),
 ("celery", "Celery", M, "1 bunch", 1.99, None, 450, 14, 18, 1.0, 1.2, 36, 0.2, "ad", "2026-12-18", "produce"),
 ("romaine", "Romaine lettuce", M, "1 head", 1.99, None, 500, 7, 18, 1.2, 2.4, 33, 0.9, "ad", "2026-12-18", "produce"),
 ("corn", "Frozen sweet corn", T, "1 lb", 2.29, 2.29, 454, 180, 85, 3.2, 2.0, 0, 0.4, "shelf", "2026-08-12", "produce"),
 ("bananas", "Bananas", M, "3 lb", 1.65, None, 870, 7, 90, 1.1, 2.7, 5, 0.3, "ad", "2026-12-18", "produce"),
 ("apples", "Granny Smith apples", M, "5 lb bag", 5.00, None, 2040, 30, 52, 0.3, 2.1, 5, 0.2, "ad", "2026-12-18", "produce"),
 ("oranges", "Navel oranges", M, "8 lb bag", 5.99, None, 2650, 21, 52, 0.7, 2.0, 39, 0.1, "ad", "2026-12-18", "produce"),
 ("raisins", "Raisins", S, "2 lb", 6.99, 8.99, 907, 180, 300, 2.5, 2.5, 50, 1.8, "shelf", "2026-10-18", "produce"),
 ("canned-tomatoes", "Diced tomatoes, can", S, "14.5 oz", 1.50, 1.79, 411, 365, 21, 0.8, 0.8, 15, 0.2, "shelf", "2026-08-11", "produce"),
 ("tomato-sauce", "Tomato sauce, can", S, "8 oz", 0.69, 0.69, 227, 365, 40, 1.6, 1.6, 16, 0.4, "shelf", "2026-08-11", "produce"),
]
KEYS = ("code", "name", "store", "pack", "price", "regular", "grams", "keeps", "kcal", "protein", "fiber", "calcium", "iron", "source", "date", "group")
FAMILIES = {   # calories: Dietary Guidelines, moderately active. The rest: National Academies daily recommendations (fiber: adequate intake). The Bennetts are the family of the house, vacation and career episodes too (Daniel, Dec 31 2026)
 "bennetts": [("Mark", 44, 2600, 56, 38, 1000, 8), ("Dana", 43, 2000, 46, 25, 1000, 18), ("Maya", 17, 2000, 46, 26, 1300, 15), ("Luke", 17, 2800, 52, 38, 1300, 11)],
 "young": [("Dad", 35, 2600, 56, 38, 1000, 8), ("Mom", 35, 2000, 46, 25, 1000, 18), ("Child 10", 10, 1800, 34, 31, 1300, 8), ("Child 7", 7, 1600, 19, 25, 1000, 10)]}
THRIFTY = {"bennetts": 1163.20, "young": 1027.60}      # USDA Thrifty Food Plan, a month, November 2026
HOME = (37.3894, -122.0819)                              # the city's center, not a real home
AT = {S: (37.403121, -122.079306), F: (37.378767, -122.071587), W: (37.400843, -122.109698), C: (37.420956, -122.095644), T: (37.402150, -122.110697)}


def miles(a, b): return 1.3 * 3958.8 * math.hypot(math.radians(a[0] - b[0]), math.radians(a[1] - b[1]) * math.cos(math.radians(a[0])))   # straight line x 1.3 for real roads


def build(family="bennetts"):
    spots = {"home": HOME, **AT}
    return {"draft_family": False, "days": 30, "target_usd": 500, "tries": 3, "rounds": 5, "max_usd": 6.0, "max_minutes": 110, "thrifty_usd": THRIFTY[family],
            "mile_usd": 0.765, "membership": {C: 65.0}, "sale_limit": 4, "leftover_days": 3, "item_share": 0.20, "produce_grams": 400, "max_batch": 4, "max_trips": 12,
            "family": [dict(zip(("name", "age", "kcal", "protein", "fiber", "calcium", "iron"), p)) for p in FAMILIES[family]],
            "miles": {f"{a}|{b}": round(miles(x, y), 2) for a, x in spots.items() for b, y in spots.items() if a != b},
            "items": [dict(zip(KEYS, i)) for i in I]}


if __name__ == "__main__":
    with open(os.path.join(HERE, "grocery.json"), "w", encoding="utf-8") as f: json.dump(build(*sys.argv[1:2]), f, indent=1, ensure_ascii=False)
