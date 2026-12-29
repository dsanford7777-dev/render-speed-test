"""Plays the saved orders of run island-1 through the engine again: once unchanged (must match the saved scores), once without the rule
that a shared shortage counts harder (equal_short 1.4 -> 1.0). No model call. The leaders might have chosen differently, so this only
shows how much our rule matters. python3 -I does not find island.py; run: python3 src/videos/ideology/replay_check.py"""
import collections as C, glob, json, sys
sys.path.insert(0, "experiments/cfp")
from island import Island
R = "experiments/runs/island-1/"; S = json.load(open(R + "summary.json"))
def play(P):
    wins, scores = C.Counter(), {}
    for f in sorted(glob.glob(R + "*.jsonl")):
        k = f.split("/")[-1][:-6]; g = S["games"][k]; I = Island(P, g["seed"], g["systems"]); well = C.defaultdict(list)
        for l in open(f):
            t = json.loads(l); I.step({s: x["move"] for s, x in t["leaders"].items()})
            for s in g["systems"]: well[s].append(I.side[s]["well"])
        sc = {s: sum(v[-5:]) / 5 for s, v in well.items()}; scores[k] = sc; wins[g["systems"][max(sc, key=sc.get)]] += 1
    return wins, scores
w, sc = play(S["island"]); off = max(abs(sc[k][s] - v) for k in S["games"] for s, v in S["games"][k]["score"].items())
print("unchanged:", dict(w), "largest difference from the saved scores:", round(off, 2))
w2, sc2 = play({**S["island"], "equal_short": 1.0}); print("without the rule:", dict(w2))
assert off < 1 and w["capitalism"] == 7 and w2["capitalism"] == 0
