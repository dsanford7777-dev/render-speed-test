#!/usr/bin/env python3
"""Make the two extra 2026 files of the full-data bracket pack: points by quarter for every game, and season team
statistics for every FBS team.

Usage: python3 -I experiments/cfp/extract_full.py RAW_2026_FOLDER RAW_STATS_FOLDER experiments/cfp/season-2026 OUT_FOLDER

RAW_2026_FOLDER   the ESPN weekly scoreboards the first bracket video used (espn-weekNN.json, git history 0a51f45)
RAW_STATS_FOLDER  downloaded Dec 10 2026 by fetch-files.yml: cfbstats.com's 2026 national team tables
                  (cfbstats-offense-NN.html = the team's own numbers, cfbstats-defense-NN.html = its opponents')
                  and ESPN's team statistics (espn-byteam.json)

quarters.csv    points in each period (overtime periods included) for both teams of all 901 games; stops unless the
                periods of every game add up to its final score in games.csv.
team-stats.csv  from cfbstats; stops unless ESPN's file has the same number wherever both sources give one (12 known
                differences are listed in KNOWN), and unless each team's points for and against equal the sum of its
                game scores. Third-down numbers are left out: the two sources count attempts differently for about
                half the teams. Fumbles (and so turnover totals) come from cfbstats alone; interceptions are in both.
"""
import csv, glob, html, json, os, re, sys

raw_games, raw_stats, season, out = sys.argv[1:5]
games = {g["espn_id"]: g for g in csv.DictReader(open(os.path.join(season, "games.csv"), encoding="utf-8"))}
teams = {t["team"]: t for t in csv.DictReader(open(os.path.join(season, "teams.csv"), encoding="utf-8"))}
os.makedirs(out, exist_ok=True)

# 1. points by quarter
rows = []
for f in sorted(glob.glob(os.path.join(raw_games, "espn-week*.json"))):
    for e in json.load(open(f, encoding="utf-8"))["events"]:
        side = {x["homeAway"]: x for x in e["competitions"][0]["competitors"]}
        q = {k: [int(p["value"]) for p in side[k].get("linescores", [])] for k in ("away", "home")}
        g = games[e["id"]]
        if (sum(q["away"]), sum(q["home"])) != (int(g["away_score"]), int(g["home_score"])) or len(q["away"]) != len(q["home"]) \
                or len(q["away"]) < 4 or (len(q["away"]) > 4) != bool(g["overtime"]):
            sys.exit(f"game {e['id']}: the periods {q} do not give {g['away_score']}-{g['home_score']} {g['overtime']}")
        rows.append({"espn_id": e["id"], "away_periods": "-".join(map(str, q["away"])), "home_periods": "-".join(map(str, q["home"]))})
if {r["espn_id"] for r in rows} != set(games) or len(rows) != len(games):
    sys.exit("quarters: not the same games as games.csv")
