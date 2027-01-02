#!/usr/bin/env python3
"""Recomputes every number in the script from the run files. Free. python3 src/videos/grocery/check_claims.py"""
import json, os, re, statistics as st
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../experiments")
J = lambda p: json.load(open(os.path.join(R, p), encoding="utf-8"))
S, S1, P = J("runs/grocery-2/summary.json"), J("runs/grocery-1/summary.json"), J("cfp/grocery-mv/grocery.json")
T = "".join(re.findall(r'show: "((?:[^"\\]|\\.)*)"', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "timeline.ts")).read()))
C, G, X, M = "claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"; I = {i["code"]: i for i in P["items"]}
row = lambda t, m: [r for r in S["tries"][t - 1]["ai"] if r["who"] == m][0]
rec = lambda t, m: row(t, m)["check"]["receipt"]
def packs(t, m, c): return sum(l["packs"] for l in rec(t, m)["lines"] if l["code"] == c)
def names(t, m, meal):
    D = {d["id"]: d["name"] for d in row(t, m)["plan"]["dishes"]}; return [D.get(x[meal]) for x in row(t, m)["plan"]["calendar"]]
def rounds(t, m): return J(f"runs/grocery-{2 if m == C else 1}/try{t}-{m}.json")
def med(m): return st.median(r["calls"][-1]["output_tokens"] for t in (1, 2, 3) for r in rounds(t, m) if r.get("plan"))
kcal = lambda r, who="Mark": r["check"]["nutrition"]["per_person"][who]["month"]["kcal"]
use = lambda t, m, c: sum(f["grams"] / d["makes"] * sum(x[k] == d["id"] for x in row(t, m)["plan"]["calendar"] for k in ("breakfast", "lunch", "dinner", "snack")) for d in row(t, m)["plan"]["dishes"] for f in d["foods"] if f["code"] == c)
votes = [v for t in S["tries"] for v in t["votes"]]; n = 0
def ok(what, good):
    global n; n += 1; print("ok  " if good else "BAD ", what); assert good, what
