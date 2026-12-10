#!/usr/bin/env python3
"""Print everything the playoff picks run said, for scripting the videos: every try of every model game by game, where
the official picks (try 1, or the first valid try) agree and split, the upsets, the champions, the confidence.

Usage: python3 experiments/cfp/picks_report.py experiments/runs/cfp-picks-1
"""
import json, os, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import picks

run = sys.argv[1]
models = sorted(m for m in os.listdir(run) if os.path.isdir(os.path.join(run, m)))
rows = {}
for m in models:
    n = 1
    while os.path.isfile(os.path.join(run, m, f"try-{n}.json")):
        rows[(m, n)] = json.load(open(os.path.join(run, m, f"try-{n}.json"), encoding="utf-8")); n += 1
s = json.load(open(os.path.join(run, "summary.json"), encoding="utf-8"))
print(f"run {run}: prompt sha {s['prompt_sha256'][:16]}, ${s['usd_total']}, dry_run={s['dry_run']}")
for (m, n), r in rows.items():
    print(f"\n=== {m} try {n}: {'valid' if r['valid'] else 'NOT VALID: ' + '; '.join(r['problems'])}  ({r.get('output_tokens')} tokens out, {r.get('seconds')} s, asked {r.get('asked_at')})")
    p = r.get("parsed")
    if not r["valid"]:
        print((r.get("reply") or "")[-400:]); continue
    ups = {u[0] for u in picks.upsets(p)}
    for x in p["games"]:
        print(f"  {x['game']:10} {picks.SEEDS[x['winner']]:>2} {x['winner']} {x['score']} over {picks.SEEDS[x['loser']]} {x['loser']}  conf {x['confidence']}{'  UPSET' if x['game'] in ups else ''}  | {x['why']}")
    print(f"  champion {p['champion']}: {p['champion_why']}")
    print(f"  biggest_upset: {p['biggest_upset']}")
    print(f"  toughest_call: {p['toughest_call']}")
    print(f"  summary: {p['summary']}")

off = {m: picks.official(run, m) for m in models}
print("\n=== OFFICIAL PICKS (the ones shown and scored) ===")
for m, (n, p) in off.items():
    print(f"{m}: try {n}" if p else f"{m}: no valid try")
valid = {k: r["parsed"] for k, r in rows.items() if r["valid"]}
print("\ngame by game: official picks, then all valid tries")
for i, gid in enumerate(picks.IDS):
    o = {m: (p["games"][i]["winner"], p["games"][i]["score"], p["games"][i]["confidence"]) for m, (n, p) in off.items() if p}
    allw = Counter(p["games"][i]["winner"] for p in valid.values())
    print(f"  {gid:10} official: " + "; ".join(f"{m.split('-')[0]} {w} {sc} ({c})" for m, (w, sc, c) in o.items()))
    print(f"  {'':10} all {len(valid)} valid tries: " + ", ".join(f"{t} {k}" for t, k in allw.most_common()))
print("\nchampions, all valid tries: " + ", ".join(f"{t} {k}" for t, k in Counter(p["champion"] for p in valid.values()).most_common()))
print("finals, all valid tries: " + ", ".join(f"{a} over {b} x{k}" for (a, b), k in Counter((p['games'][10]['winner'], p['games'][10]['loser']) for p in valid.values()).most_common()))
print("upsets per valid try: " + ", ".join(f"{m.split('-')[0]}#{n}: {len(picks.upsets(p))}" for (m, n), p in valid.items()))
for m, (n, p) in off.items():
    if p:
        g = p["games"]
        lo, hi = min(g, key=lambda x: x["confidence"]), max(g, key=lambda x: x["confidence"])
        close = min(g, key=lambda x: picks.points(x["score"])[0] - picks.points(x["score"])[1])
        print(f"{m} official: least sure {lo['game']} ({lo['confidence']}), surest {hi['game']} ({hi['confidence']}), closest score {close['game']} {close['score']}, same picks in tries: "
              + str([all(q['games'][i]['winner'] == p['games'][i]['winner'] for i in range(11)) for (mm, nn), q in valid.items() if mm == m]))
