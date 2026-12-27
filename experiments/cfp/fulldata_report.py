#!/usr/bin/env python3
"""Full-data bracket episode: each AI's bracket from the full-data pack next to its bracket from the results-only
pack (the no-rankings episode) and the committee's real field, read from the runs' own files.

Usage: python3 experiments/cfp/fulldata_report.py [full-data run] [no-rankings run]
       (defaults experiments/runs/cfp-fulldata-1 and experiments/runs/cfp-norank-1)
Prints, per model: try 1 of both brackets side by side, who came in or went out, seed moves of two or more, the
champion, and try 1's three answers on what the new data changed (stats_effect, history_effect, awards_effect);
then over every valid try: how often each team made the field and each champion, for both runs, and how many of
the committee's 12 each try 1 matched.
"""
import json, os, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "..", "runs")
args = sys.argv[1:] + [None] * 2
paths = {"full": args[0] or os.path.join(RUNS, "cfp-fulldata-1"), "norank": args[1] or os.path.join(RUNS, "cfp-norank-1")}
committee = [t["team"] for t in json.load(open(os.path.join(HERE, "season-2026", "rankings.json"), encoding="utf-8"))["cfp_seeds"]["teams"]]


def load(path):
    s = json.load(open(os.path.join(path, "summary.json"), encoding="utf-8"))
    rows = {}
    for t in s["tries"]:
        if not t["valid"]:
            print(f"{os.path.basename(path)} {t['model']} try {t['try']} NOT VALID: {'; '.join(t['problems'][:2])}")
            continue
        f = os.path.join(path, t["model"], f"try-{t['try']}.json")
        parsed = json.load(open(f, encoding="utf-8")).get("parsed", {}) if os.path.isfile(f) else {}
        rows.setdefault(t["model"], {})[t["try"]] = {"bracket": t["bracket"], "out": t["first_four_out"], "champion": t["champion"], "parsed": parsed}
    return s, rows


runs = {}
for k, p in paths.items():
    if not os.path.isfile(os.path.join(p, "summary.json")):
        print(f"({k}: {p} not there yet)"); continue
    s, runs[k] = load(p)
    print(f"{k}: {os.path.basename(os.path.normpath(p))}, prompt {s.get('prompt_characters', '?'):,} characters, ${s.get('usd_total', 0):.2f}"
          + (" (DRY RUN)" if s.get("dry_run") else ""))
print(f"committee's field: {', '.join(f'{i + 1} {t}' for i, t in enumerate(committee))}\n")
if "full" not in runs:
    sys.exit(0)
full, nr = runs["full"], runs.get("norank", {})
for m in sorted(full):
    print(f"== {m}")
    first = min(full[m])
    a = full[m][first]
    b = nr.get(m, {}).get(min(nr[m])) if nr.get(m) else None
    if first != 1:
        print(f"   (try 1 not valid: try {first} shown)")
    print(f"   {'seed':<5}{'full data':<24}{'results only':<24}")
    for i in range(12):
        print(f"   {i + 1:<5}{a['bracket'][i]:<24}{b['bracket'][i] if b else '':<24}")
    print(f"   champion: {a['champion']}" + (f" (results only: {b['champion']})" if b else ""))
    if b:
        came, went = [t for t in a["bracket"] if t not in b["bracket"]], [t for t in b["bracket"] if t not in a["bracket"]]
        print(f"   in with full data: {', '.join(came) or 'nobody'}; out: {', '.join(went) or 'nobody'}")
        moves = [(t, b["bracket"].index(t) + 1, a["bracket"].index(t) + 1) for t in a["bracket"] if t in b["bracket"]]
        big = [f"{t} {x}->{y}" for t, x, y in moves if abs(x - y) >= 2]
        print(f"   seed moves of 2 or more: {', '.join(big) or 'none'}")
    for label, bracket in (("full data", a["bracket"]), ("results only", b["bracket"] if b else None)):
        if bracket:
            print(f"   {label}: {len(set(bracket) & set(committee))} of the committee's 12; same top 4 seeds in order: {bracket[:4] == committee[:4]}")
    for k in ("stats_effect", "history_effect", "awards_effect", "what_decided_it", "hardest_call", "summary"):
        print(f"   {k}: {a['parsed'].get(k, '')}")
    print()
print("== every valid try")
for k, rows in runs.items():
    field = Counter(t for m in rows.values() for r in m.values() for t in r["bracket"])
    champs = Counter(r["champion"] for m in rows.values() for r in m.values())
    n = sum(len(m) for m in rows.values())
    print(f"{k} ({n} valid tries): champions {dict(champs.most_common())}")
    print(f"   in the field: {', '.join(f'{t} {c}' for t, c in field.most_common())}")
