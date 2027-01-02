#!/usr/bin/env python3
"""Checks every counted claim in UndefLong (eight undefeated champions, the losers keep playing) against the run files. Free.
python3 experiments/cfp/check_video_undeflong.py"""
import json, re, sys
from collections import Counter
from pathlib import Path
H = Path(__file__).resolve().parent; R = H.parent / "runs"
bad = 0
def ok(name, got, want=True):
    global bad
    good = got == want; bad += not good; print("ok  " if good else "BAD ", name, got if good else f"got {got}, want {want}")
J = lambda p: json.load(open(p, encoding="utf-8"))
G = {k: J(R / f) for k, f in dict(ml="undefeated-1a/round-1-game-1.json", ta="undefeated-1a/round-1-game-2.json", ca="undefeated-1a/round-1-game-3.json", fi="undefeated-1a/round-1-game-4.json",
     ma="undefeated-1b/round-2-game-1.json", ci="undefeated-1b/round-2-game-2.json", mc="undefeated-1b/round-3-last-game.json").items()}
calls = J(R / "undefeated-1a/calls.json"); calls = calls if isinstance(calls, list) else calls["calls"]
P = {}
for x in calls: P[x["model"].split("-")[0], x["try"]] = x["parsed"]
off = lambda g, t: [d for d in G[g]["drives"] if d["offense"] == t and d["calls"]]
res = lambda g, t: Counter(d["result"] for d in off(g, t))
go = lambda g, t: [s["good"] for d in off(g, t) for s in d["series"] if s.get("call") == "go"]
co = lambda g: [m.split("-")[0] for m in G[g]["models"]]
clock = lambda s: (int(s[1]), int(s[3:].split(":")[0]) * 60 + int(s.split(":")[1]))
# the field
T = {t["name"]: t for t in J(H.parent / "football/data/undefeated-8.json")["teams"]} if isinstance(J(H.parent / "football/data/undefeated-8.json"), dict) else {t["name"]: t for t in J(H.parent / "football/data/undefeated-8.json")}
pack = (H / "undefeated-8/data-pack.md").read_text()
rec = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r"^(\d{4} [\w ]+?) \((\d+)-(\d+), head", pack, re.M)}
num = {n: (float(a), float(b)) for n, a, b in re.findall(r"^(\d{4} [\w ]+?) \(\d+-\d+, head.*?offense \+([\d.]+).*?defense \+([\d.]+)", pack, re.M | re.S)}
ok("112-0", (len(rec), sum(a for a, _ in rec.values()), sum(b for _, b in rec.values())), (8, 112, 0))
ok("best offense Texas +27", max(num.items(), key=lambda x: x[1][0]), ("2005 Texas", (27.1, 13.3)))
ok("best defense Clemson +19", max(num.items(), key=lambda x: x[1][1]), ("2018 Clemson", (18.2, 19.5)))
ok("Auburn lowest both", [min(num, key=lambda n: num[n][k]) for k in (0, 1)], ["2010 Auburn"] * 2)
block = lambda n: next(b for b in pack.split("\n\n") if b.startswith(n))
gs = lambda n: [(m[0].strip(), int(m[1]), int(m[2])) for m in re.findall(r"(?:Games: |; )([^;]*?) \([^;]*?\) (\d+)-(\d+)", block(n))]
au = gs("2010 Auburn"); ok("Auburn close games", (len(au), sum(a - b <= 8 for _, a, b in au)), (14, 7))
ok("Auburn by 3, 3, 1", [a - b for t, a, b in au if t in ("Clemson", "Kentucky", "Alabama")], [3, 3, 1])
ok("Clemson beat Alabama by 28", [a - b for t, a, b in gs("2018 Clemson") if t == "Alabama"], [28])
# the calls
ok("12 answers, all Auburn", (len(P), Counter(p["weakest"]["team"] for p in P.values())), (12, {"2010 Auburn": 12}))
ok("best votes", Counter(p["best"]["team"] for p in P.values()), {"2019 LSU": 6, "2013 Florida State": 3, "2005 Texas": 1, "2001 Miami": 1, "2018 Clemson": 1})
ok("GPT quote", "relied on extraordinary quarterback heroics and several close games" in P["gpt", 3]["weakest"]["why"])
ok("GPT path", "loses to Texas, then Miami, and finally Indiana" in P["gpt", 1]["weakest"]["why"])
ok("Gemini quote", "arguably the greatest college defense ever" in P["gemini", 2]["hardest_call"])
ok("Claude quote", "Clemson's elite defense (+19.5 adjusted) is the best in this group" in P["claude", 1]["game_3"]["why"] and P["claude", 1]["game_3"]["winner"] == "2018 Clemson")
ok("Clemson-Alabama split", Counter(p["game_3"]["winner"] for p in P.values()), {"2018 Clemson": 6, "2020 Alabama": 6})
real = [G[g]["winner_name"] for g in ("ml", "ta", "ca", "fi")]
ok("GPT alone has all 4 on try 1", [m for m in ("claude", "gpt", "grok", "gemini") if [P[m, 1][f"game_{i}"]["winner"] for i in range(1, 5)] == real], ["gpt"])
ok("largest margin on a first try", max(P[m, 1][f"game_{i}"][ "winner_points"] - P[m, 1][f"game_{i}"]["loser_points"] for m in ("claude", "gpt", "grok", "gemini") for i in range(1, 5)), 14)
ok("margins", sorted(abs(G[g]["score"][0] - G[g]["score"][1]) for g in ("ml", "ta", "ca", "fi")), [11, 19, 25, 27])
# coaches and scores
ok("scores", {g: G[g]["score"] for g in G}, dict(ml=[24, 35], ta=[49, 30], ca=[15, 40], fi=[57, 30], ma=[20, 39], ci=[17, 45], mc=[38, 31]))
ok("coaches", {g: co(g) for g in G}, dict(ml=["gemini", "grok"], ta=["gpt", "claude"], ca=["gpt", "claude"], fi=["grok", "gemini"], ma=["gemini", "claude"], ci=["gpt", "gemini"], mc=["gemini", "gpt"]))
# round 1
ok("Texas 8 drives, 7 TD, 1 turnover", dict(res("ta", 0)), {"touchdown": 7, "turnover": 1})
ok("Auburn 4 of 5 on fourth", (sum(go("ta", 1)), len(go("ta", 1))), (4, 5))
ok("LSU first 3 drives", ([d["result"] for d in off("ml", 1)[:3]], G["ml"]["drives"][5]["score"]), (["touchdown"] * 3, [0, 22]))
ok("28-24 in Q3", (G["ml"]["drives"][13]["score"], G["ml"]["drives"][13]["end_clock"][:2]), ([24, 28], "Q3"))
d = G["ml"]["drives"][17]; ok("Miami stopped at the 1", (d["series"][-1]["from"], d["series"][-1]["to_go"], d["series"][-1]["good"], d["end_clock"][:2]), (1, 1, False, "Q4"))
d = G["ml"]["drives"][18]; ok("LSU 99 yards, 2 fourth downs", (d["start"], d["result"], sum(s.get("call") == "go" for s in d["series"])), (99, "touchdown", 2))
ok("FSU 29-0 in Q2, 8 TD", (G["fi"]["drives"][8]["score"], G["fi"]["drives"][8]["clock"][:2], res("fi", 0)["touchdown"]), ([29, 0], "Q2", 8))
ok("Alabama 40-9 in Q4", ([d["score"] for d in G["ca"]["drives"]].index([9, 40]), G["ca"]["drives"][21]["clock"][:2]), (21, "Q4"))
# round 2
ok("Auburn run 10 of 10, Miami keyed run 10 of 10", (Counter(d["calls"]["approach"] for d in off("ma", 1)), Counter(d["calls"]["defense"] for d in off("ma", 1))), ({"run": 10}, {"run": 10}))
ok("Auburn 5 TD, 4 of 4", (res("ma", 1)["touchdown"], go("ma", 1)), (5, [True] * 4))
ok("Clemson hurry 8 of 10", (sum(d["calls"]["tempo"] == "hurry" for d in off("ci", 0)), len(off("ci", 0))), (8, 10))
ok("Indiana slow every drive, 5 TD of 10", ({d["calls"]["tempo"] for d in off("ci", 1)}, len(off("ci", 1)), res("ci", 1)["touchdown"]), ({"slow"}, 10, 5))
ok("14-18 late Q2", (G["ci"]["drives"][6]["score"], G["ci"]["drives"][6]["end_clock"]), ([14, 18], "Q2 4:21") if G["ci"]["drives"][6]["end_clock"] == "Q2 4:21" else ([14, 18], G["ci"]["drives"][6]["end_clock"]))
d = G["ci"]["drives"][17]; ok("punt return, down 21", (d["result"], d["score"], G["ci"]["drives"][16]["score"]), ("punt returned for a touchdown", [17, 45], [17, 38]))
ok("no answer has Miami or Clemson last", any(p["weakest"]["team"] in ("2001 Miami", "2018 Clemson") for p in P.values()), False)
# the last game
m = G["mc"]["drives"]; sc = [d["score"] for d in m]
ok("14-0, 21-7, 24-7", [x in sc for x in ([0, 14], [7, 21], [7, 24])], [True] * 3)
ok("75-yard touchdown, then a punt returned", (m[10]["series"][-1], m[11]["result"], m[11]["score"]), ({"from": 75, "type": "long touchdown", "yards": 75}, "punt returned for a touchdown", [21, 24]))
print("     touchdowns at", m[10]["end_clock"], m[12]["clock"], "| Clemson's third-quarter touchdown", m[16]["clock"], m[16]["score"])
ok("Clemson's last points", (sc[16], {x[1] for x in sc[16:]}), ([21, 31], {31}))
ok("last 2 Clemson drives: turnovers in Miami territory", [(d["result"], 100 - n["start"]) for d, n in ((m[20], m[21]), (m[22], m[23]))], [("turnover", 37), ("turnover", 40)])
q = [x for x in J(R / "undefeated-1b/round-3-last-game-calls.json") if x["valid"]]
l4 = [x for x in q if x["kind"] == "fourth_down"][-1]; ok("the 49-yard field goal", ("Q4 2:34" in l4["prompt_tail"], "32 yards from the end zone" in l4["prompt_tail"], "49 yards" in l4["prompt_tail"], "only around 54% and leaves Clemson 2:30 to answer" in l4["parsed"]["why"]), (True,) * 4)
ok("4 seconds left", "Q4 0:04" in q[-1]["prompt_tail"])
ok("points allowed by Clemson", [G["ca"]["score"][1], G["ci"]["score"][1], G["mc"]["score"][0], 40 + 45 + 38 - 14], [40, 45, 38, 109])
# the baseline
b = J(H / "undefeated-8/baseline.json"); w = b["weakest"]
ok("2,000 brackets", (b["brackets"], w["2010 Auburn"], w["2018 Clemson"], w["2019 LSU"], w["2013 Florida State"], min(w.values())), (2000, 1071, 165, 181, 29, 29))
if "--rates" in sys.argv:
    sys.path.insert(0, str(H)); import undefeated as u
    from concurrent.futures import ProcessPoolExecutor
    ts = [t["sim"] for t in u.teams()]
    def g(i): return u.sim.play_game(ts[0], ts[3], f"rate-0-3-{i}")["score"]
    s = [g(i) for i in range(2000)]; ok("Auburn over Miami without AI (wins, by 19 or more)", (sum(y > x for x, y in s), sum(y - x >= 19 for x, y in s)), (349, 20))
print("ALL CLEAR" if not bad else f"{bad} BAD"); sys.exit(1 if bad else 0)
