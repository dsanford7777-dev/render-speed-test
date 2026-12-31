"""Recounts every number and quote in the ambulance script from the saved run. python3 src/videos/ambulance/check_claims.py (from the repo root)"""
import csv, json, sys
sys.path.insert(0, "experiments/cfp"); import ambulance as A
R = "experiments/runs/ambulance-1/"; J = lambda f: json.load(open(R + f))
S, V, L, M = J("summary.json"), J("replay-2026.json"), J("replay-2026-simple-list.json"), J("replay-2026-mix.json"); P = A.load("experiments/cfp/ambulance-sf")
N = {"Claude": "claude-haiku-5-5", "GPT": "gpt-6-1-terra", "Grok": "grok-4-7", "Gemini": "gemini-4-hydrogen"}; T = V["today"]; bad = n = 0
def ok(what, got, want, tol=0.06):
    global bad, n; n += 1
    same = all(abs(a - b) <= tol for a, b in zip(got, want)) and len(got) == len(want) if isinstance(want, (list, tuple)) and want and all(isinstance(q, (int, float)) for q in [*want, *got]) else (abs(got - want) <= tol if isinstance(want, float) else got == want)
    if not same: bad += 1; print("WRONG", what, "got", got, "want", want)
r = lambda a, k, s="final": [t[N[a]][s][k] for t in V["tries"]]; av = lambda a, k, s="final": sum(r(a, k, s)) / 3
p = lambda a, t, s="final": S["tries"][t - 1]["plans"][N[a]][s]; ar = lambda a, h, s="final": [t[N[a]][s]["areas"][h] for t in V["tries"]]
said = lambda a, t: S["tries"][t - 1]["plans"][N[a]]["said"]
def quote(what, text, part): ok(what, part.lower() in text.lower(), True)
def review(t, by, on):
    k = list(N.values()).index(N[by]); x = [q for q, w in S["tries"][t - 1]["letters"][k].items() if w == N[on]][0]; return J(f"try{t}-2-review.json")[k]["plan"]["reviews"][x]["biggest_flaw"]
