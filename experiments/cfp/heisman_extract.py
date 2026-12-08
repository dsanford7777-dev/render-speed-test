#!/usr/bin/env python3
"""Turn the raw ESPN player-statistics downloads into the small files the Heisman experiment uses.

Usage: python3 -I experiments/cfp/heisman_extract.py RAW_FOLDER experiments/cfp/season-2026 OUT_FOLDER

RAW_FOLDER holds what .github/workflows/fetch-files.yml downloaded on Dec 8 2026 (07:36 to 07:42 UTC, the morning after the
finalists were named) from the API behind ESPN's college football "Player Stats" pages
(site.web.api.espn.com/apis/common/v3/sports/football/college-football/statistics/byathlete, season 2026, regular
season = everything through the conference title games, 200 players a page):
  espn-passing-p1, espn-passtd-p1          passers by yards / by touchdowns
  espn-rushing-p1 to -p9, espn-rushtd-p1   every player with a rushing attempt, by yards / top 200 by touchdowns
  espn-receiving-p1, -p2, espn-rectd-p1    receivers by yards (top 400) / by touchdowns
  espn-tackles-p1, espn-sacks-p1, espn-tfl-p1, espn-int-p1, espn-pd-p1   defenders by each of those
  espn-scoretd-p1                          total touchdowns scored
  espn-kickret-p1, espn-puntret-p1         returners by yards
The raw files are about 60 MB, so they are not kept in the tree; they are in git history (see README-heisman.md).

  probe-gamelog-<name>.json                ESPN's game log of each of the four finalists (athletes/<id>/gamelog)
Writes OUT_FOLDER/players.csv: the pool of players the models are shown, one row each, and stops if ESPN's own
files disagree with each other about a player. Writes OUT_FOLDER/pool.json (where each ESPN list stopped, so a
blank can be explained) and OUT_FOLDER/gamelogs.csv (every game of the four finalists named in
OUT_FOLDER/finalists.json; stops unless each finalist's games add up to his season line in players.csv).

THE POOL (decided before any model was asked): a player is in if he is in ESPN's top 40 in passing yards, rushing
yards or receiving yards, or its top 20 in passing touchdowns, rushing touchdowns, receiving touchdowns, total
touchdowns scored, tackles, sacks, interceptions or passes defended, or its top 10 in kick-return
or punt-return yards. Everyone level with the last man in is in too. No poll, ranking, award list or betting
line is used to choose the pool.

Tackles for loss are left out, both as a column and as a way into the pool: ESPN and the second source
(cfbstats.com) count them differently (all 33 players compared had different totals), while every other number
compared was the same (heisman_check_cfbstats.py).
"""
import csv, glob, json, os, sys
from collections import defaultdict

raw, season, out = sys.argv[1], sys.argv[2], sys.argv[3]

# stat columns kept: (ESPN category, ESPN stat name, our column)
KEEP = [
    ("general", "gamesPlayed", "games"),
    ("passing", "completions", "pass_cmp"), ("passing", "passingAttempts", "pass_att"), ("passing", "completionPct", "pass_pct"),
    ("passing", "passingYards", "pass_yds"), ("passing", "yardsPerPassAttempt", "pass_ypa"), ("passing", "passingTouchdowns", "pass_td"),
    ("passing", "interceptions", "pass_int"), ("passing", "sacks", "times_sacked"), ("passing", "QBRating", "passer_rating"),
    ("rushing", "rushingAttempts", "rush_att"), ("rushing", "rushingYards", "rush_yds"), ("rushing", "yardsPerRushAttempt", "rush_avg"),
    ("rushing", "rushingTouchdowns", "rush_td"), ("rushing", "rushingFumblesLost", "rush_fum_lost"),
    ("receiving", "receptions", "rec"), ("receiving", "receivingYards", "rec_yds"), ("receiving", "yardsPerReception", "rec_avg"),
    ("receiving", "receivingTouchdowns", "rec_td"),
    ("scoring", "totalTouchdowns", "total_td"), ("scoring", "returnTouchdowns", "return_td"),
    ("defensive", "totalTackles", "tackles"), ("defensive", "soloTackles", "solo_tackles"), ("defensive", "sacks", "sacks"),
    ("defensive", "passesDefended", "passes_defended"),
    ("defensiveinterceptions", "interceptions", "def_int"), ("defensiveinterceptions", "interceptionTouchdowns", "def_int_td"),
    ("general", "fumblesForced", "forced_fumbles"),
    ("returning", "kickReturns", "kick_ret"), ("returning", "kickReturnYards", "kick_ret_yds"), ("returning", "kickReturnTouchdowns", "kick_ret_td"),
    ("returning", "puntReturns", "punt_ret"), ("returning", "puntReturnYards", "punt_ret_yds"), ("returning", "puntReturnTouchdowns", "punt_ret_td"),
]
# which file answers which category for a player (general's fumble columns are only real in the defence files)
FILES = {
    "passing": ["passing-p1", "passtd-p1"], "rushing": [f"rushing-p{n}" for n in range(1, 10)] + ["rushtd-p1"],
    "receiving": ["receiving-p1", "receiving-p2", "rectd-p1"], "scoring": ["scoretd-p1"],
    "defensive": ["tackles-p1", "sacks-p1", "tfl-p1", "int-p1", "pd-p1"],
    "defensiveinterceptions": ["tackles-p1", "sacks-p1", "tfl-p1", "int-p1", "pd-p1"],
    "returning": ["kickret-p1", "puntret-p1"],
}
# the pool: (file, category, stat, how many)
POOL = [
    ("passing-p1", "passing", "passingYards", 40), ("passtd-p1", "passing", "passingTouchdowns", 20),
    ("rushing-p1", "rushing", "rushingYards", 40), ("rushtd-p1", "rushing", "rushingTouchdowns", 20),
    ("receiving-p1", "receiving", "receivingYards", 40), ("rectd-p1", "receiving", "receivingTouchdowns", 20),
    ("scoretd-p1", "scoring", "totalTouchdowns", 20),
    ("tackles-p1", "defensive", "totalTackles", 20), ("sacks-p1", "defensive", "sacks", 20),
    ("int-p1", "defensiveinterceptions", "interceptions", 20), ("pd-p1", "defensive", "passesDefended", 20),
    ("kickret-p1", "returning", "kickReturnYards", 10), ("puntret-p1", "returning", "puntReturnYards", 10),
]


