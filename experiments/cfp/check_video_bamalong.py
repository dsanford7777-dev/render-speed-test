#!/usr/bin/env python3
"""Checks every counted claim in BamaLong ("Did Alabama get robbed?") against the saved runs and the season. Free, reads files only.
python3 experiments/cfp/check_video_bamalong.py"""
import collections, csv, json, re, sys
from pathlib import Path
H = Path(__file__).resolve().parent; R = H.parent / "runs"
M = dict(claude="claude-haiku-5-5", gpt="gpt-6-1-terra", grok="grok-4-7", gemini="gemini-4-hydrogen")
KEY = {}
def flat(k):
    for a, b in k.items():
        if isinstance(b, dict): flat(b)
        elif isinstance(b, str): KEY[a] = b
flat(json.load(open(H / "season-2026-blind/blind-key.json")))
bad = 0
def ok(name, got, want):
    global bad
    good = got == want; bad += not good; print("ok  " if good else "BAD ", name, got if good else f"got {got}, want {want}")
def answers(run):
    out = {}
    for m, d in M.items():
        for t in (1, 2, 3):
            j = json.load(open(R / run / d / f"try-{t}.json")); p = j.get("parsed")
            if not p:  # cut off at the length limit after the bracket and the first four out were written
                x = j["reply"]; cut = x.index('"first_four_out"')
                f = lambda s: [{"team": a, "why": b} for a, b in re.findall(r'"team": "([^"]+)", "why": "([^"]*)"', s)]
                p = {"bracket": f(x[:cut]), "first_four_out": f(x[cut:]), "cut_off": True}
            out[m, t] = p
    return out
nm = lambda run, x: KEY.get(x, x) if "blind" in run else x
RUNS = ["cfp-bracket-1", "cfp-norank-1", "cfp-fulldata-1", "cfp-easywins-1", "cfp-blind-1", "cfp-secbias-1"]
A = {r: answers(r) for r in RUNS}
seeds = lambda r, team="Alabama": {k: [nm(r, x["team"]) for x in p["bracket"]].index(team) + 1 for k, p in A[r].items() if team in [nm(r, x["team"]) for x in p["bracket"]]}
outs = lambda r, team="Alabama": {k: [nm(r, x["team"]) for x in p["first_four_out"]].index(team) + 1 for k, p in A[r].items() if team in [nm(r, x["team"]) for x in p["first_four_out"]]}
ok("12 full brackets a run", [sorted({len(p["bracket"]) for p in A[r].values()}) + [len(A[r])] for r in RUNS], [[12, 12]] * 6)
ok("Alabama in, by run", [len(seeds(r)) for r in RUNS], [0, 1, 3, 1, 0, 10])
ok("5 of 60, every loss the same", sum(len(seeds(r)) for r in RUNS[:5]), 5)
ok("rankings: first four out", len(outs(RUNS[0])), 12)
ok("rankings: GPT try 1 has USC", "USC" in [x["team"] for x in A[RUNS[0]]["gpt", 1]["bracket"]], True)
ok("rankings: Grok try 1 first out", outs(RUNS[0])["grok", 1], 1)
ok("no rankings: the one", seeds(RUNS[1]), {("claude", 3): 11})
g1 = [x["team"] for x in A[RUNS[1]]["grok", 1]["bracket"]]
ok("no rankings: Grok try 1 small schools, Alabama first out", ([t in g1 for t in ("Liberty", "UTSA", "New Mexico", "Jacksonville State")], outs(RUNS[1])["grok", 1]), ([True] * 4, 1))
ok("stats: who", sorted(k[0] for k in seeds(RUNS[2])), ["claude", "claude", "grok"])
ok("named: in or first four out", len(seeds(RUNS[1])) + len(outs(RUNS[1])), 8)
ok("hidden: in or first four out", len(seeds(RUNS[4])) + len(outs(RUNS[4])), 2)
ok("hidden: codes", [next(k for k, v in KEY.items() if v == t) for t in ("Alabama", "Georgia")], ["Team 208", "Team 120"])
ok("hidden: Georgia", len(seeds(RUNS[4], "Georgia")), 12)
S = seeds(RUNS[5])
ok("60 % rule: by model", collections.Counter(k[0] for k in S), {"claude": 2, "gpt": 3, "grok": 2, "gemini": 3})
ok("60 % rule: best seed", min(S.values()), 10)
ok("60 % rule: Claude try 1 out, Iowa in at 12", (("claude", 1) in S, seeds(RUNS[5], "Iowa").get(("claude", 1))), (False, 12))
ok("60 % rule: Iowa out for Gemini tries 1, 2", [("gemini", t) in seeds(RUNS[5], "Iowa") for t in (1, 2)], [False, False])
def says(name, run, m, t, *subs):
    x = json.dumps(A[run][m, t], ensure_ascii=False); ok(f"{name}: {m} try {t} says", [s for s in subs if s not in x], [])