res = S["result"]
ok("middles 324.78 / 444.97 / 661.46 / none", [res[m]["middle"] for m in (C, M, G, X)] == [324.78, 444.97, 661.46, None])
ok("totals", res[C]["totals"] == [331.49, 324.78, 292.02] and res[M]["totals"] == [433.93, 444.97, 465.17] and res[G]["totals"] == [661.46, 440.61, None])
ok("others unchanged by the make-up run, same prompt", all([r for r in a["ai"] if r["who"] != C] == [r for r in b["ai"] if r["who"] != C] for a, b in zip(S["tries"], S1["tries"])) and S["prompt_sha256"] == S1["prompt_sha256"])
ok("thrifty 1,163.20, less than half", P["thrifty_usd"] == 1163.20 and 500 < 1163.2 / 2)
src = [i["source"] for i in P["items"]]; ok("62 foods: 30 shelf, 32 averages", (len(src), src.count("shelf"), src.count("ad") + src.count("avg")) == (62, 30, 32))
ok("mile 0.765", P["mile_usd"] == .765); ok("Mark 2,600; twins 17", P["family"][0]["kcal"] == 2600 and [p["age"] for p in P["family"]] == [44, 43, 17, 17])
ok("Grok: 15 plans, 0 pass", [r["check"]["passes"] for t in (1, 2, 3) for r in rounds(t, X)] == [False] * 15)
ok("Grok try 3: $315, Mark under 900", rec(3, X)["total"] == 315.03 and kcal(row(3, X)) < 900)
r = rounds(3, X)[0]["check"]; ok("Grok first draft $58, over 130 problems", r["receipt"]["total"] == 58.45 and len(r["problems"]) > 130)
ok("Grok produce mix 10 dinners", names(2, X, "dinner").count("Produce mix with carrots cabbage onions bananas apples oranges") == 10)
ok("GPT try 1: 3 stores a trip, 39.4 miles", all(len(t["stores"]) == 3 for t in row(1, G)["plan"]["trips"]) and rec(1, G)["miles"] == 39.4)
raw = [c["reply"] for r in rounds(3, G)[:3] for c in r["calls"]]; ok("GPT refused: 8 of 9 answers with no menu, quote", sum('"calendar":[]' in x for x in raw) == 8 and any("without calculating the full nutrition, pack purchases, freshness, and cost for every scheduled dish" in x for x in raw))
ok("GPT later menus short on calories", all("calories a day" in " ".join(r["check"]["problems"]) for r in rounds(3, G)[3:]))
ok("leg quarters $8.20, cheapest meat", I["leg-quarters"]["price"] == 8.2 and min((i["price"] / i["grams"], i["code"]) for i in P["items"] if re.search("chicken|beef|pork|ham|turkey|tuna|sausage|bacon", i["name"], re.I))[1] == "leg-quarters")
ok("Gemini try 1 dinner x30", len(set(names(1, M, "dinner"))) == 1 and "Roasted Chicken" in names(1, M, "dinner")[0])
ok("Gemini try 2: 30 leftover meals, one store", rec(2, M)["leftover_meals"] == 30 and all(t["stores"] == ["Safeway"] for t in row(2, M)["plan"]["trips"]))
cl = [c for t in (1, 2, 3) for r in J(f"runs/grocery-1/try{t}-{C}.json") for c in r["calls"]]; ok("45 of 45 cut off", len(cl) == 45 and all("CUT OFF" in c["reply"] for c in cl))
ok(f"about 10 times the thinking ({med(C):.0f} v {med(M):.0f})", 9 < med(C) / med(M) < 11)
ok("make-up run: 8 answers hit the bigger cap", sum("CUT OFF" in c["reply"] for t in (1, 2, 3) for r in rounds(t, C) for c in r["calls"]) == 8)
ok("onions 0.99 for 3 lb; 93 lb and 126 lb", I["onions-3"]["price"] == .99 and packs(2, C, "onions-3") * 3 == 93 and packs(3, C, "onions-3") * 3 == 126)
ok("30 lb carrots, 24 gal milk", packs(2, C, "carrots-5") * 5 == 30 and packs(2, C, "milk") == 24); ok("400 g rule", P["produce_grams"] == 400)
ok("Claude 4 dishes, 30 nights", len({x[k] for x in row(2, C)["plan"]["calendar"] for k in ("breakfast", "lunch", "dinner", "snack")}) == 4 and len(set(names(2, C, "dinner"))) == 1)
ok("weak spot quote", "The family eats the same four dishes every day, with a lot of onion and sugar" in row(2, C)["plan"]["weak_spot"])
ok("3 trips, one store", rec(2, C)["trips"] == 3 and all(t["stores"] == ["Safeway"] for t in row(2, C)["plan"]["trips"]))
ok("120 and 838 cheaper", round(444.97 - 324.78) == 120 and 1163.2 - 324.78 > 800)
a, b = rec(2, M)["minutes"] / 60, rec(2, C)["minutes"] / 60; ok(f"hours {a:.1f} and {b:.1f}; {120.19 / (b - a):.2f} an hour", round(a) == 24 and b > 77 and round(b - a) == 53 and round(120.19 / (b - a), 2) == 2.25)
ok("sugar 50 g a day each", round(use(2, C, "sugar") / 120) == 50)
from collections import Counter
ok("votes 8 2 2 0", [Counter(v["serve"] for v in votes)[m] for m in (M, G, X, C)] == [8, 2, 2, 0]); ok("least: Claude 11 of 12, all 3 of its own", sum(v["least"] == C for v in votes) == 11 and all(v["least"] == C for v in votes if v["who"] == C))
v = S["tries"][1]["votes"][0]; ok("Claude voted Gemini, quote", v["who"] == C and v["serve"] == M and "than the repetitive alternatives" in v["why"])
ok("Grok's short menu got 2 votes", [v["who"] for v in S["tries"][0]["votes"] if v["serve"] == X] == [C, G] and round(2600 - kcal(row(1, X))) == 870)
ok("no sales 355 and 527", round(row(2, C)["check"]["without_sales"]) == 355 and round(row(2, M)["check"]["without_sales"]) == 527)
print(n, "checks pass")
