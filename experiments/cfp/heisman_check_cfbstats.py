#!/usr/bin/env python3
"""Second source for the Heisman player pool: cfbstats.com's 2026 national player leader tables (top 100 a table,
downloaded with the ESPN files on Dec 8 2026). Every pool player who is in one of these tables must have the same
numbers there as in players.csv (which comes from ESPN). Tackles for loss are not compared and not used: the two
sources count them differently.

Usage: python3 -I experiments/cfp/heisman_check_cfbstats.py RAW_FOLDER experiments/cfp/heisman-2026/players.csv
"""
import csv, html, os, re, sys

raw, players = sys.argv[1], sys.argv[2]
# cfbstats table -> {its column: our column}
TABLES = {
    "01": {"G": "games", "Att": "rush_att", "Yards": "rush_yds", "TD": "rush_td"},
    "02": {"G": "games", "Att": "pass_att", "Comp": "pass_cmp", "Yards": "pass_yds", "TD": "pass_td", "Int": "pass_int"},
    "03": {"G": "games", "Rec.": "rec", "Yards": "rec_yds", "TD": "rec_td"},
    "04": {"Ret.": "punt_ret", "Yards": "punt_ret_yds", "TD": "punt_ret_td"},
    "05": {"Ret.": "kick_ret", "Yards": "kick_ret_yds", "TD": "kick_ret_td"},
    "09": {"TD": "total_td"},
    "20": {"Sacks": "sacks"},
    "22": {"Fumbles Forced": "forced_fumbles"},
}


def norm(name):
    return re.sub(r"[^a-z]", "", name.lower())


pool = {}
for r in csv.DictReader(open(players, encoding="utf-8")):
    pool.setdefault(norm(r["player"]), []).append(r)
same = diff = players_seen = 0
seen = set()
for cat, cols in TABLES.items():
    t = open(os.path.join(raw, f"cfbstats-cat{cat}.html"), encoding="utf-8", errors="replace").read()
    if "2026 National Player Leaders" not in t:
        sys.exit(f"cfbstats-cat{cat}.html is not a 2026 leader table")
    rows = [[html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
            for r in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S)]
    head = rows[0]
    for row in rows[1:]:
        rec = dict(zip(head, row))
        mine = pool.get(norm(rec.get("Name", "")), [])
        if len(mine) != 1:
            continue
        seen.add(mine[0]["espn_id"])
        for theirs, ours in cols.items():
            if mine[0][ours] == "":
                continue    # ESPN's list did not reach this player in this category
            if float(mine[0][ours]) == float(rec[theirs]):
                same += 1
            else:
                diff += 1
                print(f"DIFFERENT: {mine[0]['player']} ({mine[0]['team']}) {ours}: ESPN {mine[0][ours]}, cfbstats {rec[theirs]}")
print(f"{len(seen)} of {sum(len(v) for v in pool.values())} pool players are in a cfbstats table; {same} numbers the same, {diff} different")
sys.exit(1 if diff else 0)