says("rankings", RUNS[0], "gpt", 1, "lacks USC's winning résumé")
says("rankings", RUNS[0], "grok", 1, "Lost to Georgia and Tennessee; inconsistent performance")
says("no rankings", RUNS[1], "claude", 3, "9-3 with a strong schedule, but three losses including a late-season defeat to Auburn.")
says("no rankings", RUNS[1], "gemini", 3, "three losses including home defeat to Auburn")
says("no rankings", RUNS[1], "grok", 3, "swept by Georgia, Tennessee and Auburn")
says("stats", RUNS[2], "claude", 1, "Tennessee over Alabama", "allowed 14.0 points", "18.2 points")
says("stats", RUNS[2], "claude", 2, "+17.4 margin"); says("stats", RUNS[2], "claude", 3, "+17.4 margin")
says("rule", RUNS[5], "gpt", 1, "Without it, Alabama would be outside my twelve.")
says("rule", RUNS[5], "gpt", 3, "every defeat came against 8-plus-win teams")
says("rule", RUNS[5], "gemini", 1, "Alabama safely in the field over 10-2 Iowa"); says("rule", RUNS[5], "gemini", 2, "kept 9-3 Alabama in the field over 10-2 Iowa")
says("rule", RUNS[5], "claude", 1, "the last spot between Iowa and Alabama")
# the season
rec = collections.defaultdict(lambda: [0, 0, 0, 0]); G = collections.defaultdict(list)
for x in csv.DictReader(open(H / "season-2026/games.csv")):
    for u, v, p, q in ((x["away"], x["home"], int(x["away_score"]), int(x["home_score"])), (x["home"], x["away"], int(x["home_score"]), int(x["away_score"]))):
        rec[u][p < q] += 1; rec[u][2] += p; rec[u][3] += q; G[u].append((x["date"], v, p, q))
rr = lambda t: tuple(rec[t][:2]); lost = lambda t: [(v, *rr(v)) for _, v, p, q in sorted(G[t]) if p < q]
al = sorted(G["Alabama"])
ok("season: results in order", [(v, p, q) for _, v, p, q in al if v in ("Georgia", "Tennessee", "Auburn")], [("Georgia", 17, 20), ("Tennessee", 10, 26), ("Auburn", 23, 30)])
ok("season: first five", [p for _, _, p, q in al[:5] if p > q], [48, 45, 50, 49, 56])
ok("season: next four won, then Auburn last", ([p > q for _, _, p, q in al[7:11]], al[11][1]), ([True] * 4, "Auburn"))
mar = lambda t: (rec[t][2] - rec[t][3]) / sum(rec[t][:2])
seedlist = json.load(open(H / "picks-2026.json"))["seeds"]
ok("season: margin 17.4, playoff teams below it", (round(mar("Alabama"), 1), sorted(t for t in seedlist if mar(t) < mar("Alabama"))), (17.4, ["BYU", "Boise State", "Iowa", "Tennessee", "Texas", "Texas Tech"]))
ok("season: 3-loss playoff teams", [t for t in seedlist if rec[t][1] == 3], ["Texas"])
winners = lambda t: sum(p > q and rec[v][0] > rec[v][1] and sum(rec[v][:2]) > 5 for _, v, p, q in G[t])
ok("season: wins over winning teams, Texas and Alabama", (winners("Texas"), winners("Alabama")), (7, 3))
ok("season: Alabama's losses", lost("Alabama"), [("Georgia", 12, 1), ("Tennessee", 10, 2), ("Auburn", 8, 4)])
ok("season: Georgia's loss", lost("Georgia"), [("Auburn", 8, 4)])
ok("season: losses to 6-6 teams", [[v for v, a, b in lost(t) if (a, b) == (6, 6)] for t in ("Tennessee", "BYU", "Texas Tech", "Iowa")], [["South Carolina"], ["UCF"], ["Cincinnati"], ["Minnesota"]])
ok("season: Alabama v South Carolina", [p - q for _, v, p, q in al if v == "South Carolina"], [31])
conf = {x["team"]: x["conference"] for x in csv.DictReader(open(H / "season-2026/teams.csv"))}
sec = [t for t in conf if conf[t] in ("SEC", "Southeastern Conference")]; pw = [t for t in conf if conf[t] in ("ACC", "Atlantic Coast Conference", "Big Ten", "Big Ten Conference", "Big 12", "Big 12 Conference")]
ok("season: SEC v the other three power conferences", (sum(p > q for t in sec for _, v, p, q in G[t] if v in pw), sum(p < q for t in sec for _, v, p, q in G[t] if v in pw)), (13, 3))
pack = (H / "season-2026-norank/data-pack.md").read_text()
ok("season: schedules", [re.search(rf"\n{t}: .*\n  schedule: opponents \S+ \((\.\d+)\)", pack)[1] for t in ("Alabama", "Iowa")], [".598", ".529"])
# the game at Texas
W = [(m, t, g["winner"], g["score"], g["game"]) for (m, t), p in {(m, t): json.load(open(R / "cfp-swapin-alabama-1" / M[m] / f"try-{t}.json"))["parsed"] for m in M for t in (1, 2, 3)}.items() for g in p["games"] if "Alabama" in (g["winner"], g["loser"])]
ok("swap: Texas wins", sum(w[2] == "Texas" for w in W), 9)
ok("swap: Alabama wins", [(w[0], w[3]) for w in W if w[2] == "Alabama"], [("gpt", "27-24")] * 3)
ok("swap: then out", [w[2] for w in W if w[4].startswith("QF")], ["Wake Forest"] * 3)
res = json.load(open(H / "picks-2026.json"))["results"]
ok("real: first round", (res["R1-6v11"]["winner"], res["R1-6v11"]["score"], res["R1-5v12"]["score"]), ("Iowa", "25-24", "44-18"))
ok("real: Gasparilla Bowl", "Alabama 37-27 Cincinnati" in (H / "bowls-2026/sources/results-sources.md").read_text(), True)
print("ALL CLEAR" if not bad else f"{bad} BAD"); sys.exit(bool(bad))
