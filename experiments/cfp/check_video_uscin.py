#!/usr/bin/env python3
"""Re-checks every number the "USC in Boise State's spot" video says against the saved answers and the season file.

    python3 experiments/cfp/check_video_uscin.py          free, no network; claims.md says which line each check covers
"""
import glob, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def answers(run):
    """{model: [answer of try 1, 2, 3]}; a try whose scores are written the wrong way round still names its winners."""
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "experiments", "runs", run, "*", "try-*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        out.setdefault(os.path.basename(os.path.dirname(f)), []).append(d.get("answer") or json.loads(d["reply"]))
    return out


def game(a, gid):
    return next(g for g in a["games"] if g["game"] == gid)


def margin(a):
    w, l = map(int, game(a, "R1-5v12")["score"].split("-"))
    return w - l


usc, bama, boise = answers("cfp-swapin-usc-1"), answers("cfp-swapin-alabama-1"), answers("cfp-picks-1")
every = lambda run: [a for tries in run.values() for a in tries]
count = lambda run, gid, team: sum(game(a, gid)["winner"] == team for a in every(run))
first = {m: (game(t[0], "R1-5v12")["winner"], game(t[0], "R1-5v12")["score"]) for m, t in usc.items()}
pack = open(os.path.join(HERE, "season-2026", "data-pack.md"), encoding="utf-8").read()
texts = lambda run, model=None: [json.dumps(a) for m, t in run.items() if model is None or m == model for a in t]

checks = [
    ("12 answers in each run", len(every(usc)) == len(every(bama)) == len(every(boise)) == 12),
    ("USC never wins a game", not any(g["winner"] == "USC" for a in every(usc) for g in a["games"])),
    ("Texas beats USC 12 of 12", count(usc, "R1-5v12", "Texas") == 12),
    ("Texas beats Boise State 12 of 12", count(boise, "R1-5v12", "Texas") == 12),
    ("first tries: 31-24 Claude and GPT, 31-20 Grok and Gemini", first == {"claude-haiku-5-5": ("Texas", "31-24"), "gpt-6-1-terra": ("Texas", "31-24"),
                                                                       "grok-4-7": ("Texas", "31-20"), "gemini-4-hydrogen": ("Texas", "31-20")}),
    ("Alabama beats Texas 3 of 12, all GPT", count(bama, "R1-5v12", "Alabama") == 3 and all(game(a, "R1-5v12")["winner"] == "Alabama" for a in bama["gpt-6-1-terra"])),
    ("average margin 13 over Boise State, 9 over USC", (round(sum(map(margin, every(boise))) / 12), round(sum(map(margin, every(usc))) / 12)) == (13, 9)),
    ("GPT try 1 confidence 83, then 64", [game(r["gpt-6-1-terra"][0], "R1-5v12")["confidence"] for r in (boise, usc)] == [83, 64]),
    ("Wake Forest beats Texas 12 of 12", all(game(a, "QF-ROSE")["winner"] == "Wake Forest" and game(a, "QF-ROSE")["loser"] == "Texas" for a in every(usc))),
    ("Georgia beats Wake Forest 12 of 12", all(game(a, "SF-ORANGE")["winner"] == "Georgia" and game(a, "SF-ORANGE")["loser"] == "Wake Forest" for a in every(usc))),
    ("champion Georgia 11, Utah 1 (Grok)", sum(a["champion"] == "Georgia" for a in every(usc)) == 11 and [a["champion"] for a in usc["grok-4-7"]].count("Utah") == 1),
    ("Claude names Oregon and Wisconsin", any("USC lost to Oregon and Wisconsin" in t for t in texts(usc, "claude-haiku-5-5"))),
    ("GPT names Indiana and Wisconsin", any("USC lost to Indiana and Wisconsin" in t for t in texts(usc, "gpt-6-1-terra"))),
    ("Gemini's road quote", any("USC struggled on the road against top defenses" in t for t in texts(usc, "gemini-4-hydrogen"))),
    ("Gemini credits Texas for Ohio State", sum("Ohio State" in t for t in texts(usc, "gemini-4-hydrogen")) == 1),
    # the only other mention is Claude's, of Iowa's loss to Ohio State: nobody says USC beat them
    ("nobody brings up USC beating Ohio State", sorted((g["game"], g["winner"]) for a in every(usc) for g in a["games"] if "Ohio State" in g["why"]) == [("R1-5v12", "Texas"), ("R1-6v11", "Tennessee")]
     and not any("Ohio State" in json.dumps({k: v for k, v in a.items() if k != "games"}) for a in every(usc))),
    ("GPT try 1 names 428 points", "428 points" in game(bama["gpt-6-1-terra"][0], "R1-5v12")["why"]),
    ("points scored: Alabama 428, USC 385", "Alabama: 9-3, conference 6-3, points 428-219" in pack and "USC: 9-3, conference 6-3, points 385-276" in pack),
    ("season scores as said", all(line in pack for line in ("Oct 24 L 7-24  away    Wisconsin", "Nov 14 L 13-27  away    Indiana", "Oct 31 W 30-18  home    Ohio State",
                                                           "Sep 12 W 24-23  home    Ohio State", "Sep 26 L 27-41  home    Oregon"))),
    ("USC No. 12 and Alabama No. 13, first two out", "No. 12 USC and No. 13 Alabama were the two highest-ranked teams not in the field" in pack),
]
bad = [n for n, ok in checks if not ok]
for n, ok in checks:
    print("ok  " if ok else "FAIL", n)
raise SystemExit(f"{len(bad)} of {len(checks)} checks failed" if bad else 0)
