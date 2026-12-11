#!/usr/bin/env python3
"""Teams of the 2026 season, rated by the pool's own formulas (pool.py: nothing is computed differently here).

The pool holds finished seasons, 2004 to 2025. This file rates teams of the season still being played, for episodes
about a real 2026 game (first use: the Fiesta Bowl, experiments/cfp/fiesta.py). It adds files; it changes none of the
engine's (sim.py, pool.py, data/pool.json and the 2004-2025 standings table are not touched).

    python3 experiments/football/season2026.py        checks the sources against each other, then writes
                                                      data/fbs-standings-2026.csv and data/teams-2026.json (no network)

THE CUT-OFF
  Every number is the season as it stood in the sources fetched on Dec 10 2026 (9:59 PM Central): all games through
  the conference championship games of Dec 5 2026. No playoff game and no bowl game is in the ratings, for any team,
  so a team that plays a first-round playoff game and a team that has a bye are rated on the same thirteen games each.
  The season average is every FBS team's points per game at that same moment.

WHERE THE NUMBERS COME FROM (sources/2026/, fetched by .github/workflows/fetch-files.yml, never edited by hand)
  espn-standings.json           ESPN's FBS standings, season 2026 (the URL in pool.py's docstring with season=2026).
  ../espn/2026-<id>.json        ESPN's team statistics, the file pool.py reads for any team.
  espn-schedule-<id>.json       ESPN's schedule with scores: second source for games, wins and points.
  wikipedia-<id>.txt            the team's Wikipedia season page: third source for the same, and the head coach.
"""
import csv, importlib.util, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pool                 # noqa: E402

# this folder's check_wikipedia.py by its path: experiments/cfp has a file of the same name
_spec = importlib.util.spec_from_file_location("football_check_wikipedia", os.path.join(HERE, "check_wikipedia.py"))
check_wikipedia = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(check_wikipedia)

SEASON = 2026
SRC = os.path.join(HERE, "sources", str(SEASON))
CUTOFF = {"fetched": "2026-12-11T03:59Z", "games_through": "2026-12-05",
          "text": "every game through the conference championship games of December 5 2026; no playoff or bowl game"}
# ESPN team id -> the short name used on screen and in the simulator (pool.SHORT has Miami already)
TEAMS = {254: "Utah", 2641: "Texas Tech", 2390: "Miami"}
SHORT = {"Utah Utes": "Utah", "Texas Tech Red Raiders": "Texas Tech"}
FIELDS = ("season", "espn_id", "team", "wins", "losses", "ties", "points_for", "points_against")


def _entries(node):
    if (node.get("standings") or {}).get("entries"):
        yield from node["standings"]["entries"]
    for child in node.get("children", []):
        yield from _entries(child)


def standings():
    """Every FBS team's 2026 record and points, as rows shaped like data/fbs-standings-2004-2025.csv."""
    d = json.load(open(os.path.join(SRC, "espn-standings.json"), encoding="utf-8"))
    if int(d["season"]["year"]) != SEASON:
        raise SystemExit("espn-standings.json is not the 2026 season")
    rows = []
    for e in _entries(d):
        first = {}
        for s in e["stats"]:                      # the list repeats per split (overall, home, away, ...): overall comes first
            first.setdefault(s["name"], s)
        parts = [int(x) for x in first["overall"]["displayValue"].split("-")]
        wins, losses, ties = parts[0], parts[1], parts[2] if len(parts) > 2 else 0
        if wins != int(first["wins"]["value"]):
            raise SystemExit(f"{e['team']['displayName']}: the overall record and the wins number differ")
        rows.append({"season": str(SEASON), "espn_id": str(e["team"]["id"]), "team": e["team"]["displayName"], "wins": str(wins), "losses": str(losses),
                     "ties": str(ties), "points_for": str(int(first["pointsFor"]["value"])), "points_against": str(int(first["pointsAgainst"]["value"]))})
    if len(rows) != len({r["espn_id"] for r in rows}) or not 130 <= len(rows) <= 140:
        raise SystemExit(f"{len(rows)} teams in the standings: expected every FBS team once")
    return sorted(rows, key=lambda r: r["team"])


