#!/usr/bin/env python3
"""Second-source check: every scored game listed on Wikipedia's "2026 NCAA Division I FBS football season" page
(kickoff games, top-10 matchups, upsets, title games) against the ESPN results in games.csv.

Usage: python3 experiments/cfp/check_wikipedia.py experiments/cfp/season-2026
The page's wikitext, as downloaded on Dec 7 2026, is sources/wiki-season.txt. Exits 1 if any score differs.
"""
import csv, os, re, sys
from datetime import date

folder = sys.argv[1]
games = list(csv.DictReader(open(os.path.join(folder, "games.csv"), encoding="utf-8")))
text = open(os.path.join(folder, "sources", "wiki-season.txt"), encoding="utf-8").read()
alias = {"Miami (FL)": "Miami", "Hawaii": "Hawai'i", "San Jose State": "San José State", "Louisiana–Monroe": "UL Monroe",
         "UMass": "Massachusetts", "Pitt": "Pittsburgh", "Appalachian State": "App State"}

def team(s):
    m = re.search(r"\[\[[^|\]]*\|([^\]]+)\]\]", s) or re.search(r"\[\[([^\]]+)\]\]", s)
    name = m.group(1).strip() if m else s.strip(" '")
    return alias.get(name, name)

def day(iso):
    d = date.fromisoformat(iso)
    return f"{d.strftime('%B')} {d.day}"

same = different = unmatched = 0
seen = set()
for block in re.findall(r"\{\{CFB Conference Schedule Entry(.*?)\n\}\}", text, re.S):
    f = dict(re.findall(r"\|\s*(\w+)\s*=\s*(.*)", block))
    m = re.match(r"\s*(\d+)\s*–\s*(\d+)", f.get("score", ""))
    if not m:
        continue
    away, home, when = team(f.get("visiting_team", "")), team(f.get("home_team", "")), f.get("date", "").strip()
    if (when, away, home) in seen:
        continue
    seen.add((when, away, home))
    hit = [g for g in games if {g["home"], g["away"]} == {away, home} and day(g["date"]) == when]
    if not hit:
        unmatched += 1; print(f"not matched (name not parsed, usually an FCS team): {when}: {away or '?'} at {home} {f['score'].strip()}"); continue
    score = {hit[0]["home"]: int(hit[0]["home_score"]), hit[0]["away"]: int(hit[0]["away_score"])}
    if (score[away], score[home]) == (int(m.group(1)), int(m.group(2))):
        same += 1
    else:
        different += 1; print(f"DIFFERENT: {when}: Wikipedia {away} {m.group(1)}, {home} {m.group(2)}; ESPN {score}")
print(f"{same} games agree, {different} differ, {unmatched} could not be matched by name")
sys.exit(1 if different else 0)
