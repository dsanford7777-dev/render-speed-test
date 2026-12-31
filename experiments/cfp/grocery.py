"""Four AIs feed one family of four for 30 days ("format": "grocery", folder grocery-mv). The AIs choose foods, dishes, a calendar and shopping days.
This file, not the AI, writes the shopping list, the receipt and the nutrition check. Rules: README-grocery.md, fixed before the run.

Per try (three tries): 1. every AI writes a plan; 2. it gets our receipt and check back and may change the plan, five plans in all; its cheapest plan that
passes every check counts; 3. every AI reads the four menus, names removed, and says which one it would serve.

By hand: python3 experiments/cfp/grocery.py --gate                       free checks, no API call
         python3 experiments/cfp/bracket.py --format grocery --season grocery-mv --dry-run --out /tmp/x"""
import hashlib, itertools, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
MEALS = ("breakfast", "lunch", "dinner", "snack")
NUTS = ("kcal", "protein", "fiber", "calcium", "iron")
UNIT = {"kcal": "calories", "protein": "g protein", "fiber": "g fiber", "calcium": "mg calcium", "iron": "mg iron"}
WEEKS = ((0, 7), (7, 14), (14, 21), (21, 30))
S, I = {"type": "string"}, {"type": "integer"}


def obj(**p): return {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
def arr(x): return {"type": "array", "items": x}


SCHEMA_PLAN = obj(plan_name=S, strategy=S, weak_spot=S, trips=arr(obj(day=I, stores=arr(S))),
                  dishes=arr(obj(id=S, name=S, makes=I, minutes=I, foods=arr(obj(code=S, grams=I)))),
                  calendar=arr(obj(day=I, breakfast=S, lunch=S, dinner=S, snack=S)))
SCHEMA_VOTE = obj(serve=S, why=S, least=S)


def load(folder):
    with open(os.path.join(folder, "grocery.json"), encoding="utf-8") as f: return json.load(f)


# ------------------------------------------------------------------ the receipt

def route(P, stores):
    """shortest loop from home through the stores"""
    best = min((sum(P["miles"][f"{a}|{b}"] for a, b in zip(("home",) + o, o + ("home",))), o) for o in itertools.permutations(stores))
    return round(best[0], 2), best[1]


def sells(item, stores): return bool({"Safeway", "Smart & Final"} & set(stores)) if item["store"] == "Supermarket" else item["store"] in stores


def cook(P, plan):
    """The calendar turned into batches. A dish that makes 2 to 4 family meals is eaten again as leftovers for up to leftover_days days."""
    D = {d["id"]: d for d in plan["dishes"]}; left, uses, eaten, minutes, cooked, again, thrown = {}, [], [], 0, 0, 0, 0
    for row in plan["calendar"]:
        for m in MEALS:
            k = row[m]
            if not k: continue
            made, n = left.get(k, (0, 0)); d = D[k]
            if n and row["day"] - made <= P["leftover_days"]: left[k] = (made, n - 1); again += 1
            else:
                thrown += n; left[k] = (row["day"], d["makes"] - 1); minutes += d["minutes"]; cooked += 1
                uses += [(row["day"], f["code"], f["grams"], d["name"]) for f in d["foods"]]
            eaten.append((row["day"], m, k))
    return uses, eaten, {"minutes": minutes, "batches": cooked, "leftover_meals": again, "meals_thrown_out": thrown + sum(n for _, n in left.values())}


def shop(P, plan, regular=False):
    """Buys the fewest packs that cover the calendar, on the last trip before each food is needed. Returns (receipt, problems)."""
    items = {i["code"]: i for i in P["items"]}; trips = sorted(plan["trips"], key=lambda t: t["day"])
    uses, eaten, kitchen = cook(P, plan); stock, bought, bad = {}, {}, []
    for day, code, grams, dish in uses:                                # already in calendar order
        it = items[code]; lots = stock.setdefault(code, [])
        lots[:] = [x for x in lots if day - x[0] <= it["keeps"]]       # spoiled food is gone, but it stays on the receipt
        have = sum(x[1] for x in lots)
        if have < grams - 1e-6:
            t = [t["day"] for t in trips if t["day"] <= day and sells(it, t["stores"])]
            if not t: bad.append(f"{code} is needed on day {day} for {dish}, but no trip to {where(it)} comes before that"); continue
            if day - t[-1] > it["keeps"]: bad.append(f"{code} is needed on day {day} for {dish}, but the last trip to {where(it)} is day {t[-1]} and it keeps only {it['keeps']} days"); continue
            n = -int(-(grams - have) // it["grams"]); lots.append([t[-1], n * it["grams"]]); bought[(t[-1], code)] = bought.get((t[-1], code), 0) + n
        need = grams
        for x in sorted(lots): k = min(need, x[1]); x[1] -= k; need -= k
    lines = []
    for (day, code), n in sorted(bought.items()):
        it = items[code]; reg = it["regular"] or it["price"]; sale = reg > it["price"]
        k = 0 if regular else (min(n, P["sale_limit"]) if sale else n)   # sale prices: at most sale_limit packs a trip
        lines.append({"day": day, "code": code, "packs": n, "usd": round(k * it["price"] + (n - k) * reg, 2), "at_sale": k if sale else 0})
    food = sum(l["usd"] for l in lines); member = sum(v for s, v in P["membership"].items() if any(s in t["stores"] for t in trips))
    mi = sum(route(P, t["stores"])[0] for t in trips); drive = round(mi * P["mile_usd"], 2)
    waste = sum(x[1] for v in stock.values() for x in v)
    return {"lines": lines, "food": round(food, 2), "membership": member, "miles": round(mi, 1), "driving": drive, "tax": 0.0, "total": round(food + member + drive, 2),
            "trips": len(trips), "grams_left": round(waste), **kitchen}, sorted(set(bad))


def where(it): return "Safeway or Smart & Final" if it["store"] == "Supermarket" else it["store"]


# ------------------------------------------------------------------ the nutrition check

def nutrition(P, plan):
    """Totals come from the dishes. We split each dish between the four people (60% to 150% of an even share by calorie need) in the way that brings
    everybody closest to the targets, so a plan fails only when no fair split works. Convex, solved by projected gradient."""
    items = {i["code"]: i for i in P["items"]}; fam = P["family"]; K = sum(p["kcal"] for p in fam); ids = [d["id"] for d in plan["dishes"]]
    per = {d["id"]: {n: sum(f["grams"] * items[f["code"]][n] / 100 for f in d["foods"]) / d["makes"] for n in NUTS} for d in plan["dishes"]}
    _, eaten, _ = cook(P, plan); count = {k: [0] * len(WEEKS) for k in ids}
    for day, _, k in eaten: count[k][next(w for w, (a, b) in enumerate(WEEKS) if a < day <= b)] += 1
    ids = [k for k in ids if any(count[k])]; days = [b - a for a, b in WEEKS]; base = [p["kcal"] / K for p in fam]
    x = {k: list(base) for k in ids}; rows = []                         # one row per rule: person, coefficients per dish, low, high
    for i, p in enumerate(fam):
        for n in NUTS:
            month = {k: sum(count[k]) * per[k][n] / (30 * p[n]) for k in ids}; rows.append((i, month, .95 if n == "kcal" else 1.0, 1.05 if n == "kcal" else 9e9, n, "month"))
            for w in range(len(WEEKS)): rows.append((i, {k: count[k][w] * per[k][n] / (days[w] * p[n]) for k in ids}, .9 if n == "kcal" else .8, 1.1 if n == "kcal" else 9e9, n, w + 1))
    def value(x, r): return sum(c * x[k][r[0]] for k, c in r[1].items())
    aim = .004                                                          # aim a hair inside the limits so rounding cannot fail a plan
    lip = max(min(sum(c * c for r in R for c in r[1].values()), max(sum(r[1].values()) for r in R) * max(sum(r[1][k] for r in R) for k in ids)) for i in range(len(fam)) for R in [[r for r in rows if r[0] == i]])
    y = {k: v[:] for k, v in x.items()}; tk = 1.0
    for step in range(1500):
        g = {k: [0.0] * len(fam) for k in ids}; worst = 0.0
        for r in rows:
            v = value(y, r); e = v - r[2] - aim if v < r[2] + aim else (v - r[3] + aim if v > r[3] - aim else 0.0)
            if e:
                worst = max(worst, abs(e))
                for k, c in r[1].items(): g[k][r[0]] += e * c
        if worst < aim: break
        new = {k: split([y[k][i] - g[k][i] / lip for i in range(len(fam))], base) for k in ids}
        t2 = (1 + (1 + 4 * tk * tk) ** .5) / 2; y = {k: [new[k][i] + (tk - 1) / t2 * (new[k][i] - x[k][i]) for i in range(len(fam))] for k in ids}; x, tk = new, t2
    else: y = x
    x = {k: split(y[k], base) for k in ids}; bad, table = [], {p["name"]: {} for p in fam}
    for r in rows:
        v = value(x, r); p = fam[r[0]]; n = r[4]
        table[p["name"]].setdefault(str(r[5]), {})[n] = round(v * p[n], 1)
        if v < r[2] - .001 or v > r[3] + .001:
            t = "over the month" if r[5] == "month" else f"in week {r[5]}"; lim = r[2] if v < r[2] else r[3]
            bad.append(f"{p['name']} gets {v * p[n]:.0f} {UNIT[n]} a day {t}; the {'least' if v < r[2] else 'most'} allowed is {lim * p[n]:.0f}")
    total = {n: sum(sum(count[k]) * per[k][n] for k in ids) / 30 for n in NUTS}
    by, veg = {}, 0
    for d in plan["dishes"]:
        c = sum(count.get(d["id"], [0])) / d["makes"]
        for f in d["foods"]:
            by[f["code"]] = by.get(f["code"], 0) + c * f["grams"] * items[f["code"]]["kcal"] / 100
            if items[f["code"]]["group"] == "produce": veg += c * f["grams"]
    for k, v in by.items():
        if v > P["item_share"] * total["kcal"] * 30 + 1: bad.append(f"{k} supplies {100 * v / (total['kcal'] * 30):.0f}% of all calories; the most allowed for one food is {100 * P['item_share']:.0f}%")
    veg /= 30 * len(fam)
    if veg < P["produce_grams"]: bad.append(f"fruit and vegetables come to {veg:.0f} g a person a day; at least {P['produce_grams']} g is needed (potatoes and beans do not count)")
    return {"per_person": table, "family_day": {n: round(v, 1) for n, v in total.items()}, "need_day": {n: sum(p[n] for p in fam) for n in NUTS}, "produce_g": round(veg),
            "shares": {k: [round(s, 3) for s in v] for k, v in x.items()}}, bad


def split(v, base):
    """nearest shares that add up to 1, each between 60% and 150% of the even share"""
    lo, hi = [.6 * b for b in base], [1.5 * b for b in base]; a, b = -3.0, 3.0
    for _ in range(40):
        m = (a + b) / 2; a, b = (m, b) if sum(min(max(q + m, l), h) for q, l, h in zip(v, lo, hi)) < 1 else (a, m)
    return [min(max(q + b, l), h) for q, l, h in zip(v, lo, hi)]


def judge(P, plan):
    r, b1 = shop(P, plan); n, b2 = nutrition(P, plan)
    dinners = [row["dinner"] for row in plan["calendar"]]; names = {d["id"]: d["name"] for d in plan["dishes"]}; top = max(set(dinners), key=lambda k: (dinners.count(k), k))
    return {"passes": not (b1 or b2), "problems": b1 + b2, "receipt": r, "without_sales": shop(P, plan, True)[0]["total"], "nutrition": n,
            "different_dinners": len(set(dinners)), "most_repeated_dinner": [names[top], dinners.count(top)]}


# ------------------------------------------------------------------ what the AIs read

def sheet(P):
    L = ["PRICE SHEET. code | food | where sold | pack | price | regular price if on sale | grams you can eat in a pack (bones and peel are off) | days it keeps | per 100 g: calories, protein g, fiber g, calcium mg, iron mg"]
    for i in P["items"]:
        reg = f"${i['regular']:.2f}" if i["regular"] and i["regular"] > i["price"] else "-"
        L.append(f"{i['code']} | {i['name']}{' *' if i['group'] == 'produce' else ''} | {where(i)} | {i['pack']} | ${i['price']:.2f} | {reg} | {i['grams']} | {i['keeps']} | {i['kcal']}, {i['protein']}, {i['fiber']}, {i['calcium']}, {i['iron']}")
    return "\n".join(L + ["* counts as fruit or vegetables"])


def rules(P):
    f = P["family"]; need = {n: sum(p[n] for p in f) for n in NUTS}; stores = [k.split("|")[1] for k in P["miles"] if k.startswith("home|")]
    return "\n".join([
        f"THE FAMILY: {', '.join(p['name'] + ' (' + str(p['age']) + ')' for p in f)}, Mountain View, California. Daily targets, from published U.S. recommendations:",
        *[f"- {p['name']}: {p['kcal']:,} calories, {p['protein']} g protein, {p['fiber']} g fiber, {p['calcium']:,} mg calcium, {p['iron']} mg iron" for p in f],
        f"- the four together, a day: {need['kcal']:,} calories, {need['protein']} g protein, {need['fiber']} g fiber, {need['calcium']:,} mg calcium, {need['iron']} mg iron. Aim 10 to 40% above this for protein, fiber, calcium and iron, because the big eaters do not always need the most.",
        "", "THE CHECKS",
        "1. Over the month each person gets 95 to 105% of their calories and at least 100% of the rest. In every week (days 1-7, 8-14, 15-21, 22-30): 90 to 110% of calories, at least 80% of the rest. We split every dish between the four people in the best fair way.",
        f"2. No single food (one code) supplies more than {100 * P['item_share']:.0f}% of all calories.",
        f"3. At least {P['produce_grams']} g of fruit and vegetables a person a day on average, so {P['produce_grams'] * len(f):,} g a day for the family. Potatoes and beans do not count.",
        "4. Every day has a breakfast, a lunch and a dinner. The snack may be empty. School and work lunches come from home.",
        "", "HOW THE PLAN WORKS",
        f"- dishes: at most 40. foods lists the grams of each food for the whole batch, for the whole family, raw as bought and without bones or peel. makes = how many family meals one batch makes (1 to {P['max_batch']}). The leftovers are eaten the next times the dish is on the calendar, within {P['leftover_days']} days; after that they are thrown out. minutes = honest hands-on and watching time for one batch.",
        "- A drink or a side is part of a dish: write \"Oatmeal with bananas and milk\" as one dish.",
        "- calendar: 30 rows. breakfast, lunch, dinner and snack each hold one dish id, or \"\" for no snack.",
        f"- trips: at most {P['max_trips']}, each a day (1 to 30) and a list of stores. You need one on day 1. Stores: {', '.join(stores)}.",
        "- Our computer writes the shopping list from your calendar. It buys the fewest whole packs, on the last trip before the food is needed, and throws out food that is too old. You pay for every full pack, used or not.",
        "- The kitchen has a stove, an oven, a microwave, a fridge and a freezer. Salt, pepper, dried spices, yeast, baking powder, vinegar and water are free for everybody. Nothing else is.",
        "", "THE COST",
        f"- Food, plus ${P['mile_usd']:.3f} a mile for driving (the 2027 IRS rate), plus ${P['membership']['Costco']:.0f} if you go to Costco even once. California does not tax this food. No delivery.",
        f"- A sale price holds for {P['sale_limit']} packs a trip; more packs cost the regular price.",
        "- Miles, home to store: " + ", ".join(f"{s} {P['miles']['home|' + s]}" for s in stores) + ". Stores on one trip are driven as one loop."])


def goal(P): return (f"Plan 30 days of food for a family of four for as little money as you can. The cheapest plan that passes every check wins. The target is ${P['target_usd']} for the month. A plan that fails a check cannot win. "
                     "Afterwards all the AIs also vote, without names, on which menu they would really serve, so keep it food a family would eat. This is a contest on paper, not advice for a real family.")


SAY = ('Fill in: plan_name (at most five words), strategy (one plain sentence a viewer can follow), weak_spot (what the family would complain about, one sentence), trips, dishes, calendar with all 30 days. Keep dish ids short (d1, d2). Answer with one JSON object only:\n'
       '{"plan_name": "...", "strategy": "...", "weak_spot": "...", "trips": [{"day": 1, "stores": ["Safeway"]}], "dishes": [{"id": "d1", "name": "...", "makes": 1, "minutes": 10, "foods": [{"code": "...", "grams": 0}]}], '
       '"calendar": [{"day": 1, "breakfast": "d1", "lunch": "d2", "dinner": "d3", "snack": ""}]}')


def plan_prompt(P): return "\n\n".join([goal(P), rules(P), sheet(P), SAY])


def report(P, J):
    r, n = J["receipt"], J["nutrition"]; need = n["need_day"]; L = ["OUR CHECK OF THIS PLAN: " + ("it PASSES every check." if J["passes"] else "it FAILS.")]
    L += ["Problems:"] + ["- " + b for b in J["problems"][:25]] + ([f"- and {len(J['problems']) - 25} more like these"] if len(J["problems"]) > 25 else []) if J["problems"] else []
    L += [f"Total ${r['total']:.2f}: food ${r['food']:.2f}, driving ${r['driving']:.2f} ({r['trips']} trips, {r['miles']} miles), membership ${r['membership']:.2f}.",
          "The family gets a day: " + ", ".join(f"{n['family_day'][k]:,.0f} {UNIT[k]} (needs {need[k]:,})" for k in NUTS) + f". Fruit and vegetables {n['produce_g']} g a person.",
          f"Meals thrown out: {r['meals_thrown_out']}. Food left over in the packs at the end: {r['grams_left'] / 1000:.1f} kg.", "What we bought (day, food, packs, cost):",
          "; ".join(f"day {l['day']} {l['code']} x{l['packs']} ${l['usd']:.2f}" for l in r["lines"])]
    return "\n".join(L)


def revise_prompt(P, plan, J, left, best):
    text = f"You have {left} more plan{'s' if left > 1 else ''} to send. Your cheapest plan that passes counts" + (f"; so far that is ${best:.2f}." if best else ", and you do not have one yet.")
    return "\n\n".join([goal(P), rules(P), sheet(P), "YOUR LAST PLAN\n" + show(plan), report(P, J), text + " Fix every problem first, then make it cheaper. Send a full new plan.", SAY])


def show(p): return json.dumps({k: p[k] for k in ("plan_name", "strategy", "weak_spot", "trips", "dishes", "calendar")}, ensure_ascii=False, separators=(",", ":"))


def menu(plan):
    names = {d["id"]: d["name"] for d in plan["dishes"]}
    return "\n".join(f"Day {r['day']}: " + " / ".join(names.get(r[m], "-") for m in MEALS) for r in plan["calendar"])


def vote_prompt(P, four):
    return "\n\n".join([f"Four planners each wrote 30 days of food for the same family: {', '.join(p['name'] + ' (' + str(p['age']) + ')' for p in P['family'])}. All had the same foods and the same goal, to spend as little as possible. Forget the cost. "
                        "Which menu would you really serve this family? Each day reads breakfast / lunch / dinner / snack."] + [f"MENU {k}\n{menu(p)}" for k, p in four.items()]
                       + [f'Answer with one JSON object only: {{"serve": "{"|".join(four)}", "why": "one plain sentence", "least": "the letter of the menu you would serve last"}}'])


# ------------------------------------------------------------------ reading a plan

def read_plan(P):
    items = {i["code"].lower(): i["code"] for i in P["items"]}; stores = {k.split("|")[1].lower(): k.split("|")[1] for k in P["miles"] if k.startswith("home|")}

    def read(d):
        if not isinstance(d, dict): return None, "the reply holds no complete JSON object"
        try:
            trips = {}
            for t in d["trips"]: trips.setdefault(int(t["day"]), set()).update(stores[str(s).strip().lower()] for s in t["stores"])
            dishes = [{"id": str(x["id"]).strip(), "name": str(x["name"]).strip(), "makes": int(x["makes"]), "minutes": int(x["minutes"]),
                       "foods": [{"code": items[str(f["code"]).strip().lower()], "grams": int(f["grams"])} for f in x["foods"] if int(f["grams"]) > 0]} for x in d["dishes"]]
            cal = sorted(({"day": int(r["day"]), **{m: str(r.get(m) or "").strip() for m in MEALS}} for r in d["calendar"]), key=lambda r: r["day"])
        except KeyError as e: return None, f"missing or unknown name: {e}. Use only the codes and stores on the sheet"
        except (TypeError, ValueError, AttributeError) as e: return None, f"a value has the wrong form: {str(e)[:100]}"
        ids = [x["id"] for x in dishes]
        if len(set(ids)) != len(ids) or not 0 < len(ids) <= 40 or "" in ids: return None, "every dish needs its own id, and there may be at most 40 dishes"
        for x in dishes:
            if not 1 <= x["makes"] <= P["max_batch"]: return None, f"dish {x['id']}: makes must be 1 to {P['max_batch']}"
            if not x["foods"] or not 0 <= x["minutes"] <= 600: return None, f"dish {x['id']} has no foods or impossible minutes"
        if [r["day"] for r in cal] != list(range(1, 31)): return None, "the calendar must hold day 1 to day 30, each once"
        for r in cal:
            for m in MEALS:
                if r[m].lower() in ("none", "-", "null"): r[m] = ""
                if not r[m] and m != "snack": return None, f"day {r['day']} has no {m}"
                if r[m] and r[m] not in ids: return None, f"day {r['day']} {m} uses dish {r[m]!r}, which is not in the list"
        rows = [{"day": k, "stores": sorted(v)} for k, v in sorted(trips.items()) if v]
        if not rows or rows[0]["day"] != 1 or rows[-1]["day"] > 30: return None, "trips must start on day 1 and end by day 30"
        if len(rows) > P["max_trips"]: return None, f"there may be at most {P['max_trips']} trips"
        return {**{k: str(d.get(k, "")) for k in ("plan_name", "strategy", "weak_spot")}, "trips": rows, "dishes": dishes, "calendar": cal}, None
    return read


def read_vote(letters):
    def read(d):
        try: a, b = (str(d[k]).strip().upper()[-1:] for k in ("serve", "least"))
        except (TypeError, KeyError): return None, "the vote is incomplete"
        return ({"serve": a, "least": b, "why": str(d.get("why", ""))}, None) if a in letters and b in letters and a and b and a != b else (None, "serve and least must be two different letters of the menus")
    return read


# ------------------------------------------------------------------ the run

def ask(ctx, B, who, prompt, schema, read, fake):
    calls, got, problem, d = [], None, None, None
    for k in range(3):
        rep = {"reply": json.dumps(fake)} if ctx.a.dry_run else ctx.call(who, prompt if k == 0 else prompt + f"\n\nYour last answer could not be used: {problem}. Answer again in full.", schema)
        calls.append(rep); d = B.parse(rep["reply"]); got, problem = read(d)
        if got: break
        ctx.bad(who[1]); rep["problem"] = problem
    return got, problem, calls


def reference(P):
    with open(os.path.join(HERE, "grocery-mv", "reference-plan.json"), encoding="utf-8") as f: return json.load(f)


def makeup(a, folder):
    """The make-up run: one AI that our own answer limit cut off redoes its tries; the other three keep the plans of the first run, and all four vote again."""
    path = os.path.join(folder, "makeup.json")
    if not os.path.isfile(path): return None
    with open(path, encoding="utf-8") as f: d = json.load(f)
    if os.path.basename(os.path.normpath(a.out)) != d["run"]: return None
    with open(os.path.join(HERE, "..", "runs", d["base_run"], "summary.json"), encoding="utf-8") as f: d["base"] = json.load(f)
    return d


def run(a, B):
    import draft
    draft.MAX_TOKENS = 24000                               # a full plan is about 5,000 tokens; the room is for thinking
    folder = os.path.join(HERE, a.season); P = load(folder); specs = [tuple(m.split(":", 1)) for m in a.models]
    if P["draft_family"] and not a.dry_run: sys.exit("the family is still a draft: settle it, rerun make_prices.py and --gate, and set draft_family to false")
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS): sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4: sys.exit("this needs exactly four different models")
    if a.tries != P["tries"] and not a.dry_run: sys.exit(f'set "tries": {P["tries"]} in bracket.json')
    redo = makeup(a, folder)
    if redo:
        draft.MAX_TOKENS, draft.EFFORT = redo["max_tokens"], redo["effort"]; P["max_usd"] = redo["max_usd"]
        if redo["model"] not in [m for _, m in specs]: sys.exit(f'the make-up model {redo["model"]} is not in "models"')
    ctx = draft.Ctx(a, B, "grocery", float(P["max_usd"]), float(P["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]: sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True); names = [m for _, m in specs]; first = plan_prompt(P)
    with open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8") as f: f.write(first)
    summ = {"experiment": "grocery-mv", "format": "grocery", "season": a.season, "dry_run": a.dry_run, "max_usd": ctx.max_usd, "prompt_sha256": hashlib.sha256(first.encode()).hexdigest(), "completed": False, "tries": []}

    if redo:
        if redo["base"]["prompt_sha256"] != summ["prompt_sha256"]: sys.exit("the prompt is not the one the first run used")
        summ["makeup"] = {k: redo[k] for k in ("base_run", "model", "max_tokens", "effort", "why")}

    def write(name, x):
        with open(os.path.join(a.out, name), "w", encoding="utf-8") as f: json.dump(x, f, indent=1, ensure_ascii=False)

    def one(t, k):
        """one AI, one try: up to five plans"""
        rounds, prompt, best = [], first, None
        for n in range(P["rounds"]):
            try: plan, problem, calls = ask(ctx, B, specs[k], prompt, SCHEMA_PLAN, read_plan(P), reference(P) if a.dry_run else None)
            except B.ProviderError as e: rounds.append({"stopped": str(e)[:300]}); break
            row = {"round": n + 1, "plan": plan, "problem": problem, "calls": calls}; rounds.append(row)
            if plan:
                row["check"] = J = judge(P, plan)
                if J["passes"] and (best is None or J["receipt"]["total"] < rounds[best]["check"]["receipt"]["total"]): best = len(rounds) - 1
                left = P["rounds"] - n - 1
                if left: prompt = revise_prompt(P, plan, J, left, rounds[best]["check"]["receipt"]["total"] if best is not None else None)
            if a.dry_run and n: break
        write(f"try{t}-{names[k]}.json", rounds)
        usable = [i for i, r in enumerate(rounds) if r.get("plan")]
        return {"who": names[k], "best_round": None if best is None else best + 1, "stopped": any("stopped" in r for r in rounds),
                "plan": rounds[best]["plan"] if best is not None else (rounds[usable[-1]]["plan"] if usable else None), "check": rounds[best]["check"] if best is not None else (rounds[usable[-1]]["check"] if usable else None),
                "history": [[r["round"], r["check"]["receipt"]["total"], r["check"]["passes"]] if r.get("check") else None for r in rounds]}

    def attempt(t):
        kept = {r["who"]: r for x in redo["base"]["tries"] if x["try"] == t for r in x["ai"] if r["who"] != redo["model"]} if redo else {}
        with ThreadPoolExecutor(4) as ex: rows = list(ex.map(lambda k: kept.get(names[k]) or one(t, k), range(4)))
        have = [k for k in range(4) if rows[k]["plan"]]; votes = []
        def cast(k):
            o = have[:]; random.Random(f"menus:{t}:{k}").shuffle(o); L = dict(zip("ABCD", o))
            try: v, _, calls = ask(ctx, B, specs[k], vote_prompt(P, {x: rows[j]["plan"] for x, j in L.items()}), SCHEMA_VOTE, read_vote("".join(L)), {"serve": "A", "least": "B", "why": "x"})
            except B.ProviderError as e: return {"who": names[k], "stopped": str(e)[:300]}
            return {"who": names[k], "letters": {x: names[j] for x, j in L.items()}, "serve": names[L[v["serve"]]] if v else None, "least": names[L[v["least"]]] if v else None, "why": v and v["why"], "calls": calls}
        if len(have) > 1:
            with ThreadPoolExecutor(4) as ex: votes = list(ex.map(cast, range(4)))
        write(f"try{t}-votes.json", votes)
        return {"try": t, "ai": rows, "votes": [{x: v.get(x) for x in ("who", "serve", "least", "why")} for v in votes]}

    with ThreadPoolExecutor(3) as ex: summ["tries"] = list(ex.map(attempt, range(1, a.tries + 1)))
    summ["completed"] = all(r["plan"] and not r["stopped"] for t in summ["tries"] for r in t["ai"]) and all(len(t["votes"]) == 4 and all(v["serve"] for v in t["votes"]) for t in summ["tries"])
    summ["result"] = result(P, summ["tries"], names)
    summ.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)}); write("summary.json", summ)
    for n, r in summ["result"].items(): print(f"{n}: totals {r['totals']}, middle {r['middle']}, passed {r['passed']} of {a.tries}, menu votes {r['votes']}", flush=True)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}", flush=True)
    sys.exit(0 if summ["completed"] else 1)


def result(P, tries, names):
    """Official total = the middle of the three tries. A try without a passing plan counts as the worst possible, so two passing tries are needed."""
    out = {}
    for n in names:
        t = [r["check"]["receipt"]["total"] if r["best_round"] else None for a in tries for r in a["ai"] if r["who"] == n]; s = sorted(t, key=lambda v: 9e9 if v is None else v)
        out[n] = {"totals": t, "middle": s[len(s) // 2], "passed": sum(v is not None for v in t), "votes": sum(v["serve"] == n for a in tries for v in a["votes"])}
    return out


def write_pack(folder):
    P = load(folder); out = "\n".join(["# Four AIs feed a family of four: what each AI reads", "", "Printed by grocery.py from grocery.json. A contest on paper, not advice for a real family.", "",
        "Shelf prices: Open Prices by Open Food Facts contributors (openfoodfacts.org), Open Database License. Ad prices: USDA weekly retail reports, Southwest region. Averages: Bureau of Labor Statistics.", "", "```", plan_prompt(P), "```", ""])
    with open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8") as f: f.write(out)
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--gate":
        import unittest; sys.path.insert(0, HERE); import test_grocery
        sys.exit(not unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromModule(test_grocery)).wasSuccessful())
    write_pack(sys.argv[1])
