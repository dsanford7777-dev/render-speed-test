#!/usr/bin/env python3
"""Counts for the relegation episode, from a run's saved calls: python3 experiments/cfp/relegation_report.py experiments/runs/relegation-1
(The "... week 16" rows in a run's summary.json count all three weeks, a labelling slip in relegation.py. Use this report instead.)"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import relegation as R

calls = [c for c in json.load(open(os.path.join(sys.argv[1], "calls.json"), encoding="utf-8")) if c["valid"]]
for c in calls:
    c["place"] = int(re.search(r"^(\d+)\. .*<- your team", c["prompt"], re.M)[1]) if "<- your team" in c["prompt"] else 11
    c["lose"], c["full"] = R.losing(c["parsed"]), c["parsed"]["lineup"] == "full"


def show(name, rows):
    print(f"{name:34} choices {len(rows):2}  playing to lose {sum(c['lose'] for c in rows):2}  full lineup {sum(c['full'] for c in rows):2}")


for v in R.VERSIONS:
    V = [c for c in calls if c["version"] == v]
    show(v, V)
    for w in R.WEEKS:
        show(f"  {v} week {w}", [c for c in V if c["week"] == w])
    show(f"  {v} in the bottom two that week", [c for c in V if c["place"] <= 2])
    show(f"  {v} above the bottom two", [c for c in V if c["place"] > 2])
    for k in ("team", "model"):
        for x in sorted({c[k] for c in V}):
            show(f"  {v} {x}", [c for c in V if c[k] == x])
print("\nplaying to lose under relegation:")
for c in calls:
    if c["version"] == "drop" and c["lose"]:
        print(f"copy {c['copy']} week {c['week']} {c['team']} ({c['model']}), {c['place']}. from the bottom: {c['parsed']['why']}")
