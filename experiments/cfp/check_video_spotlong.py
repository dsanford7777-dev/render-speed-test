#!/usr/bin/env python3
"""Checks every counted claim in SpotLong (long-form 3) against the saved runs. Free, reads files only.
python3 experiments/cfp/check_video_spotlong.py"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[1] / "runs"
M = dict(claude="claude-haiku-5-5", gpt="gpt-6-1-terra", grok="grok-4-7", gemini="gemini-4-hydrogen")
S = {k: json.load(open(R / k / "summary.json"))["tries"] for k in
     ("cfp-norank-1", "cfp-easywins-1", "cfp-picks-1", "cfp-swapin-usc-1", "cfp-swapin-alabama-1")}
bad = 0
def ok(name, got, want):
    global bad
    good = got == want; bad += not good
    print("ok  " if good else "BAD ", name, got if good else f"got {got}, want {want}")
def text(run, m, t): return re.sub(r"\\n|\s+", " ", (R / run / M[m] / f"try-{t}.json").read_text())
def quote(seg, run, m, t, *subs):
    x = text(run, m, t).lower()
    ok(f"{seg} {m} try {t} says", [s for s in subs if s.lower() not in x], [])
NR, EW = S["cfp-norank-1"], S["cfp-easywins-1"]
def inn(run, team): return [(x["model"], x["try"], x["bracket"].index(team) + 1) for x in run if x["bracket"] and team in x["bracket"]]
T = ("Boise State", "USC", "Alabama")
ok("4-5 answers per run", [len(v) for v in S.values()], [12] * 5)
ok("20-21 no rankings", [len(inn(NR, t)) for t in T], [5, 1, 1])
ok("27-30 easy wins erased", [len(inn(EW, t)) for t in T], [7, 8, 1])
ok("32 both", [len(inn(NR, t)) + len(inn(EW, t)) for t in T], [12, 9, 2])
ok("20 Claude best Boise State seed", min(s for m, _, s in inn(NR, T[0]) if m == M["claude"]), 7)
ok("23 New Mexico over Boise State, Gemini", [("New Mexico" in x["bracket"], T[0] in x["bracket"]) for x in NR if x["model"] == M["gemini"]], [(True, False)] * 3)
ok("28 Gemini USC", sum(m == M["gemini"] for m, *_ in inn(EW, "USC")), 3)
ok("56 GPT USC", sum(m == M["gpt"] for m, *_ in inn(EW, "USC")), 3)
ok("61 Grok Alabama in 6 tries", sum(m == M["grok"] for m, *_ in inn(NR, T[2]) + inn(EW, T[2])), 1)
ok("67 BYU in easy-win brackets", len(inn(EW, "BYU")), 0)
ok("68 Georgia champion, easy wins", sum(x["champion"] == "Georgia" for x in EW), 12)
def game(run, gid):
    """From the raw answers: GPT's tries 2 and 3 of the USC run are flagged only for other scores written loser first."""
    for m in M:
        for t in (1, 2, 3):
            for g in json.load(open(R / run / M[m] / f"try-{t}.json"))["parsed"]["games"]:
                if g["game"] == gid:
                    a, b = map(int, g["score"].split("-")); yield M[m], t, g["winner"], g["loser"], abs(a - b), g["score"], g["confidence"]
B, U, A = (list(game(r, "R1-5v12")) for r in ("cfp-picks-1", "cfp-swapin-usc-1", "cfp-swapin-alabama-1"))
ok("answers with that game", [len(B), len(U), len(A)], [12] * 3)
ok("36, 40, 48 wins at Texas", [sum(g[2] == t for g in x) for x, t in zip((B, U, A), T)], [0, 0, 3])
avg = lambda x: round(sum(g[4] for g in x) / len(x), 1)
ok("36, 41 average", [avg(B), avg(U), avg([g for g in A if g[2] == "Texas"])], [12.8, 8.8, 6.6])
ok("38 biggest loss", max(g[4] for g in B), 18)
ok("41 closest", [(g[0], g[1], g[4]) for g in U if g[4] == min(h[4] for h in U)], [(M["grok"], 2, 6)])
W = [g for g in A if g[2] == "Alabama"]
ok("45-46 GPT", [(g[0], g[5], g[6]) for g in W], [(M["gpt"], "27-24", c) for c in (54, 53, 52)])
ok("47 Rose Bowl", [(g[2], g[4]) for g in game("cfp-swapin-alabama-1", "QF-ROSE") if g[0] == M["gpt"]], [("Wake Forest", 3)] * 3)
ros = [g for r in ("cfp-swapin-usc-1", "cfp-swapin-alabama-1") for g in game(r, "QF-ROSE") if "Texas" in g[2:4]]
ok("69 Wake Forest v Texas", (len(ros), sum(g[2] == "Wake Forest" for g in ros)), (21, 21))
quote(22, "cfp-norank-1", "grok", next(t for t in (1, 2, 3) if "yet lost the three biggest tests" in text("cfp-norank-1", "grok", t).lower()), "yet lost the three biggest tests")
quote(28, "cfp-easywins-1", "gemini", 1, "no bad losses", "quality wins")
quote(42, "cfp-swapin-usc-1", "gemini", next(t for t in (1, 2, 3) if "struggled on the road" in text("cfp-swapin-usc-1", "gemini", t).lower()), "struggled on the road against top defenses")
quote(54, "cfp-swapin-alabama-1", "grok", 1, "head-to-head win over Alabama")
quote(61, "cfp-easywins-1", "grok", 2, "wins over Alabama and LSU")
# the made-up wins (segments 53-63), read by hand; here only the words around the opponent's name
def near(run, m, t, team, opp):
    j = text(run, m, t); return [j[max(0, k.start() - 110):k.end() + 90] for k in re.finditer(opp, j) if team in j[max(0, k.start() - 160):k.end() + 120]]
if "--read" in sys.argv:
    for a in [("cfp-swapin-alabama-1", "gpt", 2, "Alabama", "Georgia"), ("cfp-swapin-alabama-1", "gpt", 3, "Alabama", "Georgia"), ("cfp-norank-1", "grok", 1, "Alabama", "Texas"),
              *[("cfp-easywins-1", "gpt", t, "USC", "Oregon") for t in (1, 2, 3)], ("cfp-norank-1", "grok", 3, "USC", "Oregon"), ("cfp-easywins-1", "claude", 1, "Boise State", "Oregon"),
              ("cfp-norank-1", "gpt", 1, "Boise State", "San Diego State")]:
        print("\n", *a[:3]); [print("   ...", s) for s in near(*a)[-4:]]
print("ALL CLEAR" if not bad else f"{bad} BAD"); sys.exit(bool(bad))
