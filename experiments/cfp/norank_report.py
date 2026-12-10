#!/usr/bin/env python3
"""Read a no-rankings bracket run and print what the video may say about it: every try's 12 seeds, how each differs
from the real committee's field and seeds and from the same model's bracket in the first video (run cfp-bracket-1,
where the models saw the rankings), and counts over all valid tries. Prints only what is in the saved answers.

Usage: python3 experiments/cfp/norank_report.py experiments/runs/cfp-norank-1 [experiments/runs/cfp-bracket-1]
"""
import json, os, sys
from collections import Counter

run = sys.argv[1]
old = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(run.rstrip("/")), "cfp-bracket-1")
here = os.path.dirname(os.path.abspath(__file__))
rank = json.load(open(os.path.join(here, "season-2026", "rankings.json"), encoding="utf-8"))
COMMITTEE = [t["team"] for t in rank["cfp_seeds"]["teams"]]
TOP25 = {t["team"]: t["rank"] for t in rank["cfp_top25"]["teams"]}
MODELS = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]


def load(folder, model, n):
    p = os.path.join(folder, model, f"try-{n}.json")
    return json.load(open(p, encoding="utf-8")) if os.path.isfile(p) else None


def seeds(row):
    return [x.get("team") for x in (row.get("parsed") or {}).get("bracket", [])] if row and row.get("parsed") else []


print("committee:", ", ".join(f"{i + 1} {t}" for i, t in enumerate(COMMITTEE)))
valid, shown = [], {}
for m in MODELS:
    for n in (1, 2, 3):
        r = load(run, m, n)
        if r is None:
            print(f"\n== {m} try {n}: no file"); continue
        b = seeds(r)
        print(f"\n== {m} try {n}: {'valid' if r.get('valid') else 'NOT VALID: ' + '; '.join(r.get('problems', []))}  (${r.get('usd')}, {r.get('seconds')} s, out {r.get('output_tokens')} tokens)")
        if not b:
            print("   reply starts:", (r.get("reply") or "")[:200].replace("\n", " ")); continue
        print("   seeds:", ", ".join(f"{i + 1} {t}" for i, t in enumerate(b)))
        p = r["parsed"]
        print("   not in committee's field:", [f"{t} (seed {b.index(t) + 1}; committee rank {TOP25.get(t, 'unranked')})" for t in b if t not in COMMITTEE] or "none")
        print("   committee teams left out:", [f"{t} (committee seed {COMMITTEE.index(t) + 1})" for t in COMMITTEE if t not in b] or "none")
        print("   same 12 as committee:", set(b) == set(COMMITTEE), "| same order:", b == COMMITTEE, "| seeds matching committee:", sum(x == y for x, y in zip(b, COMMITTEE)))
        print("   moves v committee seed:", ", ".join(f"{t} {COMMITTEE.index(t) + 1}>{i + 1}" for i, t in enumerate(b) if t in COMMITTEE and COMMITTEE.index(t) != i) or "none")
        o = seeds(load(old, m, n))
        if o:
            print(f"   v first video (same model, try {n}): in now, not then {[t for t in b if t not in o]}; then, not now {[t for t in o if t not in b]}; same seeds {sum(x == y for x, y in zip(b, o))}")
        print("   first four out:", [x.get("team") for x in p.get("first_four_out", [])])
        print("   champion:", p.get("champion"), "|", p.get("champion_why"))
        print("   followed rules:", p.get("followed_automatic_bid_rules"), "|", p.get("rules_note"))
        print("   what decided it:", p.get("what_decided_it"))
        print("   hardest call:", p.get("hardest_call"))
        print("   summary:", p.get("summary"))
        for x in p.get("bracket", []):
            print(f"      {x.get('seed'):>2} {x.get('team')}: {x.get('why')}")
        for x in p.get("first_four_out", []):
            print(f"      out {x.get('team')}: {x.get('why')}")
        if r.get("valid"):
            valid.append((m, n, b, p))
            shown.setdefault(m, (n, b, p))

print(f"\n==== over the {len(valid)} valid tries ====")
print("in the field:", sorted(Counter(t for _, _, b, _ in valid for t in b).items(), key=lambda x: -x[1]))
print("champion:", Counter(p.get("champion") for *_, p in valid).most_common())
print("seed 1:", Counter(b[0] for _, _, b, _ in valid).most_common())
print("top four (byes):", sorted(Counter(t for _, _, b, _ in valid for t in b[:4]).items(), key=lambda x: -x[1]))
print("home game or bye (seed 1-8):", sorted(Counter(t for _, _, b, _ in valid for t in b[:8]).items(), key=lambda x: -x[1]))
print("same 12 as the committee:", sum(set(b) == set(COMMITTEE) for _, _, b, _ in valid), "| same order:", sum(b == COMMITTEE for _, _, b, _ in valid))
print("followed automatic-bid rules (its own word):", Counter(p.get("followed_automatic_bid_rules") for *_, p in valid))
for t in sorted({t for _, _, b, _ in valid for t in b} | set(COMMITTEE)):
    ss = [b.index(t) + 1 if t in b else None for _, _, b, _ in valid]
    print(f"   {t:<16} committee {COMMITTEE.index(t) + 1 if t in COMMITTEE else '-':>2} | seeds by try: {ss}")
print("\nshown (first valid try):", {m: v[0] for m, v in shown.items()})
if os.path.isfile(os.path.join(run, "summary.json")):
    print("cost: $", json.load(open(os.path.join(run, "summary.json")))["usd_total"])
