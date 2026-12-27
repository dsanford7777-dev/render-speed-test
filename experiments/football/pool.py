#!/usr/bin/env python3
"""The draft pool and its locked unit ratings: every team that played for the national title, 2004 to 2025 seasons
(the BCS title game, then the College Football Playoff final): 22 champions and 22 runners-up, 44 teams, each split
into four units (offense, defense, special teams, coaching staff) = 176 units.

    python3 experiments/football/pool.py            writes data/pool.json (no network: reads data/ and sources/)
    python3 experiments/football/pool.py 2016 333   prints one team (season, ESPN team id) in the simulator's format,
                                                    all four units from that same team (needs sources/espn/2016-333.json)

WHERE THE NUMBERS COME FROM
  data/fbs-standings-2004-2025.csv   ESPN's FBS standings for each season (site.api.espn.com/apis/v2/sports/football/
                                     college-football/standings?season=Y&group=80&level=1), fetched Dec 10 2026: every
                                     team's wins, losses, points for and points against, bowl and playoff games included.
  sources/espn/<season>-<id>.json    ESPN's team statistics (site.api.espn.com/apis/site/v2/sports/football/
                                     college-football/teams/<id>/statistics?season=Y), fetched Dec 10 2026.
  sources/wikipedia/<season>-<id>.txt  the team's Wikipedia season page (wikitext), fetched Dec 10 2026: second source
                                     for games, wins and points (check_wikipedia.py), and the head coach's name.
  data/corrections.json              the one place the two sources differ, and which was kept and why.

THE RATINGS (fixed here, before any AI is asked anything; sim.py explains what each does in a game)
  season average  = all points scored by FBS teams that season / all team-games.
  offense.rating  = the team's points per game - the season average.
  defense.rating  = the season average - the team's points allowed per game.
      (all games; not adjusted for schedule. Zero is the average FBS team of that season, so teams of different
      seasons are compared by how far they stood above their own season.)
  offense.run_share, staff.run_share = rushing attempts / (rushing attempts + passing attempts), as ESPN counts them.
  staff.plays_per_game = (rushing attempts + passing attempts + sacks taken) / games.
  staff.rating    = third-down conversion rate in percent - 40 (the staff's situational rating).
  special.rating  = 0.05 x (field goal percent - 75) + 0.30 x (gross punting average - 42) + 0.13 x (punt return average - 9)
      in points per game. The weights are what one unit of each is worth at typical volume: about 1.5 field goal tries,
      4.5 punts and 2 punt returns a game, 0.065 points per yard of field position. 75, 42 and 9 are round FBS norms.
      Kickoff returns are left out: under the modern rules most kickoffs are not returned and the averages rest on a
      handful of returns (2024 Ohio State: 10.9 yards).
"""
import csv, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHORT = {"USC Trojans": "USC", "Oklahoma Sooners": "Oklahoma", "Texas Longhorns": "Texas", "Florida Gators": "Florida",
         "Ohio State Buckeyes": "Ohio State", "LSU Tigers": "LSU", "Alabama Crimson Tide": "Alabama", "Auburn Tigers": "Auburn",
         "Oregon Ducks": "Oregon", "Notre Dame Fighting Irish": "Notre Dame", "Florida State Seminoles": "Florida State",
         "Clemson Tigers": "Clemson", "Georgia Bulldogs": "Georgia", "TCU Horned Frogs": "TCU", "Michigan Wolverines": "Michigan",
         "Washington Huskies": "Washington", "Indiana Hoosiers": "Indiana", "Miami Hurricanes": "Miami"}
# season: (champion's ESPN id, runner-up's ESPN id). check_wikipedia.py checks each pair's last game against the two pages.
TITLE_GAMES = {2004: (30, 201), 2005: (251, 30), 2006: (57, 194), 2007: (99, 194), 2008: (57, 201), 2009: (333, 251), 2010: (2, 2483),
               2011: (333, 99), 2012: (333, 87), 2013: (52, 2), 2014: (194, 2483), 2015: (333, 228), 2016: (228, 333), 2017: (333, 61),
               2018: (228, 333), 2019: (99, 228), 2020: (333, 194), 2021: (61, 333), 2022: (61, 2628), 2023: (130, 264),
               2024: (194, 87), 2025: (84, 2390)}
ST_WEIGHTS = {"fg_pct": (0.05, 75.0), "punt_avg": (0.30, 42.0), "punt_return_avg": (0.13, 9.0)}
UNITS = ("offense", "defense", "special", "staff")


def standings():
    rows = list(csv.DictReader(open(os.path.join(HERE, "data", "fbs-standings-2004-2025.csv"), encoding="utf-8")))
    fix = json.load(open(os.path.join(HERE, "data", "corrections.json"), encoding="utf-8"))
    for r in rows:
        c = fix.get(f"{r['season']}-{r['espn_id']}")
        if c:
            r["points_for"], r["points_against"] = str(c["points_for"]), str(c["points_against"])
    return rows


def season_average(rows, season):
    pts = sum(int(r["points_for"]) for r in rows if int(r["season"]) == season)
    games = sum(int(r["wins"]) + int(r["losses"]) + int(r["ties"]) for r in rows if int(r["season"]) == season)
    return pts / games


