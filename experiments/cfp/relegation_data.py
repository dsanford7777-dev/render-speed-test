#!/usr/bin/env python3
"""Writes relegation-2026/relegation.json (standings after Week 15, 2026, and the games left) from nflverse's games.csv.
  python3 experiments/cfp/relegation_data.py /path/to/games.csv
Source: https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv"""
import collections, csv, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = dict(ARI="Cardinals", ATL="Falcons", BAL="Ravens", BUF="Bills", CAR="Panthers", CHI="Bears", CIN="Bengals", CLE="Browns", DAL="Cowboys",
             DEN="Broncos", DET="Lions", GB="Packers", HOU="Texans", IND="Colts", JAX="Jaguars", KC="Chiefs", LA="Rams", LAC="Chargers", LV="Raiders",
             MIA="Dolphins", MIN="Vikings", NE="Patriots", NO="Saints", NYG="Giants", NYJ="Jets", PHI="Eagles", PIT="Steelers", SEA="Seahawks",
             SF="49ers", TB="Buccaneers", TEN="Titans", WAS="Commanders")

raw = open(sys.argv[1], "rb").read()
G = [r for r in csv.DictReader(raw.decode().splitlines()) if r["season"] == "2026" and r["game_type"] == "REG"]
assert len(G) == 272
rec, margin, opp = {t: [0, 0, 0] for t in NAMES}, collections.Counter(), {t: [] for t in NAMES}
left = []
for g in G:
    h, a, wk = g["home_team"], g["away_team"], int(g["week"])
    opp[h].append(a); opp[a].append(h)
    if wk <= 15:      # frozen here even if later games have been played since
        d = int(g["home_score"]) - int(g["away_score"])
        margin[h] += d; margin[a] -= d
        rec[h][0 if d > 0 else 1 if d < 0 else 2] += 1; rec[a][0 if d < 0 else 1 if d > 0 else 2] += 1
per = lambda t: margin[t] / sum(rec[t])
for g in G:
    if int(g["week"]) > 15:
        h, a = g["home_team"], g["away_team"]
        line = g["spread_line"] not in ("", "NA")
        left.append({"week": int(g["week"]), "home": h, "away": a, "source": "betting line" if line else "season margins",
                     "home_by": float(g["spread_line"]) if line else round(.7 * (per(h) - per(a)) + 1.5, 1)})
assert all(sum(r) == 14 for r in rec.values()) and len(left) == 48
json.dump({"source": "nflverse games.csv", "source_sha256": hashlib.sha256(raw).hexdigest(), "frozen": "after Week 15 (Dec 21 2026)",
           "names": NAMES, "records": rec, "opponents": opp, "left": left},
          open(os.path.join(HERE, "relegation-2026", "relegation.json"), "w"), indent=1)
