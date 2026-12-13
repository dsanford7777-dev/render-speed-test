#!/usr/bin/env python3
"""Second look at the conference-swap pack, reading only the pack's own text (not the code that wrote it):
the pack must start with the no-rankings pack byte for byte, and every line of section 5 (a traded team's new
schedule) must be a regular-season game line of the OTHER team of its trade in section 4: same date, same site, same
opponent and record, same result and score, in the same order, nothing missing and nothing added.

Usage: python3 experiments/cfp/check_pack_swap.py experiments/cfp/swap-2026
"""
import json, os, re, sys

folder = sys.argv[1]
cfg = json.load(open(os.path.join(folder, "swap.json"), encoding="utf-8"))
text = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
base = open(os.path.join(os.path.dirname(os.path.abspath(folder)), cfg["pack_from"], "data-pack.md"), encoding="utf-8").read()
bad = []
if not text.startswith(base):
    sys.exit("the pack does not start with the no-rankings pack")
five = text[len(base):]
if not five.lstrip().startswith("## 5."):
    bad.append("what follows the no-rankings pack is not section 5")


def real(team):
    """The team's regular-season game lines in section 4 as (date, site, opponent, record, W/L, score, overtime)."""
    m = re.search(r"\n" + re.escape(team) + r": \d+-\d+.*?\n  schedule:.*?\n(.*?)(?:\n\n|\Z)", base, re.S)
    out = []
    for line in m.group(1).splitlines():
        g = re.match(r"^([A-Z][a-z]{2} \d+)\s+([WL]) (\d+-\d+)((?: \(\d*OT\))?)\s+(home|away|neutral)\s+(.+?) \((FCS|\d+-\d+)\)( \[.+\])?$", line)
        if not g:
            bad.append(f"{team}: section 4 line not understood: {line!r}")
        elif not g.group(8):
            out.append((g.group(1), g.group(5), g.group(6), g.group(7), g.group(2), g.group(3), g.group(4)))
    return out


blocks = re.split(r"\n### Trade \d+: ", five)[1:]
if len(blocks) != len(cfg["trades"]):
    bad.append(f"section 5 holds {len(blocks)} trades, swap.json {len(cfg['trades'])}")
count = 0
for (a, b), blk in zip(cfg["trades"], blocks):
    if not blk.startswith(f"{a} (") or f") and {b} (" not in blk.splitlines()[0]:
        bad.append(f"trade heading does not name {a} and {b}: {blk.splitlines()[0]!r}")
    for me, other in ((a, b), (b, a)):
        m = re.search(r"\n" + re.escape(me) + r" in the .+?: the (\d+) regular-season games " + re.escape(other)
                      + r" played \(" + re.escape(other) + r" went (\d+)-(\d+) in them; " + re.escape(me)
                      + r"'s own regular season was (\d+)-(\d+)\)\n(.*?)(?:\n\n|\Z)", blk, re.S)
        if not m:
            bad.append(f"no schedule block for {me} taking {other}'s games"); continue
        got = []
        for line in m.group(6).splitlines():
            g = re.match(r"^\s*(\d+)\. ([A-Z][a-z]{2} \d+)\s+(home|away|neutral)\s+(.+?) \((FCS|\d+-\d+)\): " + re.escape(other)
                         + r" (won|lost) (\d+-\d+)((?: \(\d*OT\))?)$", line)
            if not g:
                bad.append(f"{me}: section 5 line not understood: {line!r}"); continue
            got.append((g.group(2), g.group(3), g.group(4), g.group(5), "W" if g.group(6) == "won" else "L", g.group(7), g.group(8)))
        want, mine = real(other), real(me)
        if got != want:
            bad.append(f"{me}: its new schedule is not {other}'s regular season, line for line")
        if len(want) != int(m.group(1)) or (sum(x[4] == "W" for x in want), sum(x[4] == "L" for x in want)) != (int(m.group(2)), int(m.group(3))):
            bad.append(f"{me}: the count or record printed for {other}'s games is wrong")
        if (sum(x[4] == "W" for x in mine), sum(x[4] == "L" for x in mine)) != (int(m.group(4)), int(m.group(5))):
            bad.append(f"{me}: its own regular-season record is printed wrong")
        if me in [x[2] for x in want]:
            bad.append(f"{me} is an opponent in its own new schedule")
        count += len(got)
if re.search(r"No\. ?\d|\bAP\b|top 25|ranked|\bpoll\b|\bseed", five):
    bad.append("section 5 holds a ranking word")
print("\n".join(bad) if bad else f"swap pack OK: {len(blocks)} trades, {count} schedule lines match section 4; section 5 is {len(five):,} characters")
sys.exit(1 if bad else 0)
