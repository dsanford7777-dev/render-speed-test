#!/usr/bin/env python3
"""Re-check the bowl-picks pack from its own text, without bowls.py: every team's record, points and splits are added up
again from the game lines printed under it, every opponent's record tag is compared with teams.csv, the bowl table is
compared with the 36 section headers and with bowls.json, and the pack is searched for ranking and betting words.

Usage: python3 experiments/cfp/check_pack_bowls.py experiments/cfp/bowls-2026
"""
import csv, json, os, re, sys

folder = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(folder, "bowls.json"), encoding="utf-8"))
teams = {t["team"]: t for t in csv.DictReader(open(os.path.join(here, cfg["games_from"], "teams.csv"), encoding="utf-8"))}
text = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
bad, n = [], 0

def ok(cond, msg):
    global n
    n += 1
    if not cond:
        bad.append(msg)

for w in ("committee", "No. ", "AP ", "poll", "rank", "seed", "odds", "favor", "underdog", "spread", "playoff", "Playoff", "top 25", "Top 25"):
    ok(w not in text, f"the pack holds the word {w!r}")

table = re.findall(r"^(B\d\d) \| (.+?) \| (\w{3} \w{3} \d+) \| (.+?) \| (.+?) \(([^()]+), (\d+-\d+)\) v (.+?) \(([^()]+), (\d+-\d+)\)$", text, re.M)
ok(len(table) == 36, f"the bowl table has {len(table)} rows")
heads = re.findall(r"^### (B\d\d) (.+?): (.+?) v (.+)$", text, re.M)
ok(len(heads) == 36, f"{len(heads)} bowl sections")
for row, h, b in zip(table, heads, cfg["bowls"]):
    two = [t["team"] for t in b["teams"]]
    ok((row[0], row[1], row[4], row[7]) == (h[0], h[1], h[2], h[3]) == (b["id"], b["name"], two[0], two[1]), f"{row[0]}: table, section and bowls.json differ")
    ok(two == sorted(two, key=str.lower), f"{row[0]}: teams not in alphabetical order")
    for name, conf, rec in ((row[4], row[5], row[6]), (row[7], row[8], row[9])):
        ok(name in teams and rec == f"{teams[name]['wins']}-{teams[name]['losses']}", f"{row[0]}: {name} {rec} is not teams.csv's record")

blocks = re.split(r"\n(?=### B\d\d )", text.split("## 2. Each bowl")[1])[1:]
seen = set()
for blk in blocks:
    for part in re.split(r"\n\n", blk)[1:]:
        lines = part.strip("\n").split("\n")
        m = re.match(r"(.+) \(([^()]+)\): (\d+)-(\d+)(?:, conference (\d+)-(\d+))?, points (\d+)-(\d+)$", lines[0])
        if not m:
            bad.append(f"cannot read the team line: {lines[0][:60]}"); continue
        name = m.group(1); seen.add(name); t = teams[name]
        s = re.match(r"  home (\d+)-(\d+), away (\d+)-(\d+), neutral (\d+)-(\d+); against winning FBS teams (\d+)-(\d+), other FBS teams (\d+)-(\d+), "
                     r"FCS teams (\d+)-(\d+); opponents' combined record (\d+)-(\d+); last five: ([WL ]+)$", lines[1])
        if not s:
            bad.append(f"{name}: cannot read the summary line"); continue
        S = list(map(int, s.groups()[:14]))
        w = l = pf = pa = 0; where = {"home": [0, 0], "away": [0, 0], "neutral": [0, 0]}; kind = {"win": [0, 0], "rest": [0, 0], "fcs": [0, 0]}; res = []; confw = confl = 0
        for g in lines[2:]:
            x = re.match(r"\w{3} \d+\s+([WL]) (\d+)-(\d+)(?: \(\d?OT\))?\s+(home|away|neutral)\s+(.+) \((?:(FCS)|([^()]+), (\d+)-(\d+))\)( \[.+\])?$", g)
            if not x:
                bad.append(f"{name}: cannot read the game line: {g}"); continue
            won = x.group(1) == "W"; a, b = int(x.group(2)), int(x.group(3))
            ok(won == (a > b), f"{name}: W/L does not fit the score: {g}")
            w += won; l += not won; pf += a; pa += b; where[x.group(4)][not won] += 1; res.append(x.group(1))
            if x.group(6):
                kind["fcs"][not won] += 1
                ok(x.group(5) not in teams, f"{name}: {x.group(5)} is tagged FCS but is in teams.csv")
            else:
                o = teams.get(x.group(5))
                ok(o is not None and (int(o["wins"]), int(o["losses"])) == (int(x.group(8)), int(x.group(9))), f"{name}: opponent tag wrong: {g}")
                kind["win" if int(x.group(8)) > int(x.group(9)) else "rest"][not won] += 1
                if o is not None and o["conference"] == t["conference"] and not x.group(10) and t["conference"] != "FBS Independents":
                    confw += won; confl += not won
        ok((w, l) == (int(m.group(3)), int(m.group(4))) == (int(t["wins"]), int(t["losses"])), f"{name}: games do not add up to its record")
        ok((pf, pa) == (int(m.group(7)), int(m.group(8))), f"{name}: points do not add up")
        ok(S[:12] == where["home"] + where["away"] + where["neutral"] + kind["win"] + kind["rest"] + kind["fcs"], f"{name}: the summary line's splits do not add up")
        ok(s.group(15).split() == res[-5:], f"{name}: last five is wrong")
        if m.group(5):
            ok((int(m.group(5)), int(m.group(6))) == (int(t["conf_wins"]), int(t["conf_losses"])), f"{name}: conference record is not teams.csv's")
ok(len(seen) == 72, f"{len(seen)} team blocks")
print(f"{n} checks, {len(bad)} failed")
for b in bad[:40]:
    print(" -", b)
sys.exit(1 if bad else 0)
