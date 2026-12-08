#!/usr/bin/env python3
"""Second look at the no-rankings data pack, reading only the pack's own text (not the code that wrote it):
every team's schedule line is added up again from its printed game lines, the conference table is added up again
from the game lines, and the text is searched for anything that would give a ranking away.

Usage: python3 experiments/cfp/check_pack_norank.py experiments/cfp/season-2026-norank
"""
import csv, json, os, re, sys
from collections import defaultdict

folder = sys.argv[1]
text = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
src = os.path.join(os.path.dirname(os.path.abspath(folder)), json.load(open(os.path.join(folder, "norank.json")))["source"])
teams = {t["team"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
bad = []

# 1. parse section 4: team blocks
blocks, cur = {}, None
for line in text.split("## 4. Every FBS team, every game")[1].splitlines():
    m = re.match(r"^(.+?): (\d+)-(\d+)(?:, conference \d+-\d+)?, points (\d+)-(\d+)$", line)
    if m and m.group(1) in teams:
        cur = {"rec": (int(m.group(2)), int(m.group(3))), "games": [], "sched": None}; blocks[m.group(1)] = cur
    elif line.startswith("  schedule:"):
        cur["sched"] = line
    else:
        g = re.match(r"^[A-Z][a-z]{2} \d+\s+([WL]) (\d+)-(\d+)(?: \(\d*OT\))?\s+(home|away|neutral)\s+(.+?) \((FCS|\d+-\d+)\)(?: \[.+\])?$", line)
        if g:
            cur["games"].append((g.group(1), g.group(4), g.group(5), g.group(6)))
        elif line.strip() and not line.startswith(("###", "Conferences are", "- ", "Each game line")):
            bad.append(f"line not understood: {line!r}")
if set(blocks) != set(teams):
    bad.append(f"teams in the pack differ from teams.csv: {sorted(set(blocks) ^ set(teams))[:5]}")
h2h = defaultdict(lambda: [0, 0])
for name, b in blocks.items():
    if (sum(g[0] == "W" for g in b["games"]), sum(g[0] == "L" for g in b["games"])) != b["rec"]:
        bad.append(f"{name}: game lines do not give its record")
    for r, _, opp, orec in b["games"]:
        h2h[(name, opp)][0 if r == "W" else 1] += 1
        if orec != "FCS" and (opp not in blocks or "%d-%d" % blocks[opp]["rec"] != orec):
            bad.append(f"{name}: opponent {opp} printed as {orec}")

def opp(name):
    w = l = 0
    for _, _, o, orec in blocks[name]["games"]:
        if orec != "FCS":
            w += blocks[o]["rec"][0] - h2h[(o, name)][0]; l += blocks[o]["rec"][1] - h2h[(o, name)][1]
    return w, l

for name, b in blocks.items():
    o = opp(name)
    oo = [sum(x) for x in zip(*[opp(g[2]) for g in b["games"] if g[3] != "FCS"])]
    cnt = lambda test: "%d-%d" % (sum(1 for g in b["games"] if test(g) and g[0] == "W"), sum(1 for g in b["games"] if test(g) and g[0] == "L"))
    winning = lambda g: g[3] != "FCS" and blocks[g[2]]["rec"][0] > blocks[g[2]]["rec"][1]
    want = (f"  schedule: opponents {o[0]}-{o[1]} ({('%.3f' % (o[0] / (o[0] + o[1]))).lstrip('0')}); opponents' opponents {oo[0]}-{oo[1]} "
            f"({('%.3f' % (oo[0] / (oo[0] + oo[1]))).lstrip('0')}); against winning FBS teams {cnt(winning)}, "
            f"other FBS teams {cnt(lambda g: g[3] != 'FCS' and not winning(g))}, FCS {cnt(lambda g: g[3] == 'FCS')}; "
            f"home {cnt(lambda g: g[1] == 'home')}, away {cnt(lambda g: g[1] == 'away')}, neutral {cnt(lambda g: g[1] == 'neutral')}")
    if b["sched"] != want:
        bad.append(f"{name}: schedule line\n   pack: {b['sched']}\n  check: {want}")

# 2. the conference table, added up again from the game lines
short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
lab = lambda team: "independents" if teams[team]["conference"] == "FBS Independents" else short[teams[team]["conference"]]
grid = defaultdict(lambda: [0, 0])
for name, b in blocks.items():
    for r, _, o, orec in b["games"]:
        other = "FCS" if orec == "FCS" else lab(o)
        if other != lab(name):
            grid[(lab(name), other)][0 if r == "W" else 1] += 1
sec3 = text.split("## 3. How the conferences did against each other")[1].split("## 4.")[0]
head = None
for line in sec3.splitlines():
    m = re.match(r"^- (.+?) \((?:Notre Dame, UConn\) \()?\d+ teams\): .*against FCS teams (\d+-\d+)$", line)
    if m:
        head = "independents" if m.group(1).startswith("Independents") else m.group(1)
        if "%d-%d" % tuple(grid[(head, "FCS")]) != m.group(2):
            bad.append(f"{head}: FCS record")
        allfbs = [sum(v[i] for (a, o), v in grid.items() if a == head and o != "FCS") for i in (0, 1)]
        if f"against all FBS teams outside it {allfbs[0]}-{allfbs[1]};" not in line:
            bad.append(f"{head}: total against FBS teams should be {allfbs}")
    elif line.startswith("  By opponent's conference: "):
        got = dict(re.match(r"(.+) (\d+-\d+)$", p).groups() for p in line.split(": ", 1)[1].split(", "))
        want = {o: "%d-%d" % tuple(v) for (a, o), v in grid.items() if a == head and o != "FCS" and sum(v)}
        if got != want:
            bad.append(f"{head}: by-conference records differ: {got} v {want}")

# 3. nothing that gives a ranking away
rank = json.load(open(os.path.join(src, "rankings.json"), encoding="utf-8"))
for pat in (r"No\. ?\d", r"#\d", r"\bAP\b", r"Associated Press", r"top 25", r"\bunranked\b", r"\bseed(ed)? \d", r"left out", r"December 6", r"first-round bye$"):
    for m in re.finditer(pat, text, re.M):
        bad.append(f"ranking word in the pack: {text[max(0, m.start() - 40):m.end() + 20]!r}")
for t in rank["cfp_top25"]["teams"] + rank["cfp_seeds"]["teams"]:
    if re.search(rf"^{t['rank']}\. {re.escape(t['team'])}\b", text, re.M):
        bad.append(f"a numbered ranking line for {t['team']}")
print(f"{len(blocks)} teams, {sum(len(b['games']) for b in blocks.values())} game lines read from the pack")
if bad:
    print("\n".join(bad[:40])); sys.exit(1)
print("no-rankings pack: every schedule line and conference record adds up from the pack's own game lines; no ranking found")
