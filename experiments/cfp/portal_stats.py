#!/usr/bin/env python3
"""Fill the 2026 regular-season numbers in portal-2027/board.csv from ESPN's player statistics (the API behind its stats pages).

  python3 experiments/cfp/portal_stats.py experiments/cfp/portal-2027/board.csv

Free. FBS only: FCS players (Montana, the Dakotas) are filled by hand. Prints every cell it changes. Run it again after the board is locked.
"""
import csv, json, sys, urllib.parse, urllib.request

API = "https://site.web.api.espn.com/apis/common/v3/sports/football/college-football/statistics/byathlete?"

GAMELOG = "https://site.web.api.espn.com/apis/common/v3/sports/football/college-football/athletes/{}/gamelog?season=2026"


def players(category, sort):
    page, pages = 1, 1
    while page <= pages:
        q = {"season": 2026, "seasontype": 2, "limit": 200, "page": page, "isqualified": "false", "category": f"offense:{category}", "sort": f"{sort}:desc"}
        d = json.load(urllib.request.urlopen(API + urllib.parse.urlencode(q), timeout=90))
        pages, names = d["pagination"]["pages"], {c["name"]: c["names"] for c in d["categories"]}
        for a in d["athletes"]:
            stats = {c["name"]: dict(zip(names[c["name"]], c["totals"])) for c in a["categories"]}
            yield a["athlete"], stats
        page += 1


def games(pid):
    """Games in which he threw or ran, from his game log. ESPN's own gamesPlayed also counts games he dressed for (Atkinson: 10, he played 9)."""
    d = json.load(urllib.request.urlopen(GAMELOG.format(pid), timeout=90))
    att, run = d["names"].index("passingAttempts"), d["names"].index("rushingAttempts")
    seen = {e["eventId"] for s in d["seasonTypes"] if "Regular" in s["displayName"] for c in s["categories"] for e in c.get("events", [])
            if e["stats"][att] not in ("0", "-") or e["stats"][run] not in ("0", "-")}
    return str(len(seen))


num = lambda x: str(int(float(x.replace(",", ""))))
path = sys.argv[1]
rows = list(csv.DictReader(open(path, encoding="utf-8")))
want = {r["name"]: r for r in rows}
found = {}
for category, sort, cols in (("passing", "passing.passingYards", {"comp": "completions", "att": "passingAttempts", "yards": "passingYards", "td": "passingTouchdowns", "int": "interceptions"}),
                             ("rushing", "rushing.rushingYards", {"rush_yards": "rushingYards", "rush_td": "rushingTouchdowns"})):
    for who, stats in players(category, sort):
        name = who["displayName"]
        if name not in want or (who.get("position") or {}).get("abbreviation") != "QB":
            continue
        r = want[name]
        if found.setdefault(name, who["id"]) != who["id"]:
            sys.exit(f"two quarterbacks are called {name}: {found[name]} and {who['id']}")
        new = {k: num(stats[category][v]) for k, v in cols.items()}
        new["games"] = games(who["id"])
        for k, v in new.items():
            if r[k] != v:
                print(f"{name} ({who.get('teamShortName')}, ESPN {who['id']}) {k}: {r[k] or 'empty'} -> {v}")
                r[k] = v
for n in want:
    if n not in found:
        print("NOT in ESPN's FBS list, fill by hand:", n)
with open(path, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, rows[0].keys(), lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
