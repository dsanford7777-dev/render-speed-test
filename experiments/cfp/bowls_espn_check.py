#!/usr/bin/env python3
"""Checks bowls-2026/results.json against a saved ESPN scoreboard (one of the two sources for every result):

    python3 experiments/cfp/bowls_espn_check.py experiments/cfp/bowls-2026/sources/espn-scoreboard-<date>.json

The scoreboard is fetched on GitHub (ESPN is blocked from the sandbox): commit public/<x>/fetch.json naming
public/<x>/espn-scoreboard-<date>.json and dispatch fetch-files.yml on the branch; the URL is
https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=3&week=1&dates=2026&groups=80&limit=200
Prints every finished bowl, and whether results.json agrees (winner and winner-first score). --write adds bowls that
are final on ESPN but missing from results.json (they still need a second source in sources/results-sources.md).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, "bowls-2026")
sb = json.load(open(sys.argv[1], encoding="utf-8"))
bowls = json.load(open(os.path.join(F, "bowls.json"), encoding="utf-8"))["bowls"]
ids = {b["espn_id"]: b for b in bowls}
rp = os.path.join(F, "results.json")
res = json.load(open(rp, encoding="utf-8")) if os.path.isfile(rp) else {}
bad = 0
for e in sb["events"]:
    b = ids.get(e["id"])
    c = e["competitions"][0]
    if not b or not c["status"]["type"]["completed"]:
        continue
    by = {}
    for x in c["competitors"]:
        tid = x["team"]["id"]
        name = next(t["team"] for t in b["teams"] if t["espn_id"] == tid)
        by[name] = int(x["score"])
    (w, ws), (l, ls) = sorted(by.items(), key=lambda kv: -kv[1])
    espn = {"winner": w, "score": f"{ws}-{ls}"}
    r = res.get(b["id"])
    ok = r and r["winner"] == espn["winner"] and r["score"] == espn["score"]
    bad += 0 if (ok or r is None) else 1
    print(f"{b['id']} {b['name']:<26} ESPN {w} {ws}-{ls} {c['status']['type'].get('detail', '')}: "
          + ("results.json agrees" if ok else "MISSING from results.json" if r is None else f"DIFFERENT in results.json: {r}"))
    if r is None and "--write" in sys.argv:
        res[b["id"]] = espn
if "--write" in sys.argv:
    json.dump(dict(sorted(res.items())), open(rp, "w", encoding="utf-8"), indent=1)
sys.exit(1 if bad else 0)
