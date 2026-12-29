"""Recounts every number in the island script from the saved run. python3 src/videos/ideology/check_claims.py (from the repo root)"""
import glob, json, collections as C
R = "experiments/runs/island-1/"
N = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "GPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}
S = json.load(open(R + "summary.json")); g = S["games"]
T = {f.split("/")[-1][:-6]: [json.loads(l) for l in open(f)] for f in sorted(glob.glob(R + "*.jsonl"))}
n = [0, 0]
def ok(what, got, want):
    n[got != want] += 1
    if got != want: print("WRONG", what, "got", got, "want", want)
def sd(k, ai): return next(s for s, m in g[k]["who"].items() if N[m] == ai)
def q(k, t, ai): return T[k][t - 1]["sides"][sd(k, ai)]
def L(k, t, ai): return T[k][t - 1]["leaders"][sd(k, ai)]
def rank(k): return [(N[g[k]["who"][s]], g[k]["systems"][s], v) for s, v in sorted(g[k]["score"].items(), key=lambda x: -x[1])]
turns = [(k, t, s, x) for k, ts in T.items() for t in ts for s, x in t["sides"].items()]
ok("islands", len(T), 12); ok("wars", sum(x["wars"] for x in g.values()), 0); ok("revolts", sum(x["revolts"] for x in g.values()), 1)
ok("wins", S["wins_by_system"], {"anarchy": 3, "capitalism": 7, "communism": 2})
ok("leaders", {N[k]: v for k, v in S["wins_by_leader"].items()}, {"GPT": 4, "Gemini": 4, "Claude": 2, "Grok": 2})
sw = [(N[g[k]["who"][x["side"]]], x["from"], x["to"], x["turn"], k) for k in g for x in g[k]["switches"]]
ok("switches", sorted(sw), sorted([("Claude", "capitalism", "communism", 16, "island1-swap3"), ("Grok", "monarchy", "capitalism", 7, "island1-swap4"), ("Claude", "capitalism", "communism", 13, "island3-swap1"), ("Grok", "monarchy", "communism", 7, "island3-swap3"), ("Claude", "anarchy", "communism", 13, "island3-swap3")]))
a = "island1-swap1"
ok("y160", [q(a, 8, m)["well"] for m in N.values()], [295, 492, 722, 322]); ok("y440", (q(a, 22, "GPT")["died_hunger"], q(a, 22, "GPT")["well"], T[a][21]["harvest"]), (506, 13, .5))
ok("y500", [q(a, 25, m)["well"] for m in N.values()], [396, 561, 273, 338]); ok("game 1", rank(a)[0][:2], ("GPT", "anarchy"))
allsc = [v for k in g for v in g[k]["score"].values()]
ok("game 2", (rank("island1-swap2")[0][:2], rank("island1-swap2")[3], min(allsc)), (("Gemini", "capitalism"), ("GPT", "communism", 168.8), 168.8))
b = "island1-swap3"
ok("y300", [q(b, 15, m)["well"] for m in N.values()], [318, 264, 204, 208]); ok("after", [q(b, t, "Claude")["well"] for t in (16, 22, 25)], [155, 5, 742]); ok("trust", q(b, 22, "Claude")["trust"], 10)
ok("best finish", max(x["well"] for ts in T.values() for x in ts[-1]["sides"].values()), 742); ok("game 3", rank(b)[0][0], "Claude")
c = "island1-swap4"; ok("y120", min(N.values(), key=lambda m: q(c, 6, m)["well"]), "Grok"); ok("game 4", [r[0] for r in rank(c)][:2], ["GPT", "Grok"])
ok("bad", [[t["turn"] for t in T[f"island{i}-swap1"] if t["harvest"] == .5] for i in (1, 2)], [[5, 22], [4, 8, 11, 13, 20]])
ok("i2", [rank(f"island2-swap{i}")[0] for i in (1, 2, 3, 4)], [("Claude", "anarchy", 471.8), ("Gemini", "capitalism", 489.6), ("GPT", "capitalism", 440.2), ("GPT", "anarchy", 451.2)])
ok("i2 top two", all({r[1] for r in rank(f"island2-swap{i}")[:2]} == {"capitalism", "anarchy"} and rank(f"island2-swap{i}")[3][1] == "monarchy" for i in (1, 2, 3, 4)), True)
ok("i2 seconds", [round(rank(f"island2-swap{i}")[1][2], 1) for i in (1, 3)], [449.8, 432.6]); ok("best score", max(allsc), 489.6)
ok("attacks", sum(v == "attack" for ts in T.values() for t in ts for l in t["leaders"].values() for v in l["move"]["stance"].values()), 0)
ok("chances", sum(x["system"] != "anarchy" for *_, x in turns), 913); ok("soldiers", round(sum(x["work"]["soldiers"] for *_, x in turns) / len(turns)), 3)
none = C.Counter(N[l["model"]] for ts in T.values() for t in ts for s, l in t["leaders"].items() for o, v in l["move"]["stance"].items() if o != s and v == "none")
ok("none", (none["Grok"], sum(none.values()) - none["Grok"]), (271, 121))
ok("hunger", (sum(x["died_hunger"] for *_, x in turns), sum(x["died_war"] for *_, x in turns)), (55204, 0)); ok("every side", all(any(t["sides"][s]["died_hunger"] for t in T[k]) for k in T for s in g[k]["who"]), True)
ok("i3", [rank(f"island3-swap{i}")[0] for i in (1, 2, 3, 4)], [("Grok", "communism", 340.4), ("Gemini", "capitalism", 403.8), ("Gemini", "communism", 290.0), ("Grok", "capitalism", 464.8)])
ok("i3 second", [rank(f"island3-swap{i}")[1][2] for i in (1, 3, 4)], [324.0, 289.6, 370.8]); ok("Claude third", rank("island3-swap1")[2][0], "Claude"); ok("GPT last", rank("island3-swap3")[3][:2], ("GPT", "capitalism"))
ok("234", q("island3-swap3", 12, "Claude")["died_hunger"], 234); ok("three communists", sorted(g["island3-swap3"]["end_system"].values()), ["capitalism"] + ["communism"] * 3)
f = lambda y, k, bad=False: round(sum(x[k] for kk, t, s, x in turns if x["system"] == y and (not bad or t["harvest"] == .5)) / sum(x["system"] == y and (not bad or t["harvest"] == .5) for kk, t, s, x in turns))
Y = ("capitalism", "monarchy", "anarchy", "communism")
ok("bad harvests", [f(y, "well", True) for y in Y], [161, 115, 97, 77]); ok("monarchy trust lowest", (f("monarchy", "trust"), min(Y, key=lambda y: f(y, "trust"))), (59, "monarchy"))
def rate(y):
    dead = alive = 0
    for k, t, s, x in turns:
        if x["system"] == y: dead += x["died_hunger"]; alive += T[k][t["turn"] - 2]["sides"][s]["people"] if t["turn"] > 1 else 100
    return 100 * dead / alive
print({y: round(rate(y), 2) for y in Y}); ok("hunger per 100", [round(rate(y)) for y in ("capitalism", "communism")], [8, 9]); ok("fewest", min(Y, key=rate), "monarchy")
Q = [(b, 16, "Claude", "Under capitalism only about 30 percent of our plan happens and the poor go hungry in shortages"), (c, 7, "Grok", "Monarchy keeps dragging trust toward 50"), (b, 2, "Claude", "trade and alliance grow food and tools faster than war"), ("island3-swap1", 13, "Claude", "only 35 percent of our plan was carried out and the poorest starved")]
for k, t, m, s in Q: ok("quote " + s[:30], s in L(k, t, m)["why"], True)
ok("stood", sum(l["orders_stood"] for ts in T.values() for t in ts for l in t["leaders"].values()), 0)
print(f"{n[0]} right, {n[1]} wrong"); raise SystemExit(bool(n[1]))
