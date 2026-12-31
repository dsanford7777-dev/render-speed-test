"""Recounts the numbers and quotes in the careers script from the saved runs. python3 src/videos/careers/check_claims.py (from the repo root)"""
import copy, contextlib, io, json, os, sys
os.chdir("experiments/cfp"); sys.path.insert(0, "."); sys.argv = ["x", "../runs/careers-1b"]
with contextlib.redirect_stdout(io.StringIO()):
    from score_careers import *
N = {"Claude": "claude-haiku-5-5", "GPT": "gpt-6-1-terra", "Grok": "grok-4-7", "Gemini": "gemini-4-hydrogen"}; bad = n = 0
def ok(what, got, want, tol=0):
    global bad, n; n += 1
    g, w = (got, want) if isinstance(got, (list, tuple)) else ([got], [want])
    if len(g) != len(w) or any((abs(a - b) > tol) if isinstance(b, (int, float)) and not isinstance(b, bool) else a != b for a, b in zip(g, w)): bad += 1; print("WRONG", what, "got", got, "want", want)
row = lambda a, k, y: S[N[a]][k]["rows"][y - 1]; fam = lambda a, k="family": S[N[a]][k]
ok("family", [fam(a) for a in N], [268000, 375000, 242000, 480000], 500); ok("totals", [fam(a, "total") for a in N], [39, 56, 25, 79.6], .2)
ok("half", fam("Grok") / fam("Gemini"), .5, .01); ok("lead", fam("Gemini") - fam("GPT"), 105000, 500); ok("Luke share", S[N["Gemini"]]["Luke"]["net"], 298621)
ok("year 1", [row("Gemini", "Luke", 1)["pay"], row("Gemini", "Maya", 1)["pay"]], [40030, 8640]); ok("year 4", [row("Gemini", "Luke", 4)["net"], row("Gemini", "Maya", 4)["net"]], [114000, -53000], 400)
ok("gap", row("Gemini", "Luke", 4)["net"] - row("Gemini", "Maya", 4)["net"], 167000, 500); ok("campus debts", [row("Grok", "Maya", 4)["net"], row("Claude", "Maya", 4)["net"]], [-105000, -85000], 500)
ok("own loans", [row(a, "Maya", 4)["student_debt"] for a in ("Claude", "Grok", "Gemini")], [28487] * 3, 5); ok("pay", [row("Gemini", "Maya", 5)["pay"], row("Gemini", "Maya", 10)["pay"], row("Gemini", "Luke", 10)["pay"]], [66000, 102000, 77000], 300)
ok("Grok loans gone", row("Grok", "Maya", 10)["student_debt"] + row("Grok", "Maya", 10)["parent_debt"], 0)
ok("Mayas", [S[N[a]]["Maya"]["net"] for a in N], [121579, 174141, 105915, 161061]); ok("bad family", [fam(a, "family_bad") for a in N], [36128, 89824, -15882, 70398]); ok("bad total", [fam(a, "total_bad") for a in N], [70.8, 77.1, 51.6, 75.7])
badnet = lambda a, k: C.project(M, plans[N[a]][k], True)[-1]
ok("bad: Gemini Maya owes, ChatGPT's two do not", [badnet("Gemini", "Maya")["net"] < 0, badnet("GPT", "Maya")["net"] > 0, badnet("GPT", "Luke")["net"] > 0], [True] * 3)
cu = lambda a, b, k="Luke": C.catch_up(M, plans[N[a]]["Maya"], plans[N[b]][k])
ok("catch up", [cu("Gemini", "Gemini"), cu("Gemini", "GPT"), cu("Grok", "Gemini")], [16, 11, 20])
p90 = {k: o["path"]["pay"]["p90"] for k, o in P["options"].items()}; final = {id(plans[N[a]][k]): plans[N[a]][k]["pay"]["p90"] for a in N for k in C.KIDS}; ok("press lowest top pay", min(final.values()), 65430)
ok("openings", [P["options"][k]["path"]["facts"]["openings"] for k in ("elec-1141", "civil-ou-home", "cad-occc")], [920, 170, 140]); ok("entry pay", [P["options"][k]["path"]["pay"]["p10"] for k in ("diesel-ft", "auto-ft")], [38810, 31640])
ai = lambda a, k: plans[N[a]][k]["facts"]["ai_share"]; ok("AI share", [ai("Gemini", "Luke"), ai("GPT", "Luke"), ai("Gemini", "Maya"), ai("Grok", "Maya"), ai("GPT", "Maya")], [25.3, 34.3, 53.1, 54.1, 65.4], .06); ok("drafting worst", max(ai(a, k) for a in N for k in C.KIDS), ai("GPT", "Maya"))
q = copy.deepcopy(plans); q[N["Claude"]]["Luke"]["scale"] = q[N["Gemini"]]["Luke"]["scale"]; q[N["Claude"]]["Luke"]["rate_after"] = q[N["Gemini"]]["Luke"]["rate_after"]; T = C.score(M, F, q); ok("Claude second, Gemini first on electrician pay", sorted(N, key=lambda a: -T[N[a]]["total"])[:2], ["Gemini", "Claude"]); print("Claude on electrician pay", T[N["Claude"]]["total"])
q = copy.deepcopy(plans); q[N["Gemini"]]["Luke"]["rate_after"] = None; T = C.score(M, F, q); ok("no union rate", [T[N["Gemini"]]["total"], T[N["GPT"]]["total"]], [80.6, 76.8], .1)
q = copy.deepcopy(plans); q[N["Gemini"]]["Maya"]["costs"] = [800] * 4; T = C.score(M, F, q); d = T[N["Gemini"]]["Maya"]["net"] - 161061; print("Onward: Maya", d + 161061, "better by", d); ok("Onward", d, 40000, 3000)
R = "../runs/careers-1b/"; f = {x["who"]: x["answer"] for x in json.load(open(R + "finals.json"))}; V = [v for v in json.load(open(R + "votes.json")) if v["answer"]]
ok("switches", ["".join(f[N[a]][k]["choice"][0] for k in C.KIDS) for a in N], ["fr", "rr", "fr", "ff"]); ok("guesses", [f[N["Gemini"]]["guess_luke"], f[N["GPT"]]["guess_luke"], f[N["GPT"]]["guess_maya"]], [125000, 0, 0])
ok("quote", "The auto program is a better trade in the long run, but that campus is almost two hours away" in f[N["Grok"]]["Luke"]["pitch"], True)
own = lambda v, w: v["letters"][v["answer"][w]] == v["who"]; who = lambda k: [v["letters"][v["answer"]["take"]] for v in V if v["kid"] == k and not own(v, "take")]
ok("votes", [who("Maya").count(N["Gemini"]), len(who("Maya")), who("Luke").count(N["Gemini"]), len(who("Luke")), who("Luke").count(N["GPT"])], [5, 7, 5, 8, 3])
ok("home in all five reasons", sum("home" in v["answer"]["why"].lower() for v in V if v["kid"] == "Maya" and v["letters"][v["answer"]["take"]] == N["Gemini"] and not own(v, "take")), 5)
ok("own plan never", [sum(own(v, "never") for v in V if v["who"] == N[a] and v["kid"] == k) for a, k in (("Claude", "Maya"), ("Grok", "Luke"))], [3, 2]); ok("only two such AIs, plus GPT once", sum(own(v, "never") for v in V), 6)
one = json.load(open("../runs/careers-1a/picks.json")); L = one if isinstance(one, list) else one.get("picks", one)
flat = [x for x in (L if isinstance(L, list) else [])]; ok("12 tries", len(flat), 12); ok("four-year degree for Maya", sum(x["answer"]["Maya"]["first"]["kind"] == "four-year college" for x in flat), 12); print({x["answer"]["Maya"]["first"]["career"] for x in flat}, {(x["answer"]["Luke"]["first"]["kind"], x["answer"]["Luke"]["first"]["career"]) for x in flat})
print(n, "checks,", bad, "wrong")