def num(s):
    return float(str(s).replace(",", ""))


teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(season, "teams.csv"), encoding="utf-8"))}
data = {}      # file -> (stat names per category, [athlete rows])
for f in sorted(glob.glob(os.path.join(raw, "espn-*.json"))):
    key = os.path.basename(f)[len("espn-"):-len(".json")]
    d = json.load(open(f, encoding="utf-8"))
    if d["requestedSeason"]["year"] != 2026 or d["requestedSeason"]["type"]["type"] != 2:
        sys.exit(f"{f}: not the 2026 regular season")
    data[key] = ({c["name"]: c["names"] for c in d["categories"]}, d["athletes"])

who, stats = {}, {}     # athlete id -> identity ; athlete id -> {(category, stat): text}
for cat, files in FILES.items():
    for key in files:
        names, athletes = data[key]
        for x in athletes:
            a = x["athlete"]
            who.setdefault(a["id"], {"espn_id": a["id"], "player": a["displayName"], "position": a.get("position", {}).get("abbreviation", ""),
                                     "team_id": a.get("teamId", "")})
            for c in x["categories"]:
                if c["name"] not in (cat, "general") or all(t in ("-", "") for t in c["totals"]):
                    continue
                for stat, val in zip(names[c["name"]], c["totals"]):
                    if c["name"] == "general" and stat != "gamesPlayed" and cat not in ("defensive", "defensiveinterceptions"):
                        continue
                    if val in ("-", ""):
                        continue
                    old = stats.setdefault(a["id"], {}).setdefault((c["name"], stat), val)
                    if old != val:
                        sys.exit(f"{a['displayName']}: ESPN gives {c['name']}.{stat} as {old} and as {val}")

pool, why = set(), {}
for key, cat, stat, n in POOL:
    names, athletes = data[key]
    i = names[cat].index(stat)
    vals = []
    for x in athletes:
        tot = next(c["totals"] for c in x["categories"] if c["name"] == cat)
        if tot[i] not in ("-", ""):
            vals.append((num(tot[i]), x["athlete"]["id"]))
    if vals != sorted(vals, key=lambda v: -v[0]):
        sys.exit(f"espn-{key}: not sorted by {stat}")
    fbs = [(v, i_) for v, i_ in vals if who[i_]["team_id"] in teams]
    cut = fbs[n - 1][0]
    for v, i_ in fbs:
        if v >= cut:
            pool.add(i_); why.setdefault(i_, []).append(stat)

cols = [c for _, _, c in KEEP]
rows = []
for i in pool:
    t = teams[who[i]["team_id"]]
    r = {"espn_id": i, "player": who[i]["player"], "position": who[i]["position"], "team": t["team"], "conference": t["conference"],
         "team_wins": t["wins"], "team_losses": t["losses"]}
    for cat, stat, col in KEEP:
        r[col] = stats.get(i, {}).get((cat, stat), "").replace(",", "")
    r["in_pool_for"] = " ".join(why[i])
    rows.append(r)
rows.sort(key=lambda r: (r["team"], r["player"]))
same = {}
for r in rows:
    same.setdefault(r["player"], []).append(r["team"])
dup = {k: v for k, v in same.items() if len(v) > 1}
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, "players.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["espn_id", "player", "position", "team", "conference", "team_wins", "team_losses"] + cols + ["in_pool_for"])
    w.writeheader(); w.writerows(rows)
