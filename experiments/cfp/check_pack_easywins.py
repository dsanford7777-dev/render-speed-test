#!/usr/bin/env python3
"""Second look at the easy-wins pack, from its own text and against the full no-rankings pack (season-2026-norank), not
the code that wrote it. Usage: python3 experiments/cfp/check_pack_easywins.py"""
import os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
read = lambda s: open(os.path.join(here, s, "data-pack.md"), encoding="utf-8").read()
new, old = read("season-2026-easywins"), read("season-2026-norank")
GAME = re.compile(r"^([A-Z][a-z]{2} \d+)\s+([WL]) (\d+-\d+(?: \(\d*OT\))?)\s+(home|away|neutral)\s+(.+?) \((FCS|no winning record|\d+-\d+)\)( \[.+\])?$")
bad = []


def blocks(text, head):
    res, cur = {}, None
    for line in text.split(head)[1].splitlines():
        m, g = re.match(r"^([^:]+): (\d+-\d+)(,.*)?$", line), GAME.match(line)
        if g:
            cur["games"].append(g.groups())
        elif m:
            cur = res[m.group(1)] = {"rec": m.group(2), "games": []}
    return res


full, easy = blocks(old, "## 4. Every FBS team, every game"), blocks(new, "## 3. Every team with a winning record")
win = {t for t, b in full.items() if int(b["rec"].split("-")[0]) > int(b["rec"].split("-")[1])}
if len(full) != 138: bad.append(f"{len(full)} teams read from the full pack")
if set(easy) != win: bad.append(f"teams listed differ: {sorted(set(easy) ^ win)}")
gone = 0
for t in sorted(win & set(easy)):
    want = [g for g in full[t]["games"] if g[1] == "L" or g[4] in win and g[5] != "FCS"]
    gone += len(full[t]["games"]) - len(want)
    strip = lambda gs: [g[:5] + g[6:] for g in gs]
    if strip(want) != strip(easy[t]["games"]): bad.append(f"{t}: the games left are not the right ones")
    n = "%d-%d" % tuple(sum(g[1] == k for g in easy[t]["games"]) for k in "WL")
    if easy[t]["rec"] != n: bad.append(f"{t}: record {easy[t]['rec']}, its lines give {n}")
    for g in easy[t]["games"]:
        exp = easy[g[4]]["rec"] if g[4] in win and g[5] != "FCS" else "FCS" if g[5] == "FCS" else "no winning record"
        if g[5] != exp: bad.append(f"{t}: {g[4]} printed as {g[5]}, should be {exp}")
for pat in (r"No\. ?\d", r"#\d", r"\bAP\b", r"top 25", r"unranked", r"\d+-\d+ against"):
    if re.search(pat, new): bad.append(f"ranking or record word: {pat}")
if len(new.split("## 3.")[1].splitlines()) != 4 + sum(len(b["games"]) + 2 for b in easy.values()) - 1 + 2 * new.count("\n### "):
    print("note: line count differs from teams + games; look for a line that was not understood")
print("\n".join(bad[:30]) if bad else f"ok: {len(easy)} teams, {sum(len(b['games']) for b in easy.values())} game lines left, {gone} wins erased; every record adds up")
for t in ("Utah", "Georgia", "Wake Forest", "Texas", "Notre Dame", "Miami", "Indiana", "BYU", "Tennessee", "Texas Tech", "Iowa", "Alabama", "Boise State"):
    print(f"  {t}: {full[t]['rec']} -> {easy[t]['rec']}")
sys.exit(1 if bad else 0)