with open(os.path.join(out, "quarters.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(sorted(rows, key=lambda r: int(r["espn_id"])))

# 2. team statistics
# cfbstats name -> name in teams.csv, where the two sources spell a team differently
CFB_NAMES = {"Appalachian State": "App State", "Connecticut": "UConn", "FIU": "Florida International", "Hawaii": "Hawai'i",
             "Louisiana-Monroe": "UL Monroe", "Miami (FL)": "Miami", "Middle Tennessee State": "Middle Tennessee",
             "Sam Houston State": "Sam Houston", "San Jose State": "San José State", "USF": "South Florida"}


def table(side, cat):
    t = open(os.path.join(raw_stats, f"cfbstats-{side}-{cat}.html"), encoding="utf-8", errors="replace").read()
    if "2026 National Team Leaders" not in t:
        sys.exit(f"cfbstats-{side}-{cat}.html is not a 2026 team table")
    rs = [[html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
          for r in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S)]
    res = {}
    for r in rs[1:]:
        d = dict(zip(rs[0], r)); name = CFB_NAMES.get(d["Name"], d["Name"])
        if name in res:
            sys.exit(f"{name} twice in cfbstats-{side}-{cat}.html")
        res[name] = d
    if set(res) != set(teams):
        sys.exit(f"cfbstats-{side}-{cat}.html: names differ from teams.csv: {sorted(set(res) ^ set(teams))}")
    return res


T = {(s, c): table(s, c) for s in ("offense", "defense") for c in ("01", "02", "09", "10", "14", "20")}
TO = table("offense", "12")
stats = {}
for name in teams:
    o = lambda c, k: T[("offense", c)][name][k]
    d = lambda c, k: T[("defense", c)][name][k]
    stats[name] = {
        "team": name, "games": o("10", "G"),
        "points": o("09", "Points"), "points_allowed": d("09", "Points"),
        "yards": o("10", "Total Yards"), "plays": o("10", "Plays"), "rush_yards": o("10", "Rush Yards"), "pass_yards": o("10", "Pass Yards"),
        "yards_allowed": d("10", "Total Yards"), "plays_allowed": d("10", "Plays"), "rush_yards_allowed": d("10", "Rush Yards"), "pass_yards_allowed": d("10", "Pass Yards"),
        "rush_att": o("01", "Att"), "rush_att_allowed": d("01", "Att"),
        "pass_att": o("02", "Att"), "pass_cmp": o("02", "Comp"), "pass_td": o("02", "TD"), "pass_int": o("02", "Int"),
        "pass_att_allowed": d("02", "Att"), "pass_cmp_allowed": d("02", "Comp"), "pass_td_allowed": d("02", "TD"),
        "sacks": o("20", "Sacks"), "sacks_allowed": d("20", "Sacks"),
        "penalties": o("14", "Pen."), "penalty_yards": o("14", "Yards"),
        "takeaways": TO[name]["Total Gain"], "turnovers": TO[name]["Total Lost"],
        "fumbles_recovered": TO[name]["Fum. Gain"], "interceptions_made": TO[name]["Int. Gain"], "fumbles_lost": TO[name]["Fum. Lost"], "interceptions_thrown": TO[name]["Int. Lost"],
    }
    s = stats[name]
    if int(s["rush_yards"]) + int(s["pass_yards"]) != int(s["yards"]) or int(s["rush_yards_allowed"]) + int(s["pass_yards_allowed"]) != int(s["yards_allowed"]) \
            or s["interceptions_thrown"] != s["pass_int"] or int(s["takeaways"]) - int(s["turnovers"]) != int(TO[name]["Margin"]):
        sys.exit(f"{name}: cfbstats tables disagree with each other")
    for c in T:
        if T[c][name]["G"] != s["games"]:
            sys.exit(f"{name}: games differ between cfbstats tables")

# every team's points and games against the game scores
pf, pa, gp = {n: 0 for n in teams}, {n: 0 for n in teams}, {n: 0 for n in teams}
for g in games.values():
    for me, mine, theirs in ((g["home"], g["home_score"], g["away_score"]), (g["away"], g["away_score"], g["home_score"])):
        if me in teams and teams[me]["espn_id"] in (g["home_id"], g["away_id"]):
            pf[me] += int(mine); pa[me] += int(theirs); gp[me] += 1
bad = [f"{n}: cfbstats {s['games']} games {s['points']}-{s['points_allowed']}, game scores {gp[n]} games {pf[n]}-{pa[n]}"
       for n, s in stats.items() if (int(s["games"]), int(s["points"]), int(s["points_allowed"])) != (gp[n], pf[n], pa[n])]

# second source: ESPN
by_id = {t["espn_id"]: n for n, t in teams.items()}
esp = json.load(open(os.path.join(raw_stats, "espn-byteam.json"), encoding="utf-8"))
names = {c["name"]: c["names"] for c in esp["categories"]}
same = known = 0
num = lambda x: float(str(x).replace(",", ""))
PAIRS = {"own": [("passing", "totalYards", "yards"), ("passing", "passingYards", "pass_yards"), ("passing", "totalPoints", "points"), ("passing", "completions", "pass_cmp"),
                 ("passing", "passingAttempts", "pass_att"), ("passing", "passingTouchdowns", "pass_td"), ("passing", "interceptions", "pass_int"),
                 ("passing", "sacks", "sacks_allowed"), ("rushing", "rushingYards", "rush_yards"), ("rushing", "rushingAttempts", "rush_att"),
                 ("miscellaneous", "totalPenalties", "penalties"), ("miscellaneous", "totalPenaltyYards", "penalty_yards"), ("general", "gamesPlayed", "games")],
         "opponent": [("passing", "totalYards", "yards_allowed"), ("passing", "passingYards", "pass_yards_allowed"), ("passing", "totalPoints", "points_allowed"),
                      ("passing", "completions", "pass_cmp_allowed"), ("passing", "passingAttempts", "pass_att_allowed"), ("passing", "passingTouchdowns", "pass_td_allowed"),
                      ("passing", "interceptions", "interceptions_made"), ("passing", "sacks", "sacks"), ("rushing", "rushingYards", "rush_yards_allowed"),
                      ("rushing", "rushingAttempts", "rush_att_allowed")]}
# Where the two sources differ, and only there: in Memphis v Tulane and in Buffalo v Florida International, ESPN counts one
# more sack and 6 fewer rushing yards than cfbstats for the offense (and the mirror image for the defense). 12 numbers.
# team-stats.csv keeps cfbstats' numbers; the pack's per-game yards differ by half a yard at most for these four teams.
KNOWN = {("Memphis", "yards"): "6,139", ("Memphis", "rush_yards"): "2,749", ("Memphis", "sacks_allowed"): "21",
         ("Tulane", "yards_allowed"): "4,982", ("Tulane", "rush_yards_allowed"): "2,549", ("Tulane", "sacks"): "23",
         ("Buffalo", "yards"): "4,350", ("Buffalo", "rush_yards"): "2,280", ("Buffalo", "sacks_allowed"): "30",
         ("Florida International", "yards_allowed"): "3,757", ("Florida International", "rush_yards_allowed"): "1,451", ("Florida International", "sacks"): "29"}
if len(esp["teams"]) != len(teams):
    sys.exit("ESPN's team statistics do not have every team")
for t in esp["teams"]:
    name = by_id[t["team"]["id"]]
    for c in t["categories"]:
        who = "own" if c["displayName"].startswith("Own") else "opponent"
        vals = dict(zip(names[c["name"]], c["totals"]))
        for cat, key, col in PAIRS[who]:
            if cat == c["name"]:
                if num(vals[key]) == num(stats[name][col]):
                    same += 1
                elif KNOWN.get((name, col)) == vals[key]:
                    known += 1
                else:
                    bad.append(f"{name} {col}: cfbstats {stats[name][col]}, ESPN {vals[key]}")
if bad:
    print("\n".join(bad)); sys.exit(f"{len(bad)} differences")
with open(os.path.join(out, "team-stats.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(next(iter(stats.values())))); w.writeheader(); w.writerows(stats[n] for n in sorted(stats))
print(f"quarters.csv: {len(rows)} games, every game's periods add up to its score")
print(f"team-stats.csv: {len(stats)} teams; points and games equal the game scores; {same} numbers the same in ESPN's file, {known} different (the 12 listed in KNOWN)")