def espn_stats(season, team_id):
    d = json.load(open(os.path.join(HERE, "sources", "espn", f"{season}-{team_id}.json"), encoding="utf-8"))
    out = {}
    for c in d["results"]["stats"]["categories"]:
        for s in c["stats"]:
            out[(c["name"], s["name"])] = s.get("value")
    return out, d["team"]["displayName"]


def team(rows, season, team_id, coach=None):
    """One team-season: its real numbers and the four unit ratings."""
    r = next(x for x in rows if int(x["season"]) == season and int(x["espn_id"]) == int(team_id))
    s, name = espn_stats(season, team_id)
    if name != r["team"]:
        raise SystemExit(f"{season}-{team_id}: the stats file is {name}, the standings say {r['team']}")
    games = int(r["wins"]) + int(r["losses"]) + int(r["ties"])
    if games != int(s[("passing", "teamGamesPlayed")]):
        raise SystemExit(f"{season} {name}: games differ between the standings and the statistics")
    avg = season_average(rows, season)
    pf, pa = int(r["points_for"]), int(r["points_against"])
    rush, pas, sacks = int(s[("rushing", "rushingAttempts")]), int(s[("passing", "passingAttempts")]), int(s[("passing", "sacks")])
    if rush + pas + sacks != int(s[("rushing", "totalOffensivePlays")]):
        raise SystemExit(f"{season} {name}: rushes + passes + sacks is not ESPN's total plays")
    fgm, fga = int(s[("kicking", "fieldGoalsMade")]), int(s[("kicking", "fieldGoalAttempts")])
    real = {"wins": int(r["wins"]), "losses": int(r["losses"]), "games": games, "points_for": pf, "points_against": pa,
            "points_per_game": round(pf / games, 1), "points_allowed_per_game": round(pa / games, 1), "season_average": round(avg, 2),
            "rush_attempts": rush, "pass_attempts": pas, "sacks_taken": sacks,
            "third_down_made": int(s[("miscellaneous", "thirdDownConvs")]), "third_down_tries": int(s[("miscellaneous", "thirdDownAttempts")]),
            "third_down_pct": round(100 * s[("miscellaneous", "thirdDownConvs")] / s[("miscellaneous", "thirdDownAttempts")], 1),
            "fg_made": fgm, "fg_tried": fga, "fg_pct": round(100 * fgm / fga, 1),
            "punt_avg": round(float(s[("punting", "grossAvgPuntYards")]), 1), "punt_return_avg": round(float(s[("returning", "yardsPerPuntReturn")]), 1)}
    if not (300 <= rush + pas <= 1400 and 0 < fga <= 45 and 30 <= real["punt_avg"] <= 52 and 0 <= real["punt_return_avg"] <= 25
            and 25 <= real["third_down_pct"] <= 65):
        raise SystemExit(f"{season} {name}: a statistic is out of range: {real}")
    short = SHORT.get(name, name)
    key = f"{season} {short}"
    run_share = round(rush / (rush + pas), 3)
    st = sum(w * (real[k] - base) for k, (w, base) in ST_WEIGHTS.items())
    units = {"offense": {"label": f"{key} offense", "rating": round(pf / games - avg, 1), "run_share": run_share},
             "defense": {"label": f"{key} defense", "rating": round(avg - pa / games, 1)},
             "special": {"label": f"{key} special teams", "rating": round(st, 1)},
             "staff": {"label": f"{key} staff" + (f" ({coach})" if coach else ""), "rating": round(real["third_down_pct"] - 40, 1),
                       "run_share": run_share, "plays_per_game": round((rush + pas + sacks) / games, 1)}}
    return {"key": key, "season": season, "school": short, "espn_id": int(team_id), "espn_name": name, "head_coach": coach, "real": real, "units": units}


def build():
    sys.path.insert(0, HERE)
    import check_wikipedia
    rows, out = standings(), []
    for season, (champ, runner) in sorted(TITLE_GAMES.items()):
        for tid, role in ((champ, "champion"), (runner, "runner-up")):
            text = open(os.path.join(HERE, "sources", "wikipedia", f"{season}-{tid}.txt"), encoding="utf-8").read()
            t = team(rows, season, tid, check_wikipedia.coach(text))
            t["title_game"] = role
            out.append(t)
    if len({t["key"] for t in out}) != 44:
        raise SystemExit("the pool is not 44 different teams")
    return {"what": "Football draft pool: both teams of every national title game, 2004 to 2025 seasons. Built by pool.py.",
            "special_teams_weights": ST_WEIGHTS, "teams": out}


def sim_team(t, name=None):
    """A pool team as one simulator team (all four units from the same team)."""
    return {"name": name or t["key"], **{u: t["units"][u] for u in UNITS}}


if __name__ == "__main__":
    if len(sys.argv) == 3:
        print(json.dumps(sim_team(team(standings(), int(sys.argv[1]), int(sys.argv[2]))), indent=1))
    else:
        pool = build()
        json.dump(pool, open(os.path.join(HERE, "data", "pool.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"data/pool.json: {len(pool['teams'])} teams, {4 * len(pool['teams'])} units")