c = [(q["calendar_month"][:7], float(q["actual"])) for q in csv.DictReader(open(R + "city-score.csv")) if q["actual"]]
ok("goal last met", max(m for m, v in c if v >= .9), "2023-07"); ok("months missed since", len([1 for m, v in c if m > "2023-07"]), 40); ok("newest month", max(c)[0], "2026-11")
ok("complete", (S["completed"], S["model_calls"], S["usd_total"]), (True, 51, 0.7123))
ok("Gemini", r("Gemini", "pct10"), [88.6, 87.6, 87.4]); ok("Claude", r("Claude", "pct10"), [84.53, 85.44, 82.48]); ok("Grok", r("Grok", "pct10"), [87.5, 86.3, 76.1]); ok("GPT", r("GPT", "pct10"), [62.9, 81.4, 78.1])
ok("means", [av(a, "pct10") for a in N], [84.15, 74.14, 83.32, 87.86]); ok("today", [T["pct10"], V["real"]["pct10"]], [84.03, 85.37]); ok("only Gemini beats today every time", [a for a in N if min(r(a, "pct10")) > T["pct10"]], ["Gemini"])
ok("limit", (P["hours_limit"], P["max_on_duty"], S["hours_limit"]), (3500, 35, 3500)); ok("today hours", round(T["hours"]), 3543)
nb = P["facts"]["neighborhoods"]; ok("Tenderloin busiest", (nb[0]["name"], nb[0]["urgent"]), ("Tenderloin", 194.3))
ok("Tenderloin", [T["areas"]["Tenderloin"], sum(ar("Claude", "Tenderloin")) / 3, sum(ar("Gemini", "Tenderloin")) / 3], [88.0, 96.2, 95.4], .45); ok("Lakeshore", [T["areas"]["Lakeshore"], *ar("Claude", "Lakeshore")], [65.7, 34, 39, 25], .5)
ok("Lakeshore Claude first try 1", [ar("Claude", "Lakeshore", "first")[0], ar("Claude", "Lakeshore")[0]], [31, 34], .5); ok("Lakeshore Grok about as good or better", min(ar("Grok", "Lakeshore")[:2]) >= T["areas"]["Lakeshore"] - .5, True)
code = {q["code"]: q["area"] for q in P["facts"]["places"]}
ok("Claude first places", [code[x] for x in p("Claude", 1)["posts"]["b12"][:3]], ["Tenderloin", "South of Market", "Mission"]); ok("Claude added S19 at the end", ("S19" in p("Claude", 1, "first")["posts"]["b12"], p("Claude", 1)["posts"]["b12"][-2:]), (False, ["S19", "S44"]))
quote("Grok on Claude", review(1, "Grok", "Claude"), "no S19 Lakeshore or S44 Visitacion"); quote("Gemini on Claude", review(1, "Gemini", "Claude"), "Visitacion Valley")
ok("Grok plan name", p("Grok", 2, "first")["plan_name"], "Outer posts, peak crews"); ok("Grok list", [code[x] for x in p("Grok", 2)["posts"]["b12"][:6]], ["Tenderloin", "South of Market", "Mission", "Bayview Hunters Point", "Sunset/Parkside", "Outer Richmond"])
ok("Grok try 3", ({len(x) for x in p("Grok", 3, "first")["posts"].values()}, {len(x) for x in p("Grok", 3)["posts"].values()}, A.peak(p("Grok", 3, "first")), A.hours(p("Grok", 3, "first")), A.hours(p("Grok", 3))), ({5}, {10}, 25, 2840, 2840)); quote("Grok incorrect", said("Grok", 3)["criticism_rejected"], "The unused hours claim is incorrect"); quote("unused hours review", review(3, "Gemini", "Grok"), "660 of 3,500 weekly hours unused")
quote("GPT on Claude", review(1, "GPT", "Claude"), "peak is 43"); quote("GPT on Grok", review(1, "GPT", "Grok"), "4,100 hours"); quote("GPT on Gemini", review(1, "GPT", "Gemini"), "39 ambulances")
ok("they were right", (A.peak(p("Claude", 1, "first")), A.hours(p("Grok", 1, "first")), A.peak(p("Gemini", 1, "first"))), (29, 3500, 34))
for a, w in (("Claude", "43 is wrong"), ("Grok", "not 4,100"), ("Gemini", "39-unit")): quote("answer " + a, said(a, 1)["criticism_rejected"], w)
ok("GPT hours", (A.hours(p("GPT", 1, "first")), A.hours(p("GPT", 1))), (3480, 2456)); ok("six ambulances", (3480 - 2456) / 168, 6.1); ok("GPT first", [r("GPT", "pct10", "first")[0]], [84.9]); ok("GPT median", [r("GPT", "median", "first")[0], r("GPT", "median")[0]], [5.63, 7.69])
quote("weekend Claude", review(1, "Claude", "GPT"), "only 15 ambulances"); quote("weekend Gemini", review(1, "Gemini", "GPT"), "stuck at 15"); quote("GPT claims", said("GPT", 1)["what_changed"], "added 14 weekday daytime crews, 10 weekday evening crews, and 13 weekend daytime crews, and raised the reserve from 2 to 4"); quote("GPT 3,464", p("GPT", 1)["why"], "3,464 weekly"); ok("GPT expected", p("GPT", 1)["expected_percent"], 86.5)
ok("Gemini rules", {(p("Gemini", t)["reserve"], p("Gemini", t)["move_up"]) for t in (1, 2, 3)}, {(4, True)}); ok("Gemini hours", [A.hours(p("Gemini", t)) for t in (1, 2, 3)], [3490, 3494, 3452])
for t in (1, 2, 3): ok("Gemini downtown first, then corners", ([code[x] for x in p("Gemini", t)["posts"]["b12"][:3]], {"Bayview Hunters Point", "Sunset/Parkside", "Outer Richmond"} <= {code[x] for x in p("Gemini", t)["posts"]["b12"][:9]}), (["Tenderloin", "South of Market", "Mission"], True))
ok("Gemini gains and losses", [sum(ar("Gemini", h)) / 3 - T["areas"][h] for h in ("Lakeshore", "Inner Sunset", "Outer Richmond")], [3.3, -9.5, -7.0])
d = [t[w]["final"]["pct10"] - t[w]["first"]["pct10"] for t in V["tries"] for w in N.values()]; ok("reviews", (sum(x > 0 for x in d), sum(0 < x < 3 for x in d), round(min(d))), (9, 7, -22))
ok("slow hospitals", [T["slow_hospitals"], av("Gemini", "slow_hospitals")], [78.9, 82.7]); ok("crews missing", [T["crews_missing"], av("Gemini", "crews_missing"), av("GPT", "crews_missing")], [78.1, 81.7, 64.0]); ok("mass", [T["mass"], av("Gemini", "mass")], [47.2, 57.3]); ok("Gemini best at mass", max(N, key=lambda a: av(a, "mass")), "Gemini")
ok("nobody at 90", max(x for a in N for x in r(a, "pct10")) < 90, True)
h = lambda a: [A.hours(p(a, t, "no_limit")) for t in (1, 2, 3)]; ok("no limit GPT", h("GPT"), [3100, 3472, 2974]); ok("no limit Claude", h("Claude"), [3220, 1744, 3156])
q = p("Claude", 2, "no_limit"); ok("lean fleet", (q["plan_name"], q["expected_percent"]), ("Peak-weighted lean fleet", 90)); quote("did not simulate", q["weak_spot"], "I did not simulate this"); quote("guesses", q["weak_spot"], "guesses"); x = V["tries"][1][N["Claude"]]["no_limit"]; ok("lean result", [x["pct10"], x["busy"]], [35.1, 99], .5)
w = sorted((A.hours(p(a, t, "no_limit")), a) for a in N for t in (1, 2, 3) if r(a, "pct10", "no_limit")[t - 1] >= 90); ok("over 90", w, [(3940, "Gemini"), (4052, "Gemini"), (4180, "Grok")]); ok("2 to 3 more", (3940 - 3500) / 168, 2.6)
ok("our list", [L["pct10"], L["half_follow"], L["hours"]], [90.56, 87.7, T["hours"]]); ok("Gemini half", av("Gemini", "half_follow"), 85.84)
mm = M["list_on_city_shifts"]; ok("lists on city shifts", (all(v > T["pct10"] for a in mm.values() for v in a), min(mm[N["Gemini"]]) > 89.48, all(mm[N[a]][i] > r(a, "pct10")[i] for a in N for i in range(3))), (True, True, True))
print(f"{n} checks, {bad} wrong"); sys.exit(bad > 0)