print(f"{len(rows)} players in the pool from {len({r['team'] for r in rows})} teams; same name twice: {dup or 'none'}")

# where ESPN's lists stopped: a blank in players.csv means "below this"
def last(key, cat, stat):
    names, athletes = data[key]
    tot = next(c["totals"] for c in athletes[-1]["categories"] if c["name"] == cat)
    return num(tot[names[cat].index(stat)])
cut = {"rec_yds_below": last("receiving-p2", "receiving", "receivingYards"),
       "pass_yds_below": last("passing-p1", "passing", "passingYards"), "total_td_below": last("scoretd-p1", "scoring", "totalTouchdowns"),
       "kick_ret_yds_below": last("kickret-p1", "returning", "kickReturnYards"), "punt_ret_yds_below": last("puntret-p1", "returning", "puntReturnYards")}
json.dump({"source": "ESPN college football player statistics (byathlete API), 2026 regular season through the conference title games",
           "downloaded": "2026-12-08, 07:36 to 07:42 UTC", "players": len(rows), "blank_means_below": cut},
          open(os.path.join(out, "pool.json"), "w", encoding="utf-8"), indent=1)

# the four finalists, game by game
games = {g["espn_id"]: g for g in csv.DictReader(open(os.path.join(season, "games.csv"), encoding="utf-8"))}
by_id = {r["espn_id"]: r for r in rows}
LOG = {"completions": "pass_cmp", "passingAttempts": "pass_att", "passingYards": "pass_yds", "passingTouchdowns": "pass_td",
       "interceptions": "pass_int", "sacks": "times_sacked", "rushingAttempts": "rush_att", "rushingYards": "rush_yds",
       "rushingTouchdowns": "rush_td", "receptions": "rec", "receivingYards": "rec_yds", "receivingTouchdowns": "rec_td"}
logcols = ["pass_cmp", "pass_att", "pass_yds", "pass_td", "pass_int", "times_sacked", "rush_att", "rush_yds", "rush_td", "rec", "rec_yds", "rec_td"]
fin = json.load(open(os.path.join(out, "finalists.json"), encoding="utf-8"))["finalists"]
logrows = []
for f in fin:
    me = by_id[f["espn_id"]]
    if (me["player"], me["team"]) != (f["player"], f["team"]):
        sys.exit(f"finalists.json: {f['player']} is {me['player']} of {me['team']} in ESPN's files")
    tid = next(k for k, t in teams.items() if t["team"] == me["team"])
    d = json.load(open(os.path.join(raw, f["gamelog_file"]), encoding="utf-8"))
    names = d["names"]
    reg = [st for st in d["seasonTypes"] if st["displayName"] == "2026 Regular Season"]
    if len(reg) != 1:
        sys.exit(f"{f['player']}: no single 2026 regular season in the game log")
    total = defaultdict(float) if False else {}
    mine = []
    for e in reg[0]["categories"][0]["events"]:
        g = games.get(e["eventId"])
        if not g or tid not in (g["home_id"], g["away_id"]):
            sys.exit(f"{f['player']}: game {e['eventId']} is not one of {me['team']}'s games in games.csv")
        home = g["home_id"] == tid
        opp_id = g["away_id"] if home else g["home_id"]
        us, them = (int(g["home_score"]), int(g["away_score"])) if home else (int(g["away_score"]), int(g["home_score"]))
        opp = teams.get(opp_id)
        row = {"player": f["player"], "team": me["team"], "espn_game_id": e["eventId"], "date": g["date"],
               "site": "neutral" if g["neutral_site"] == "1" else ("home" if home else "away"), "opponent": g["away"] if home else g["home"],
               "opponent_record": f"{opp['wins']}-{opp['losses']}" if opp else "not FBS", "result": "W" if us > them else "L",
               "team_points": us, "opponent_points": them, "overtime": g["overtime"], "title_game": g["title_game"]}
        st = dict(zip(names, e["stats"]))
        for k, col in LOG.items():
            row[col] = st[k].replace(",", "") if k in st and st[k] not in ("-", "") else ""
            if row[col] != "":
                total[col] = total.get(col, 0) + float(row[col])
        mine.append(row)
    mine.sort(key=lambda r: r["date"])
    if len(mine) != int(me["games"]):
        sys.exit(f"{f['player']}: {len(mine)} games in the log, {me['games']} in the season line")
    for col, v in total.items():
        if me[col] == "" and v == 0:
            continue
        if me[col] == "" or float(me[col]) != v:
            sys.exit(f"{f['player']}: games add up to {v:g} {col}, the season line says {me[col] or 'blank'}")
    logrows += mine
with open(os.path.join(out, "gamelogs.csv"), "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=list(logrows[0])); w.writeheader(); w.writerows(logrows)
print(f"{len(logrows)} finalist games; each finalist's games add up to his season line. Lists stopped at: {cut}")
