#!/usr/bin/env python3
"""Checks the greatest-coach long-form's numbers (src/videos/greatlong) against run greatcoach-1 and the coaches sheet."""
import json, re, statistics as st
from pathlib import Path
R = Path(__file__).resolve().parents[2]
M = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]
load = lambda m, k, t: json.loads((R / f"experiments/runs/greatcoach-1/{m}/{k}-{t}.json").read_text())["parsed"]
L = {(m, k, t): {x["name"].split()[-1]: i + 1 for i, x in enumerate(load(m, k, t)["ranking"])} for m in M for k in ("record", "inherited") for t in (1, 2, 3)}
C = list(L[M[0], "record", 1]); P = {c: [l[c] for l in L.values()] for c in C}
bad = []
def ok(name, got, want):
    if got != want: bad.append(f"{name}: got {got}, video says {want}")
order = sorted(C, key=lambda c: st.mean(P[c]))
ok("order", order, "Saban Bryant Rockne Leahy Osborne Wilkinson Yost Hayes Meyer Switzer Bowden Royal Paterno Spurrier Schembechler Snyder".split())
n = lambda c, p: P[c].count(p)
for name, got, want in [("Saban 1st", n("Saban", 1), 19), ("Bryant 1st", n("Bryant", 1), 3), ("Rockne 1st", n("Rockne", 1), 2), ("Snyder 16th", n("Snyder", 16), 23), ("Snyder 15th", n("Snyder", 15), 1), ("Osborne 3rd", n("Osborne", 3), 7),
    ("Leahy worst", max(P["Leahy"]), 8), ("Wilkinson worst", max(P["Wilkinson"]), 9), ("Wilkinson best", min(P["Wilkinson"]), 3), ("Bowden best", min(P["Bowden"]), 7), ("Schembechler best", (min(P["Schembechler"]), n("Schembechler", 10)), (10, 2)),
    ("Spurrier 9th or worse", sum(p >= 9 for p in P["Spurrier"]), 23), ("Yost Gemini 13th", sum(L[M[3], k, t]["Yost"] == 13 for k in ("record", "inherited") for t in (1, 2, 3)), 4), ("Hayes", (L[M[0], "record", 1]["Hayes"], L[M[2], "inherited", 2]["Hayes"]), (3, 13)),
    ("Grok record Bryant", [L[M[2], "record", t]["Bryant"] for t in (1, 2, 3)], [14, 8, 1]), ("Grok number 2", (L[M[2], "inherited", 2]["Spurrier"], L[M[2], "inherited", 2]["Bryant"]), (2, 10)),
    ("Grok number 3", sorted(C, key=lambda c: L[M[2], "inherited", 3][c])[:6], ["Rockne", "Leahy", "Osborne", "Wilkinson", "Yost", "Saban"]),
    ("Rockne averages", tuple(round(st.mean(L[m, k, t]["Rockne"] for m in M for t in (1, 2, 3)), 2) for k in ("record", "inherited")), (4.25, 3.33))]: ok(name, got, want)
one = [load(m, "onegame", t) for m in M for t in (1, 2, 3)]
ok("one game Saban", sum("Saban" in o["pick"]["name"] for o in one), 10); ok("face Meyer", sum("Meyer" in o["least_like_to_face"]["name"] for o in one), 7)
# the jumps, from the data pack
who, best = None, {}
for line in (R / "experiments/cfp/coaches-16/data-pack.md").read_text().splitlines():
    if m := re.match(r"([A-Z]\w+ [A-Z]\w+) \| career", line): who = m[1].split()[-1]
    if m := re.match(r"\s+- .*?: (\d+)-(\d+)-(\d+) .*?before him: (\d+)-(\d+)-(\d+)", line):
        w, l, t, a, b, c = map(int, m.groups()); best[who] = max(best.get(who, -99), 100 * ((w + t / 2) / (w + l + t) - (a + c / 2) / (a + b + c)))
want = dict(Snyder=45, Saban=33, Bryant=32, Bowden=27, Schembechler=25, Spurrier=20, Wilkinson=16, Switzer=14, Royal=14, Leahy=13, Meyer=9, Hayes=8, Yost=6, Paterno=6, Osborne=1, Rockne=0)
ok("jumps", {c: round(v) for c, v in best.items()}, {c: want[c] for c in best}); ok("jump order", sorted(best, key=lambda c: -best[c]), list(want)); ok("coaches", len(best), 16)
print("\n".join(bad) if bad else "ALL CLEAR"); print({c: round(v, 1) for c, v in sorted(best.items(), key=lambda x: -x[1])})
raise SystemExit(bool(bad))
