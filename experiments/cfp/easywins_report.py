#!/usr/bin/env python3
"""Easy-wins-erased brackets beside the no-rankings brackets, from the runs' own files.
Usage: python3 experiments/cfp/easywins_report.py [before run] [after run]   (default cfp-norank-1, cfp-easywins-1)"""
import json, os, sys
from collections import Counter

RUNS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "runs")
names = (sys.argv[1:] + ["cfp-norank-1", "cfp-easywins-1"][len(sys.argv) - 1:])[:2]
runs = [[t for t in json.load(open(os.path.join(RUNS, n, "summary.json"), encoding="utf-8"))["tries"]] for n in names]
for n, r in zip(names, runs):
    for t in r:
        if not t["valid"]: print(f"{n} {t['model']} try {t['try']} NOT VALID: {t['problems']}")
ok = [[t for t in r if t["valid"]] for r in runs]
for m in sorted({t["model"] for t in ok[1]}):
    a, b = (min((t for t in r if t["model"] == m), key=lambda t: t["try"]) for r in ok)
    print(f"\n== {m} (tries {a['try']}, {b['try']})")
    for lab, t in (("before", a), ("after ", b)):
        print(f"  {lab}: " + ", ".join(f"{i + 1} {x}" for i, x in enumerate(t["bracket"])) + f" | champion {t['champion']} | out {', '.join(t['first_four_out'])}")
    print("  in: " + ", ".join(x for x in b["bracket"] if x not in a["bracket"]) + " | out: " + ", ".join(x for x in a["bracket"] if x not in b["bracket"]))
    for t in (t for t in ok[1] if t["model"] == m and t is not b):
        print(f"  try {t['try']}: " + ", ".join(t["bracket"]) + f" | champion {t['champion']}")
print("\n== seeds over every valid try, before -> after")
seeds = [{x: sorted(t["bracket"].index(x) + 1 for t in r if x in t["bracket"]) for x in {x for t in r for x in t["bracket"]}} for r in ok]
for x in sorted(set(seeds[0]) | set(seeds[1]), key=lambda x: (-len(seeds[1].get(x, [])), sum(seeds[1].get(x, [99])))):
    print(f"  {x}: in {len(seeds[0].get(x, []))} of {len(ok[0])} {seeds[0].get(x, [])} -> in {len(seeds[1].get(x, []))} of {len(ok[1])} {seeds[1].get(x, [])}")
print("champions:", dict(Counter(t["champion"] for t in ok[0])), "->", dict(Counter(t["champion"] for t in ok[1])))
