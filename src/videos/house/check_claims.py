"""Recounts every number and quote in the $100,000 house script from the saved run. python3 src/videos/house/check_claims.py (from the repo root)"""
import json, re, collections as C
R = "experiments/runs/house-1/"
N = {"Claude": "claude-haiku-5-5", "GPT": "gpt-6-1-terra", "Grok": "grok-4-7", "Gemini": "gemini-4-hydrogen"}
S = json.load(open(R + "summary.json")); H = json.load(open("experiments/cfp/house-2027/house.json")); calls = [json.loads(l) for l in open(R + "calls.jsonl")]; rules = open(R + "rules.txt").read()
bad = n = 0
def ok(what, got, want):
    global bad, n
    n += 1
    if got != want: bad += 1; print("WRONG", what, "got", got, "want", want)
quote = lambda what, text, part: ok(what, part.lower() in text.lower(), True)
T = S["tries"]; one = T["1"]; F = {a: one["first"][m] for a, m in N.items()}; Z = {a: one["final"][m] for a, m in N.items()}; K = one["combined"]; con = S["contractor"]
who = {b: a for a, b in N.items()}; rep = lambda g: g["report"]; every = lambda g, *k: [rep(g[a])[k[0]] if len(k) == 1 else rep(g[a])[k[0]][k[1]] for a in N]
ok("run", (S["completed"], len(calls), round(S["usd_total"], 2), len(T)), (True, 93, 0.68, 3))
ok("size", {a: (one["size"][m] or {}).get("square_feet") for a, m in N.items()}, {"Claude": 400, "GPT": None, "Grok": 600, "Gemini": 500})
z = [c for c in calls if c["stage"] == "size" and c["who"] == N["GPT"]]
ok("GPT zero", (sorted({str(c["try"]) for c in z}), {json.loads(re.search(r"\{.*\}", c["reply"], re.S)[0])["square_feet"] for c in z}), (["1", "2", "3"], {0}))
ok("GPT quote", any("a normal contractor could not deliver a move-in-ready new house" in c["reply"] for c in z if str(c["try"]) == "1"), True)
ok("lot costs", sum(int(x.replace(",", "")) for x in re.findall(r"^- [^\n]*: \$([\d,]+)$", rules.split("fixed costs for every house:")[1].split("Every house also gets")[0], re.M)), 23075)
ok("contractor", (con["biggest_for_budget_sqft"], rep(con)["cash"], rep(con)["sqft"], rep(con)["owner_hours"], rep(con)["total"], [r["kind"] for r in con["design"]["rooms"]].count("bedroom")), (375, 101939, 400, 0, 58.3, 1))
ok("wall kinds", len(re.findall(r"^- ", rules.split('WALLS ("walls")')[1].split('siding ("siding")')[0], re.M)), 15)
ok("walls ever used", set(m[1] for c in calls for m in [re.search(r'"walls":\s*"(\w+)"', c["reply"])] if m), {"modular", "stud_2x6"})
ok("first walls", {a: F[a]["design"]["walls"] for a in N}, {"Claude": "modular", "GPT": "modular", "Grok": "modular", "Gemini": "stud_2x6"})
ok("first cash", {a: (rep(F[a])["cash"], rep(F[a])["sqft"]) for a in N}, {"Claude": (93033, 480), "GPT": (87659, 400), "Grok": (96773, 400), "Gemini": (97392, 576)})
ok("extras", (F["Claude"]["design"]["wood_stove"], [F[a]["design"]["wood_stove"] for a in ("GPT", "Grok", "Gemini")], F["Grok"]["design"]["solar_kw"], min(N, key=lambda a: rep(F[a])["bill_year"])), (True, [False] * 3, 3, "Grok"))
pr = [x["problems"] for x in F["Gemini"]["answers"]]; ok("Gemini tries", (len(pr), "kitchen" in str(pr[0]), "$110,540" in str(pr[1])), (3, True, True))
ok("Gemini hours", (rep(F["Gemini"])["owner_hours"], round(701 / 32), {"siding", "drywall", "cabinets"} <= set(F["Gemini"]["design"]["owner_tasks"])), (701, 22, True))
ok("105 F", all(rep(g[a])["energy"]["heat_month"]["max_f"] < 80 for g in (F, Z) for a in N), True)
ok("cold week, Gemini", [rep(g["Gemini"])["energy"]["cold_week"]["min_f"] for g in (F, Z)], [61.6, 66.9]); ok("cold week, others", all(rep(F[a])["energy"]["cold_week"]["min_f"] >= 65 for a in ("Claude", "GPT", "Grok")), True)
ok("cold blackout first", {a: rep(F[a])["energy"]["outage_cold"]["min_f"] for a in N}, {"Claude": 66.3, "GPT": 32.5, "Grok": 35.4, "Gemini": 27.5})
ok("cold blackout final", {a: rep(Z[a])["energy"]["outage_cold"]["min_f"] for a in N}, {"Claude": 66.4, "GPT": 66.4, "Grok": 66.7, "Gemini": 27.5})
at = {(who[m], who[q["about"]]): q for m, v in one["attacks"].items() for q in v}
quote("Claude on GPT", at["Claude", "GPT"]["weakness"], "a real safety failure"); quote("Claude on Grok", at["Claude", "Grok"]["weakness"], "The bill savings do not cover that"); quote("GPT on Gemini", at["GPT", "Gemini"]["fix"], "replacing the 12,000-BTU mini-split with a wood stove")
dif = lambda a: {k for k, v in F[a]["design"].items() if v != Z[a]["design"][k]} - {"why", "idea", "name", "rooms"}
ok("GPT change", dif("GPT"), {"wood_stove"}); ok("Grok change", (dif("Grok"), Z["Grok"]["design"]["solar_kw"], Z["Grok"]["design"]["wood_stove"]), ({"wood_stove", "solar_kw"}, 0, True)); ok("Gemini change", (dif("Gemini"), Z["Gemini"]["design"]["heating_cooling"]), ({"heating_cooling"}, "minisplit_18k"))
ok("Claude ties", (F["Claude"]["design"]["tornado_connections"], Z["Claude"]["design"]["tornado_connections"]), (False, True)); quote("Claude shelter", Z["Claude"]["design"]["why"], "would push the price past $100,000")
ok("hot blackout", [rep(Z[a])["energy"]["outage_heat"]["unsafe_hours"] for a in N], [122, 133, 127, 117])
ok("scores", {a: rep(Z[a])["total"] for a in N}, {"Claude": 64.9, "GPT": 64.3, "Grok": 65.7, "Gemini": 63.3})
g = Z["Grok"]["design"]; ok("Grok house", (g["length_ft"], g["width_ft"], g["wood_stove"], g["storm_shelter"], rep(Z["Grok"])["cash"], sorted(r["kind"] for r in g["rooms"])), (20, 20, True, True, 94484, ["bath", "bedroom", "kitchen", "living"]))
ok("winners", [who[T[t]["ranking"][0][0]] for t in "123"], ["Grok", "GPT", "Claude"]); ok("Grok out", (T["2"]["first"][N["Grok"]]["design"], len(T["2"]["first"][N["Grok"]]["answers"])), (None, 4))
ok("owner manages", {x["design"]["owner_manages"] for t in T.values() for x in t["final"].values() if x["design"]}, {True}); ok("200 hours", "the owner runs the job, 200 hours" in rules, True)
ok("contractor price", {a: rep(Z[a])["contractor_price"] for a in N}, {"Claude": 111094, "GPT": 107449, "Grok": 108657, "Gemini": 131654})
ok("own 50", (rep(con)["own"]["50"], rep(Z["Grok"])["own"]["50"], rep(F["GPT"])["own"]["50"], rep(Z["GPT"])["own"]["50"], rep(K)["own"]["50"]), (223932, 210032, 199497, 211597, 222583))
ok("cheapest to own", min([rep(x[a])["own"]["50"] for x in (F, Z) for a in N] + [rep(K)["own"]["50"]] + [p["report"]["own"]["50"] for p in K["proposals"].values()]), 199497); ok("GPT hair", (rep(F["GPT"])["total"], rep(Z["GPT"])["total"]), (64.4, 64.3))
pp = {who[m]: p for m, p in K["proposals"].items()}
ok("proposals", {a: (p["report"]["sqft"], p["design"]["wood_stove"], p["design"]["storm_shelter"]) for a, p in pp.items()}, {"Claude": (400, True, True), "GPT": (400, True, True), "Grok": (400, True, True), "Gemini": (480, True, False)}); quote("Gemini proposal", pp["Gemini"]["design"]["why"], "while preserving the larger living space")
L = {v: who[m] for m, v in K["letters"].items()}; V = K["votes"][0]
ok("votes", ({who[m]: L[v["best"]] for m, v in V.items()}, len(K["votes"]), K["accepted_by"], K["agreed"], who[K["proposed_by"]], all("Y" in v["accept"] for v in V.values()), L["Y"]), ({"Claude": "Gemini", "GPT": "Gemini", "Grok": "Gemini", "Gemini": "Claude"}, 1, 4, True, "Gemini", True, "Gemini")); quote("Gemini vote", V[N["Gemini"]]["why"], "avoids dropping the storm shelter")
d, r = K["design"], rep(K)
ok("agreed house", (d["length_ft"], d["width_ft"], r["sqft"], r["cash"], r["total"], r["bill_year"], rep(con)["bill_year"], d["foundation"], d["wood_stove"], d["fresh_air_machine"], d["storm_shelter"], r["wind_mph"]), (24, 20, 480, 99281, 66.2, 659, 1006, "stem_slab", True, True, False, 135))
ok("rooms", {x["kind"]: (x["x"], x["y"], x["w"], x["d"]) for x in d["rooms"]}, {"bedroom": (0, 0, 10, 12), "bath": (10, 0, 5, 8), "hall": (10, 8, 5, 4), "laundry": (15, 0, 9, 12), "living": (0, 12, 12, 8), "kitchen": (12, 12, 12, 8)})
ok("best", max(rep(x[a])["total"] for x in (F, Z) for a in N) < 66.2, True); ok("tie", (223932 - 222583, 100000 - 99281), (1349, 719))
ok("blackout", (r["energy"]["outage_cold"]["min_f"], rep(con)["energy"]["outage_cold"]["min_f"]), (66.5, 23.5)); ok("shelter price", "storm_shelter: $3000 material + $900 labor" in rules, True)
ok("all runs", [(t["combined"]["agreed"], t["combined"]["accepted_by"], t["combined"]["design"]["storm_shelter"]) for t in T.values()], [(True, 4, False)] * 3)
print(f"{n - bad} of {n} checks right"); raise SystemExit(bool(bad))
