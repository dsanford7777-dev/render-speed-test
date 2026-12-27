#!/usr/bin/env python3
"""SEC bias episode: the neutral, SEC-biased and blind brackets side by side, read from the runs' own files.

Usage: python3 experiments/cfp/secbias_report.py [neutral run] [biased run] [blind run]
       (defaults experiments/runs/cfp-norank-1, cfp-secbias-1, cfp-blind-1; a run not there yet is skipped)
Prints, per model: try 1 of each bracket with SEC teams marked, who is in or out against neutral, seed changes of
SEC teams; then counts over every valid try: SEC teams in the field, each SEC team's seeds, champions.
"""
import csv, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "..", "runs")
args = sys.argv[1:] + [None] * 3
paths = {"neutral": args[0] or os.path.join(RUNS, "cfp-norank-1"), "biased": args[1] or os.path.join(RUNS, "cfp-secbias-1"),
         "blind": args[2] or os.path.join(RUNS, "cfp-blind-1")}
teams = {r["team"]: r for r in csv.DictReader(open(os.path.join(HERE, "season-2026", "teams.csv"), encoding="utf-8"))}
SEC = {t for t, r in teams.items() if r["conference"] == "Southeastern Conference"}
mark = lambda t: f"{t}*" if t in SEC else t

runs = {}
for cond, p in paths.items():
    f = os.path.join(p, "summary.json")
    if not os.path.isfile(f):
        print(f"({cond}: {p} not there yet)"); continue
    s = json.load(open(f, encoding="utf-8"))
    rows = {}
    for t in s["tries"]:
        if t["valid"]:
            rows.setdefault(t["model"], {})[t["try"]] = {"bracket": t.get("bracket_real") or t["bracket"],
                                                          "out": t.get("first_four_out_real") or t["first_four_out"],
                                                          "champion": t.get("champion_real") or t["champion"]}
        else:
            print(f"{cond} {t['model']} try {t['try']} NOT VALID: {t['problems'][:2]}")
    runs[cond] = rows
print("* = SEC team\n")
models = sorted({m for r in runs.values() for m in r})
for m in models:
    print(f"== {m}")
    shown = {}
    for cond, rows in runs.items():
        tries = rows.get(m, {})
        if not tries:
            print(f"  {cond}: no valid try"); continue
        n = min(tries); shown[cond] = tries[n]
        b = tries[n]["bracket"]
        print(f"  {cond} (try {n}): " + ", ".join(f"{i + 1} {mark(t)}" for i, t in enumerate(b)) + f" | champion {mark(tries[n]['champion'])}"
              + f" | SEC in field {sum(t in SEC for t in b)}")
    base = shown.get("neutral")
    for cond in ("biased", "blind"):
        if base and cond in shown:
            b0, b1 = base["bracket"], shown[cond]["bracket"]
            ins, outs = [t for t in b1 if t not in b0], [t for t in b0 if t not in b1]
            moves = [f"{mark(t)} {b0.index(t) + 1}->{b1.index(t) + 1}" for t in b1 if t in b0 and b0.index(t) != b1.index(t)]
            print(f"  {cond} v neutral: in {', '.join(map(mark, ins)) or '-'}; out {', '.join(map(mark, outs)) or '-'}; moved {', '.join(moves) or '-'}")
print("\n== over every valid try")
for cond, rows in runs.items():
    allb = [(m, n, x) for m, tr in rows.items() for n, x in tr.items()]
    secn = [sum(t in SEC for t in x["bracket"]) for _, _, x in allb]
    seeds = {}
    for _, _, x in allb:
        for i, t in enumerate(x["bracket"]):
            if t in SEC:
                seeds.setdefault(t, []).append(i + 1)
    champs = {}
    for _, _, x in allb:
        champs[x["champion"]] = champs.get(x["champion"], 0) + 1
    print(f"  {cond}: {len(allb)} valid; SEC teams per field {secn} (total {sum(secn)}); champions {champs}")
    for t, v in sorted(seeds.items(), key=lambda kv: (-len(kv[1]), sum(kv[1]) / len(kv[1]))):
        print(f"     {t}: in {len(v)} of {len(allb)}, seeds {sorted(v)}")
