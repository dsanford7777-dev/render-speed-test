#!/usr/bin/env python3
"""Rate an NFL team's offense and defense against the average NFL team of its own season, from real game scores.

Usage: python3 experiments/football/nfl_build.py 2017 "Cleveland Browns"
Reads experiments/football/nfl_sources/ (downloaded by fetch-files.yml, never edited by hand):
  wiki-<year>-<Team_Name>.txt            wikitext of Wikipedia's "<year> <team> season" page (game-by-game results)
  wiki-<year>-<AFC|NFC>-<Div>-standings.txt  wikitext of the 8 division standings templates (season points for/against)
  espn-<year>-<abbr>-schedule.json       ESPN's schedule for the same team, used only as a second source for the scores
Writes experiments/football/nfl_teams/<year>-<team-slug>.json.

Formula (the same shape the college rating builder uses, but against NFL opponents):
  offense = average over games of (points scored - that opponent's season average points allowed)
  defense = average over games of (that opponent's season average points scored - points allowed)
Both are "points per game better than an average NFL team of that season". They say nothing about college teams:
the college-to-NFL bridge is a separate, stated assumption (see README-dream.md).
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
    return games, os.path.basename(path)

def espn_games(year, team):
    out = []
    for path in glob.glob(os.path.join(SRC, f"espn-{year}-*-schedule.json")):
        d = json.load(open(path, encoding="utf-8"))
        if d["team"]["displayName"] != team:
            continue
        for e in d["events"]:
            me = [c for c in e["competitions"][0]["competitors"] if c["team"]["displayName"] == team][0]
            other = [c for c in e["competitions"][0]["competitors"] if c is not me][0]
            out.append((int(me["score"]["value"]), int(other["score"]["value"])))
        return out, os.path.basename(path)
    return None, None

def main():
    year, team = sys.argv[1], sys.argv[2]
    table, standing_files = standings(year)
    games, wiki_file = wiki_games(year, team)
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
    espn, espn_file = espn_games(year, team)
    if espn is not None and espn != [(g["points_for"], g["points_against"]) for g in games]:
        problems.append("ESPN and Wikipedia disagree on at least one score")
    off = deff = 0.0
    for g in games:
        o = table[g["opponent"]]
        g["opp_avg_scored"] = round(o["pf"] / o["games"], 3)
        g["opp_avg_allowed"] = round(o["pa"] / o["games"], 3)
        off += g["points_for"] - o["pa"] / o["games"]
        deff += o["pf"] / o["games"] - g["points_against"]
    n = len(games)
    league_ppg = sum(t["pf"] for t in table.values()) / sum(t["games"] for t in table.values())
    out = {"team": f"{year} {team}", "record": f"{me['wins']}-{me['losses']}" + (f"-{me['ties']}" if me["ties"] else ""),
           "points_for": me["pf"], "points_against": me["pa"], "league_avg_points_per_team_game": round(league_ppg, 3),
           "offense_vs_avg_nfl_team": round(off / n, 2), "defense_vs_avg_nfl_team": round(deff / n, 2),
           "scores_second_source": "ESPN agrees on all games" if espn is not None and not problems else ("no ESPN file" if espn is None else "see problems"),
           "sources": [wiki_file] + standing_files + ([espn_file] if espn_file else []), "problems": problems, "games": games}
    os.makedirs(os.path.join(HERE, "nfl_teams"), exist_ok=True)
    dest = os.path.join(HERE, "nfl_teams", f"{year}-{team.lower().replace(' ', '-').replace('.', '')}.json")
    json.dump(out, open(dest, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{out['team']}: {out['record']}, offense {out['offense_vs_avg_nfl_team']:+}, defense {out['defense_vs_avg_nfl_team']:+} "
          f"(points a game vs an average NFL team); {out['scores_second_source']}; problems: {problems or 'none'}")
    sys.exit(1 if problems else 0)

if __name__ == "__main__":
    main()