def schedule_totals(team_id):
    """(games, wins, points for, points against) from ESPN's schedule: finished games up to the cut-off."""
    g = w = pf = pa = 0
    for name in (f"espn-schedule-{team_id}.json", f"espn-schedule-post-{team_id}.json"):
        d = json.load(open(os.path.join(SRC, name), encoding="utf-8"))
        for ev in d["events"]:
            comp = ev["competitions"][0]
            if not comp["status"]["type"]["completed"] or ev["date"][:10] > "2026-12-06":      # ESPN dates are UTC: Dec 5 night games read Dec 6
                continue
            me = next(c for c in comp["competitors"] if int(c["team"]["id"]) == int(team_id))
            other = next(c for c in comp["competitors"] if int(c["team"]["id"]) != int(team_id))
            a, b = int(me["score"]["value"]), int(other["score"]["value"])
            g += 1; w += a > b; pf += a; pa += b
    return g, w, pf, pa


def wikipedia_totals(team_id):
    text = open(os.path.join(SRC, f"wikipedia-{team_id}.txt"), encoding="utf-8").read()
    g = check_wikipedia.games(text)
    won = [wl != "l" for wl, _, _ in g]
    pf = sum(max(a, b) if w else min(a, b) for w, (_, a, b) in zip(won, g))
    pa = sum(min(a, b) if w else max(a, b) for w, (_, a, b) in zip(won, g))
    return (len(g), sum(won), pf, pa), check_wikipedia.coach(text)


def team(rows, team_id):
    """One 2026 team: pool.team's real numbers and four unit ratings, after the three sources agree."""
    pool.SHORT.update(SHORT)
    r = next(x for x in rows if int(x["espn_id"]) == int(team_id))
    espn = (int(r["wins"]) + int(r["losses"]) + int(r["ties"]), int(r["wins"]), int(r["points_for"]), int(r["points_against"]))
    wiki, coach = wikipedia_totals(team_id)
    if not (espn == schedule_totals(team_id) == wiki):
        raise SystemExit(f"{r['team']}: games/wins/for/against differ: standings {espn}, schedule {schedule_totals(team_id)}, Wikipedia {wiki}")
    stats = json.load(open(os.path.join(HERE, "sources", "espn", f"{SEASON}-{team_id}.json"), encoding="utf-8"))
    if int(stats["season"]["year"]) != SEASON:
        raise SystemExit(f"{r['team']}: the statistics file is not the 2026 season")
    t = pool.team(rows, SEASON, team_id, coach)
    if t["school"] != TEAMS[int(team_id)]:
        raise SystemExit(f"{r['team']}: short name {t['school']}, expected {TEAMS[int(team_id)]}")
    return t


def build():
    rows = standings()
    return {"what": "Teams of the 2026 season rated by pool.py's formulas. Built by season2026.py.", "cutoff": CUTOFF,
            "season_average": round(pool.season_average(rows, SEASON), 2), "fbs_teams": len(rows),
            "three_sources_agree": "ESPN standings, ESPN schedule and Wikipedia: games, wins, points for and against",
            "teams": [team(rows, tid) for tid in TEAMS]}


def load(team_id):
    """A saved 2026 team, checked against what the sources give now."""
    saved = json.load(open(os.path.join(HERE, "data", "teams-2026.json"), encoding="utf-8"))
    if saved != json.loads(json.dumps(build())):
        raise SystemExit("data/teams-2026.json is not what the sources give: run season2026.py")
    return next(t for t in saved["teams"] if t["espn_id"] == int(team_id))


if __name__ == "__main__":
    rows, out = standings(), build()
    with open(os.path.join(HERE, "data", "fbs-standings-2026.csv"), "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, FIELDS, lineterminator="\n")
        w.writeheader(); w.writerows(rows)
    json.dump(out, open(os.path.join(HERE, "data", "teams-2026.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"data/fbs-standings-2026.csv: {len(rows)} teams, season average {out['season_average']}")
    for t in out["teams"]:
        u, r = t["units"], t["real"]
        print(f"{t['key']} ({t['head_coach']}, {r['wins']}-{r['losses']}): offense {u['offense']['rating']:+}, defense {u['defense']['rating']:+}, "
              f"special teams {u['special']['rating']:+}, staff {u['staff']['rating']:+}, run share {u['staff']['run_share']}, plays {u['staff']['plays_per_game']}")
