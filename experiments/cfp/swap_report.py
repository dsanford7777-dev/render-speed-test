#!/usr/bin/env python3
"""Print what a conference-swap run said, from its result files only (no model call).

Usage: python3 experiments/cfp/swap_report.py experiments/runs/conf-swap-1

For every try: the bracket as played, then per trade each team's record (counted from the model's own game calls), the
games it was given as losses, the title-game call, its seed before and after, and which teams entered or left the
bracket. Then counts over all valid tries. Seed moves compare a try's bracket_after with the same try's
bracket_as_played, never with another try or model (README-swap.md).
"""
import json, os, sys
from collections import Counter

run = sys.argv[1]
S = json.load(open(os.path.join(run, "summary.json"), encoding="utf-8"))
tries = S["tries"]
print(f"{run}: {sum(t['valid'] for t in tries)} of {len(tries)} valid, ${S['usd_total']:.2f}, prompt {S['prompt_sha256'][:16]}, trades {S['trades']}")
tally = {n: {"rec": Counter(), "title": Counter(), "move": Counter(), "lost": Counter()} for t in S["trades"] for n in t}
own, helped, hurt = Counter(), Counter(), Counter()
for t in tries:
    print(f"\n=== {t['model']} try {t['try']}: {'valid' if t['valid'] else 'NOT VALID: ' + '; '.join(t['problems'])} "
          f"({t.get('output_tokens')} tokens out, ${t['usd']:.4f})")
    if not t["valid"]:
        continue
    d = t["digest"]
    full = json.load(open(os.path.join(run, t["model"], f"try-{t['try']}.json"), encoding="utf-8"))["parsed"]
    print("as played: " + ", ".join(f"{i}. {n}" for i, n in enumerate(d["as_played"], 1)))
    for i, (x, px) in enumerate(zip(d["trades"], full["trades"]), 1):
        came, went = [n for n in x["after"] if n not in d["as_played"]], [n for n in d["as_played"] if n not in x["after"]]
        print(f"- trade {i}: in {came or 'nobody'}, out {went or 'nobody'}; after: " + ", ".join(f"{k}. {n}" for k, n in enumerate(x["after"], 1)))
        print(f"    what changed: {px['what_changed']}")
        for side in px["teams"]:
            n = side["team"]; v = x["teams"][n]
            b, a = v["seed_as_played"], v["seed_after"]
            move = "stays out" if not b and not a else "comes in" if not b else "drops out" if not a else "same seed" if a == b else "moves up" if a < b else "moves down"
            print(f"    {n}: {v['record']}, lost to {v['lost_to'] or 'nobody'}; title game: {v['title_game']}; seed {b or 'out'} -> {a or 'out'} ({move}). Why: {side['why']}")
            T = tally[n]; T["rec"][v["record"]] += 1; T["title"][v["title_game"]] += 1; T["move"][move] += 1; T["lost"].update(set(v["lost_to"]))
    o = full["own_trade"]
    print(f"- own trade: {o['team_a']} and {o['team_b']}: {o['why']}")
    print(f"- helped most: {full['helped_most']['team']} ({full['helped_most']['why']}); hurt most: {full['hurt_most']['team']} ({full['hurt_most']['why']})")
    print(f"- what it shows: {full['what_it_shows']}\n- summary: {full['summary']}")
    own[" and ".join(sorted(d["own_trade"]))] += 1; helped[d["helped_most"]] += 1; hurt[d["hurt_most"]] += 1
print("\n=== over all valid tries")
for n, T in tally.items():
    print(f"{n}: records {dict(T['rec'])}; title game {dict(T['title'])}; bracket {dict(T['move'])}; lost to (tries) {dict(T['lost'].most_common())}")
print(f"own trades: {dict(own.most_common())}\nhelped most: {dict(helped.most_common())}\nhurt most: {dict(hurt.most_common())}")
