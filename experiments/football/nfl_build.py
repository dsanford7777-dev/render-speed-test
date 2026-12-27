#!/usr/bin/env python3
"""Rate an NFL team's offense and defense against the average NFL team of its own season, from real game scores.

Usage: python3 experiments/football/nfl_build.py 2017 "Cleveland Browns" cle   (cle = the abbreviation in the ESPN file names)
Reads experiments/football/nfl_sources/ (downloaded by fetch-files.yml, never edited by hand):
  wiki-<year>-<Team_Name>.txt            wikitext of Wikipedia's "<year> <team> season" page (game-by-game results)
  wiki-<year>-<AFC|NFC>-<Div>-standings.txt  wikitext of the 8 division standings templates (season points for/against)
  espn-<year>-<abbr>-schedule.json       ESPN's schedule for the same team, used only as a second source for the scores
  espn-<year>-<abbr>-stats-core.json     ESPN's season statistics (kicking, punting, returns, runs and passes): copied raw
Writes experiments/football/nfl_teams/<year>-<team-slug>.json.

card_vs_avg_nfl_team is the simulator's team card with every unit rated by pool.py's formulas (see its docstring), only
against the NFL's season average instead of the FBS average:
  offense = points per game - NFL average points per team-game;  defense = NFL average - points allowed per game
  special = 0.05 x (FG% - 75) + 0.30 x (gross punt average - 42) + 0.13 x (punt return average - 9)   (same norms as college:
            a punt or a kick is the same number of yards at either level)
  staff   = third-down conversion percent - 40; run share and plays per game as pool.py counts them
offense_vs_avg_nfl_team / defense_vs_avg_nfl_team are the same idea adjusted for the opponents played (kept for
reference; the card does not use them because the college cards are not schedule-adjusted either).
None of this compares the team with college teams: nfl_bridge.py adds that one stated assumption.
Exits 1 if the two sources disagree on any score or the season totals do not add up.
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "nfl_sources")

def link_text(s):
    m = re.search(r"\[\[[^|\]]*\|([^\]]+)\]\]", s) or re.search(r"\[\[([^\]]+)\]\]", s)
    return (m.group(1) if m else s).strip(" '")

def standings(year):
    teams = {}
    files = sorted(glob.glob(os.path.join(SRC, f"wiki-{year}-*-standings.txt")))
    for path in files:
        table = open(path, encoding="utf-8").read().split("<noinclude>")[0]
        for row in table.split("\n|-")[2:]:
            cells = [c.strip() for c in re.split(r"\n\|", row)[1:]]
            if len(cells) < 9:
                continue
            w, l, t, pf, pa = int(cells[1]), int(cells[2]), int(cells[3]), int(cells[7]), int(cells[8])
            teams[link_text(cells[0])] = {"games": w + l + t, "wins": w, "losses": l, "ties": t, "pf": pf, "pa": pa}
    return teams, [os.path.basename(f) for f in files]

def wiki_games(year, team):
    path = os.path.join(SRC, f"wiki-{year}-{team.replace(' ', '_')}.txt")
    text = open(path, encoding="utf-8").read()
    part = re.split(r"\n={2,3}\s*Regular season\s*={2,3}", text)[1]
    part = part[part.index("{|"):]
    part = part[:part.index("\n|}")]
    games = []
    for row in part.split("\n|-"):
        wk = re.search(r"\n!\s*(?:\[\[[^|\]]*\|)?(\d+)(?:\]\])?\s*\n", row + "\n")
        res = re.search(r"'''([WLT])'''\s*(\d+)\s*[–-]\s*(\d+)", row)
        if not wk or not res:
            continue
        cells = [c.strip() for c in re.split(r"\n\|", row)[1:]]
        opp_cell = next(c for c in cells if re.search(r"\[\[\d{4} [^|\]]+ season\|", c))
        a, b = int(res.group(2)), int(res.group(3))
        mine, theirs = {"W": (max(a, b), min(a, b)), "L": (min(a, b), max(a, b)), "T": (a, b)}[res.group(1)]
        games.append({"week": int(wk.group(1)), "date": link_text(cells[0]), "home": not opp_cell.lstrip("' ").startswith("at "),
                      "opponent": link_text(opp_cell), "points_for": mine, "points_against": theirs})
    m = re.search(r"\|\s*coach\s*=\s*(.+)", text)
    coach = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", m.group(1)).strip() if m else None
    return games, os.path.basename(path), coach

def espn_games(year, abbr):
    path = os.path.join(SRC, f"espn-{year}-{abbr}-schedule.json")
    if not os.path.exists(path):
        return None, None
    d = json.load(open(path, encoding="utf-8"))
    out = []
    for e in d["events"]:
        both = e["competitions"][0]["competitors"]
        me = [c for c in both if c["team"]["id"] == d["team"]["id"]][0]
        other = [c for c in both if c is not me][0]
        out.append((int(me["score"]["value"]), int(other["score"]["value"])))
    return out, os.path.basename(path)

def espn_stats(year, abbr):
    """Raw season totals for special teams and play calling (ESPN team statistics). No rating is made here."""
    path = os.path.join(SRC, f"espn-{year}-{abbr}-stats-core.json")
    if not os.path.exists(path):
        return None, None
    v = {}
    for c in json.load(open(path, encoding="utf-8"))["splits"]["categories"]:
        for st in c["stats"]:
            v[(c["name"], st["name"])] = st.get("value")
    g = lambda cat, name: v[(cat, name)]
    plays, rushes = g("rushing", "totalOffensivePlays"), g("rushing", "rushingAttempts")
    return {"games": int(g("general", "gamesPlayed")), "points": int(g("scoring", "totalPoints")),
            "field_goals_made": int(g("kicking", "fieldGoalsMade")), "field_goals_attempted": int(g("kicking", "fieldGoalAttempts")),
            "gross_punt_average": round(g("punting", "grossAvgPuntYards"), 2), "punts": int(g("punting", "punts")),
            "punt_return_average": round(g("returning", "yardsPerPuntReturn"), 2), "punt_returns": int(g("returning", "puntReturns")),
            "kick_return_average": round(g("returning", "yardsPerKickReturn"), 2), "kick_returns": int(g("returning", "kickReturns")),
            "rushing_attempts": int(rushes), "passing_attempts": int(g("passing", "passingAttempts")),
            "times_sacked": int(g("passing", "sacks")), "offensive_plays": int(plays),
            "third_down_pct": round(g("miscellaneous", "thirdDownConvPct"), 2),
            "field_goal_pct": round(100 * g("kicking", "fieldGoalsMade") / g("kicking", "fieldGoalAttempts"), 2)}, os.path.basename(path)

def main():
    year, team, abbr = sys.argv[1], sys.argv[2], sys.argv[3]
    table, standing_files = standings(year)
    games, wiki_file, coach = wiki_games(year, team)
    problems = []
    if len(table) != 32:
        problems.append(f"standings list {len(table)} teams, expected 32")
    if sum(t["pf"] for t in table.values()) != sum(t["pa"] for t in table.values()):
        problems.append("league points for and points against do not match")
    me = table[team]
    if len(games) != me["games"]:
        problems.append(f"{len(games)} games parsed, standings say {me['games']}")
    if sum(g["points_for"] for g in games) != me["pf"] or sum(g["points_against"] for g in games) != me["pa"]:
        problems.append("game scores do not add up to the standings' points for/against")
    espn, espn_file = espn_games(year, abbr)
    if espn is not None and espn != [(g["points_for"], g["points_against"]) for g in games]:
        problems.append("ESPN and Wikipedia disagree on at least one score")
    stats, stats_file = espn_stats(year, abbr)
    notes = []
    if stats and stats["games"] != me["games"]:
        problems.append("ESPN season statistics cover a different number of games than the standings")
    if stats and stats["points"] != me["pf"]:  # not fatal: the game scores are checked twice above; this is ESPN's scoring table only
        notes.append(f"ESPN's scoring table totals {stats['points']} points; the game scores and standings total {me['pf']}")
    off = deff = 0.0
    for g in games:
        o = table[g["opponent"]]
        g["opp_avg_scored"] = round(o["pf"] / o["games"], 3)
        g["opp_avg_allowed"] = round(o["pa"] / o["games"], 3)
        off += g["points_for"] - o["pa"] / o["games"]
        deff += o["pf"] / o["games"] - g["points_against"]
    n = len(games)
    league_ppg = sum(t["pf"] for t in table.values()) / sum(t["games"] for t in table.values())
    out = {"team": f"{year} {team}", "head_coach": coach, "record": f"{me['wins']}-{me['losses']}" + (f"-{me['ties']}" if me["ties"] else ""),
           "points_for": me["pf"], "points_against": me["pa"], "league_avg_points_per_team_game": round(league_ppg, 3),
           "offense_vs_avg_nfl_team": round(off / n, 2), "defense_vs_avg_nfl_team": round(deff / n, 2),
           "scores_second_source": "no ESPN file" if espn is None else ("ESPN agrees on all games" if espn == [(g["points_for"], g["points_against"]) for g in games] else "ESPN DISAGREES"),
           "season_totals_espn": stats,
           "sources": [wiki_file] + standing_files + [f for f in (espn_file, stats_file) if f], "problems": problems, "notes": notes, "games": games}
    if stats:  # the simulator's team card, units rated exactly as pool.py rates college units but against the NFL average
        ppg, papg = me["pf"] / me["games"], me["pa"] / me["games"]
        run_share = round(stats["rushing_attempts"] / (stats["rushing_attempts"] + stats["passing_attempts"]), 3)
        label = f"{year} {team.split()[-1]}"
        out["card_vs_avg_nfl_team"] = {
            "name": f"{year} {team}",
            "offense": {"label": label + " offense", "rating": round(ppg - league_ppg, 1), "run_share": run_share},
            "defense": {"label": label + " defense", "rating": round(league_ppg - papg, 1)},
            "special": {"label": label + " special teams", "rating": round(
                0.05 * (stats["field_goal_pct"] - 75) + 0.30 * (stats["gross_punt_average"] - 42) + 0.13 * (stats["punt_return_average"] - 9), 1)},
            "staff": {"label": label + " staff", "rating": round(stats["third_down_pct"] - 40, 1), "run_share": run_share,
                      "plays_per_game": round((stats["rushing_attempts"] + stats["passing_attempts"] + stats["times_sacked"]) / stats["games"], 1)}}
    os.makedirs(os.path.join(HERE, "nfl_teams"), exist_ok=True)
    dest = os.path.join(HERE, "nfl_teams", f"{year}-{team.lower().replace(' ', '-').replace('.', '')}.json")
    json.dump(out, open(dest, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{out['team']}: {out['record']}, offense {out['offense_vs_avg_nfl_team']:+}, defense {out['defense_vs_avg_nfl_team']:+} "
          f"(points a game vs an average NFL team); {out['scores_second_source']}; problems: {problems or 'none'}")
    sys.exit(1 if problems else 0)

if __name__ == "__main__":
    main()
