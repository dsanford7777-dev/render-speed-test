#!/usr/bin/env python3
"""Second look at the full-data pack, reading only the pack's own text (not the code that wrote it):
- every team's record, points, schedule line, margins line and by-quarter line are added up again from its printed
  game lines, and every quarter line must add up to its score;
- every game between two FBS teams must be printed the same way under both teams (score, quarters, place);
- the conference table, the title games and the head-to-head list are rebuilt from the game lines;
- each "per game" line must add up (rushing + passing = total yards) and each "last ten seasons" total must be the
  sum of its seasons; the title-game and playoff notes on those lines must match the season summaries in section 7;
- the text is searched for anything that would give a ranking away.

Usage: python3 experiments/cfp/check_pack_full.py experiments/cfp/season-2026-full
"""
import csv, json, os, re, sys
from collections import defaultdict

folder = sys.argv[1]
text = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
cfg = json.load(open(os.path.join(folder, "full.json"), encoding="utf-8"))
src = os.path.join(os.path.dirname(os.path.abspath(folder)), cfg["source"])
teams = {t["team"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
bad = []
sec = lambda a, b: text.split(a)[1].split(b)[0]

# 1. section 6: the team blocks
blocks, cur = {}, None
KEYS = ("schedule", "margins", "by quarter", "per game", "totals", "last ten seasons")
for line in sec("\n## 6. Every FBS team", "\n## 7. ").splitlines()[1:]:
    m = re.match(r"^(.+?): (\d+)-(\d+)(?:, conference \d+-\d+)?, points (\d+)-(\d+)$", line)
    k = re.match(r"^  (%s): (.+)$" % "|".join(KEYS), line)
    if m and m.group(1) in teams:
        cur = {"rec": (int(m.group(2)), int(m.group(3))), "pts": (int(m.group(4)), int(m.group(5))), "games": []}
        blocks[m.group(1)] = cur
    elif k:
        cur[k.group(1)] = k.group(2)
    else:
        g = re.match(r"^([A-Z][a-z]{2} \d+)\s+([WL]) (\d+)-(\d+)(?: \((\d*OT)\))?\s+(home|away|neutral)\s+(.+?) \((FCS|\d+-\d+)\)(?: \[(.+)\])?  q ([\d-]+) / ([\d-]+)$", line)
        if g:
            mine, theirs = [int(x) for x in g.group(10).split("-")], [int(x) for x in g.group(11).split("-")]
            cur["games"].append({"day": g.group(1), "r": g.group(2), "pf": int(g.group(3)), "pa": int(g.group(4)), "ot": g.group(5), "where": g.group(6),
                                 "opp": g.group(7), "orec": g.group(8), "title": g.group(9), "q": mine, "oq": theirs})
            if sum(mine) != int(g.group(3)) or sum(theirs) != int(g.group(4)) or len(mine) != len(theirs) or len(mine) < 4:
                bad.append(f"quarters do not add up: {line}")
            if (len(mine) > 4) != bool(g.group(5)) or (g.group(5) and int(g.group(5)[:-2] or 1) != len(mine) - 4):
                bad.append(f"overtime mark and quarters disagree: {line}")
        elif line.strip() and not line.startswith(("###", "Conferences are", "- ", "Each game line")):
            bad.append(f"line not understood: {line!r}")
if set(blocks) != set(teams):
    bad.append(f"teams in the pack differ from teams.csv: {sorted(set(blocks) ^ set(teams))[:5]}")
wl = lambda w, l: f"{w}-{l}"
h2h = defaultdict(lambda: [0, 0])
for name, b in blocks.items():
    G = b["games"]
    if (sum(g["r"] == "W" for g in G), sum(g["r"] == "L" for g in G)) != b["rec"] or any((g["pf"] > g["pa"]) != (g["r"] == "W") for g in G):
        bad.append(f"{name}: game lines do not give its record")
    if (sum(g["pf"] for g in G), sum(g["pa"] for g in G)) != b["pts"]:
        bad.append(f"{name}: game lines do not give its points")
    if any(k not in b for k in KEYS):
        bad.append(f"{name}: a line is missing"); continue
    for g in G:
        h2h[(name, g["opp"])][0 if g["r"] == "W" else 1] += 1
        if g["orec"] != "FCS":
            if g["opp"] not in blocks or wl(*blocks[g["opp"]]["rec"]) != g["orec"]:
                bad.append(f"{name}: opponent {g['opp']} printed as {g['orec']}"); continue
            flip = {"home": "away", "away": "home", "neutral": "neutral"}[g["where"]]
            twin = [x for x in blocks[g["opp"]]["games"] if x["opp"] == name and x["day"] == g["day"]]
            if len(twin) != 1 or (twin[0]["pf"], twin[0]["pa"], twin[0]["q"], twin[0]["oq"], twin[0]["where"], twin[0]["title"], twin[0]["ot"]) != (g["pa"], g["pf"], g["oq"], g["q"], flip, g["title"], g["ot"]):
                bad.append(f"{name} v {g['opp']} on {g['day']}: not the same under both teams")
        elif g["opp"] in blocks:
            bad.append(f"{name}: {g['opp']} is marked FCS")

def opp(name):
    w = l = 0
    for g in blocks[name]["games"]:
        if g["orec"] != "FCS":
            o = g["opp"]; w += blocks[o]["rec"][0] - h2h[(o, name)][0]; l += blocks[o]["rec"][1] - h2h[(o, name)][1]
    return w, l

pct = lambda w, l: ("%.3f" % (w / (w + l))).lstrip("0")
for name, b in blocks.items():
    if any(k not in b for k in KEYS):
        continue
    G = b["games"]
    fbs = lambda g: g["orec"] != "FCS"
    winning = lambda g: fbs(g) and blocks[g["opp"]]["rec"][0] > blocks[g["opp"]]["rec"][1]
    rest = lambda g: fbs(g) and not winning(g)
    cnt = lambda test: wl(sum(1 for g in G if test(g) and g["r"] == "W"), sum(1 for g in G if test(g) and g["r"] == "L"))
    o = opp(name)
    oo = [sum(x) for x in zip(*[opp(g["opp"]) for g in G if fbs(g)])]
    want = (f"opponents {wl(*o)} ({pct(*o)}); opponents' opponents {wl(*oo)} ({pct(*oo)}); against winning FBS teams {cnt(winning)}, "
            f"other FBS teams {cnt(rest)}, FCS {cnt(lambda g: not fbs(g))}; home {cnt(lambda g: g['where'] == 'home')}, "
            f"away {cnt(lambda g: g['where'] == 'away')}, neutral {cnt(lambda g: g['where'] == 'neutral')}")
    if b["schedule"] != want:
        bad.append(f"{name}: schedule line\n   pack: {b['schedule']}\n  check: {want}")
    def mar(test):
        ms = [g["pf"] - g["pa"] for g in G if test(g)]
        return f"{sum(ms) / len(ms):+.1f}" if ms else "n/a"
    want = (f"all games {mar(lambda g: True)}; against winning FBS teams {mar(winning)}, other FBS teams {mar(rest)}; "
            f"decided by 8 or fewer {cnt(lambda g: abs(g['pf'] - g['pa']) <= 8)}")
    if b["margins"] != want:
        bad.append(f"{name}: margins line\n   pack: {b['margins']}\n  check: {want}")
    mq, tq = [sum(g["q"][i] for g in G) for i in range(4)], [sum(g["oq"][i] for g in G) for i in range(4)]
    mo, to = sum(sum(g["q"][4:]) for g in G), sum(sum(g["oq"][4:]) for g in G)
    want = (f"scored {'-'.join(map(str, mq))}" + (f" (OT {mo})" if mo or to else "") + f", allowed {'-'.join(map(str, tq))}" + (f" (OT {to})" if mo or to else ""))
    if b["by quarter"] != want:
        bad.append(f"{name}: by-quarter line\n   pack: {b['by quarter']}\n  check: {want}")
    m = re.match(r"scored ([\d.]+) points, gained ([\d.]+) yards \(([\d.]+) rushing, ([\d.]+) passing; [\d.]+ a play\); allowed ([\d.]+) points, ([\d.]+) yards \(([\d.]+) rushing, ([\d.]+) passing; [\d.]+ a play\)$", b["per game"])
    if not m:
        bad.append(f"{name}: per-game line not understood"); continue
    v = [float(x) for x in m.groups()]
    n = len(G)
    if f"{b['pts'][0] / n:.1f}" != m.group(1) or f"{b['pts'][1] / n:.1f}" != m.group(5):
        bad.append(f"{name}: points per game")
    if abs(v[2] + v[3] - v[1]) > 0.11 or abs(v[6] + v[7] - v[5]) > 0.11:
        bad.append(f"{name}: rushing + passing yards do not give total yards")
    m = re.match(r"turnovers taken (\d+), lost (\d+); sacks made [\d.]+, allowed [\d.]+; penalties \d+ for \d+ yards; passing (\d+) of (\d+), \d+ touchdowns, (\d+) intercepted; opponents' passing (\d+) of (\d+), \d+ touchdowns, (\d+) intercepted$", b["totals"])
    if not m:
        bad.append(f"{name}: totals line not understood"); continue
    t = [int(x) for x in m.groups()]
    if t[2] > t[3] or t[5] > t[6] or t[4] > t[1] or t[7] > t[0]:
        bad.append(f"{name}: totals line does not hold together (completions, interceptions, turnovers)")

# 2. sections 2, 3, 4 rebuilt from the game lines
short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
lab = lambda team: "independents" if teams[team]["conference"] == "FBS Independents" else short[teams[team]["conference"]]
grid = defaultdict(lambda: [0, 0])
for name, b in blocks.items():
    for g in b["games"]:
        other = "FCS" if g["orec"] == "FCS" else lab(g["opp"])
        if other != lab(name):
            grid[(lab(name), other)][0 if g["r"] == "W" else 1] += 1
head = None
for line in sec("\n## 3. How the conferences did against each other", "\n## 4. ").splitlines():
    m = re.match(r"^- (.+?) \((?:Notre Dame, UConn\) \()?\d+ teams\): .*against FCS teams (\d+-\d+)$", line)
    if m:
        head = "independents" if m.group(1).startswith("Independents") else m.group(1)
        if wl(*grid[(head, "FCS")]) != m.group(2):
            bad.append(f"{head}: FCS record")
        allfbs = [sum(v[i] for (a, o), v in grid.items() if a == head and o != "FCS") for i in (0, 1)]
        if f"against all FBS teams outside it {allfbs[0]}-{allfbs[1]};" not in line:
            bad.append(f"{head}: total against FBS teams should be {allfbs}")
    elif line.startswith("  By opponent's conference: "):
        got = dict(re.match(r"(.+) (\d+-\d+)$", p).groups() for p in line.split(": ", 1)[1].split(", "))
        want = {o: wl(*v) for (a, o), v in grid.items() if a == head and o != "FCS" and sum(v)}
        if got != want:
            bad.append(f"{head}: by-conference records differ: {got} v {want}")
ot = lambda g: f" ({g['ot']})" if g["ot"] else ""
want = sorted(f"- {g['title']}: {name} {g['pf']}, {g['opp']} {g['pa']}{ot(g)}" for name, b in blocks.items() for g in b["games"] if g["title"] and g["r"] == "W")
got = sorted(l for l in sec("\n## 2. Conference championship games", "\n## 3. ").splitlines() if l.startswith("- ") and "independents" not in l)
if got != want:
    bad.append(f"section 2 title games differ from the game lines: {sorted(set(got) ^ set(want))[:4]}")
n = int(cfg["head_to_head_wins"])
big = {name for name, b in blocks.items() if b["rec"][0] >= n}
want = set()
for name in big:
    for g in blocks[name]["games"]:
        if g["opp"] in big and g["r"] == "W":
            where = "neutral site" if g["where"] == "neutral" else f"at {name if g['where'] == 'home' else g['opp']}"
            want.add(f"- {g['day']}: {name} {g['pf']}, {g['opp']} {g['pa']}{ot(g)}, {where}" + (f" [{g['title']}]" if g["title"] else ""))
s4 = sec("\n## 4. Head-to-head", "\n## 5. ").splitlines()
if {l for l in s4 if l.startswith("- ")} != want:
    bad.append(f"section 4 head-to-head list differs from the game lines: {sorted({l for l in s4 if l.startswith('- ')} ^ want)[:4]}")
if not s4[1].startswith(f"{len(big)} teams won {n} or more games."):
    bad.append("section 4: the count of teams is wrong")

# 3. the ten earlier seasons: totals, and the notes against section 7
notes = defaultdict(set)        # (season, note) -> teams
for name, b in blocks.items():
    if "last ten seasons" not in b:
        continue
    parts = b["last ten seasons"].split("; ")
    tw = tl = 0
    for p in parts[:-1]:
        m = re.match(r"^(\d{4}) (?:not in FBS|(\d+)-(\d+)(?: \((?:[A-Za-z0-9 -]+ )?(?:\d+-\d+|independent)\))?(?: (.+))?)$", p)
        if not m:
            bad.append(f"{name}: season entry not understood: {p!r}"); continue
        if m.group(2):
            tw += int(m.group(2)); tl += int(m.group(3))
        for note in (m.group(4) or "").split(", "):
            if note:
                notes[(m.group(1), note)].add(name)
    if len(parts) != 11 or parts[-1] != f"total {tw}-{tl}":
        bad.append(f"{name}: ten-season total should be {tw}-{tl}: {parts[-1]}")
seasons = re.split(r"\n### (\d{4}) season \(\d+ FBS teams\)\n", text.split("\n## 7. ")[1])
if seasons[1::2] != [str(y) for y in range(2016, 2026)]:
    bad.append(f"section 7 seasons: {seasons[1::2]}")
pair = lambda s: re.match(r"^(.+) (\d+), (.+) (\d+)$", s).groups()
for y, body in zip(seasons[1::2], seasons[2::2]):
    want = defaultdict(set)
    for line in body.splitlines():
        m = re.match(r"^- (Conference title games|Playoff first round|Playoff quarterfinals|Playoff semifinals|Playoff final): (.+)$", line)
        if not m:
            continue
        for item in m.group(2).split("; "):
            w, ws, l, ls = pair(item.split(": ", 1)[1] if m.group(1) == "Conference title games" else item)
            if int(ws) <= int(ls):
                bad.append(f"{y}: winner is not first: {item}")
            if m.group(1) == "Conference title games":
                want["won conference title game"].add(w); want["lost conference title game"].add(l)
            elif m.group(1) == "Playoff final":
                want["national champion"].add(w); want["lost playoff final"].add(l)
            else:
                want["lost in playoff " + m.group(1)[8:].rstrip("s")].add(l)
    for note in set(want) | {k[1] for k in notes if k[0] == y}:
        a, b_ = {t for t in want[note] if t in blocks}, notes.get((y, note), set())
        if a != b_:
            bad.append(f"{y}: '{note}' in section 7 {sorted(a)} v on the team lines {sorted(b_)}")

# 3b. section 5: the by-team counts are recounted from the award and All-America lines, and every school is an FBS team
s5 = sec("\n## 5. Awards and All-America teams", "\n## 6. ")
if "(to be added when they are announced)" not in s5:
    from collections import Counter
    aw, first, second, part = defaultdict(set), Counter(), Counter(), None
    for line in s5.splitlines():
        if line.startswith("### "):
            part = line[4:]
        elif line.startswith("Counted by team"):
            part = None
        elif line.startswith("- ") and part == "National player awards" and not line.startswith("- Heisman voting"):
            a, rest = line[2:].split(" (", 1)
            aw[rest.rsplit(", ", 1)[1]].add(a)
        elif line.startswith("- ") and part and "first team" in part:
            first[line.rsplit(", ", 1)[1]] += 1
        elif line.startswith("- ") and part and "second team" in part:
            second[line.rsplit(", ", 1)[1]] += 1
    for t in set(aw) | set(first) | set(second):
        if t not in teams:
            bad.append(f"section 5: {t} is not an FBS team name of the pack")
        bits = ([f"{len(aw[t])} national award{'s' if len(aw[t]) > 1 else ''}"] if aw[t] else []) + \
               ([f"{first[t]} on the Walter Camp first team"] if first[t] else []) + ([f"{second[t]} on the Walter Camp second team"] if second[t] else [])
        if f"- {t}: " + ", ".join(bits) not in s5.splitlines():
            bad.append(f"section 5: by-team line for {t} should read {', '.join(bits)}")
    if sum(first.values()) != 25 or sum(second.values()) != 27:
        bad.append(f"section 5: {sum(first.values())} first-team and {sum(second.values())} second-team lines (Walter Camp lists 25 and 27)")

# 4. nothing that gives a ranking away
rank = json.load(open(os.path.join(src, "rankings.json"), encoding="utf-8"))
for pat in (r"No\. ?\d", r"#\d", r"\bAP\b(?! All-America)", r"Associated Press(?! All-America)", r"top 25", r"\bunranked\b", r"\bseed(ed)? \d", r"(?<!title games )left out", r"December 6", r"first-round bye$", r"Coaches Poll", r"\brated\b"):
    for m in re.finditer(pat, text, re.M):
        bad.append(f"ranking word in the pack: {text[max(0, m.start() - 40):m.end() + 20]!r}")
for t in rank["cfp_top25"]["teams"] + rank["cfp_seeds"]["teams"]:
    if re.search(rf"^{t['rank']}\. {re.escape(t['team'])}\b", text, re.M):
        bad.append(f"a numbered ranking line for {t['team']}")
print(f"{len(blocks)} teams, {sum(len(b['games']) for b in blocks.values())} game lines read from the pack")
if bad:
    print("\n".join(bad[:40])); print(f"{len(bad)} problems"); sys.exit(1)
print("full-data pack: records, points, schedule, margins and quarters add up from the pack's own game lines; every game reads the same "
      "under both teams; the conference table, title games, head-to-head list and ten-season notes agree; no ranking found")
