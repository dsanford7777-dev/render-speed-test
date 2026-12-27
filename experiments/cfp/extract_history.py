#!/usr/bin/env python3
"""Turn the raw ESPN downloads of the ten seasons 2016 to 2025 into two small files for the full-data bracket pack.

Usage: python3 -I experiments/cfp/extract_history.py RAW_HIST_FOLDER OUT_FOLDER

RAW_HIST_FOLDER holds what .github/workflows/fetch-files.yml downloaded from ESPN's public site API on Dec 10 2026:
  YYYY-wNN.json        scoreboard of regular-season week NN (every game with an FBS team)
  YYYY-post.json       scoreboard of the postseason (bowls and playoff games)
  YYYY-standings.json  conference membership and final records of that season
The raw files are about 140 MB, so they are not kept in the tree; they are in git history (see README-full.md).

Writes history-games.csv (every final game) and history-teams.csv (every FBS team of every season, with its
conference that season and its record added up from the games). Stops if a record added up from the games is not
the record in ESPN's own standings of that season.
"""
import csv, glob, json, os, re, sys
from collections import defaultdict
from datetime import datetime
from zoneinfo import ZoneInfo

raw, out = sys.argv[1], sys.argv[2]
ET = ZoneInfo("America/New_York")
SEASONS = range(2016, 2026)


def playoff_round(note):
    n = note.lower()
    if "semifinal" in n:            # 2017's Rose Bowl is labelled "CFB Semifinal"; no other bowl has the word
        return "semifinal"
    if "national championship" in n:
        return "final"
    if "playoff" not in n and "cfp" not in n:
        return ""
    for word in ("first round", "quarterfinal"):
        if word in n:
            return word
    sys.exit(f"playoff game not understood: {note!r}")


# ESPN's 2023 standings carry a wrong conference record for eight teams (for example Washington 5-0; it went 9-0).
# The games give the record on the right; check_history_wikipedia.py finds the same record in Wikipedia's standings.
ESPN_2023_CONFERENCE_SLIPS = {"Arizona": ("1-0", "7-2"), "Arizona State": ("0-2", "2-7"), "Colorado": ("1-3", "1-8"), "Oregon": ("5-1", "8-1"),
                              "TCU": ("3-5", "3-6"), "Texas Tech": ("5-3", "5-4"), "Utah": ("2-1", "5-4"), "Washington": ("5-0", "9-0")}

games, teams, problems = [], [], []
for y in SEASONS:
    conf = {}

    def walk(node, path):
        for ch in node.get("children", []):
            walk(ch, path + [ch.get("name")])
        for e in (node.get("standings") or {}).get("entries", []):
            stats = {s.get("type"): s.get("summary") for s in e["stats"]}
            conf[e["team"]["id"]] = {"name": e["team"]["location"], "conference": path[0],
                                     "espn_overall": stats.get("total"), "espn_conference": stats.get("vsconf")}
    walk(json.load(open(os.path.join(raw, f"{y}-standings.json"), encoding="utf-8")), [])
    season_games, seen = [], set()
    files = sorted(glob.glob(os.path.join(raw, f"{y}-w??.json"))) + [os.path.join(raw, f"{y}-post.json")]
    if len(files) != 17:
        sys.exit(f"{y}: {len(files)} of 17 scoreboard files")
    for f in files:
        post = f.endswith("post.json")
        for e in json.load(open(f, encoding="utf-8")).get("events", []):
            c = e["competitions"][0]
            if c["status"]["type"]["name"] != "STATUS_FINAL" or e["id"] in seen:
                continue
            seen.add(e["id"])
            side = {x["homeAway"]: x for x in c["competitors"]}
            a, h = side["away"], side["home"]
            if a["team"]["id"] not in conf and h["team"]["id"] not in conf:
                continue        # no FBS team of that season in it
            note = "; ".join(n.get("headline", "") for n in c.get("notes", []) if n.get("headline"))
            title = (not post) and bool(re.search(r"championship", note, re.I))
            season_games.append({
                "season": y, "espn_id": e["id"],
                "date": datetime.fromisoformat(e["date"].replace("Z", "+00:00")).astimezone(ET).strftime("%Y-%m-%d"),
                "away_id": a["team"]["id"], "away": a["team"]["location"], "away_score": int(a["score"]),
                "home_id": h["team"]["id"], "home": h["team"]["location"], "home_score": int(h["score"]),
                "neutral_site": int(bool(c.get("neutralSite"))), "conference_game": int(bool(c.get("conferenceCompetition"))),
                "kind": "postseason" if post else "title game" if title else "regular",
                "playoff_round": playoff_round(note) if post else "", "note": note,
            })
    rec, crec = defaultdict(lambda: [0, 0]), defaultdict(lambda: [0, 0])
    for g in season_games:
        if g["home_score"] == g["away_score"]:
            sys.exit(f"{y}: tied game {g['espn_id']}")
        win, lose = (g["home_id"], g["away_id"]) if g["home_score"] > g["away_score"] else (g["away_id"], g["home_id"])
        rec[win][0] += 1; rec[lose][1] += 1
        if g["conference_game"] and g["kind"] == "regular":
            crec[win][0] += 1; crec[lose][1] += 1
    for tid, t in sorted(conf.items(), key=lambda kv: kv[1]["name"]):
        mine, cmine = "%d-%d" % tuple(rec[tid]), "%d-%d" % tuple(crec[tid])
        slip = y == 2023 and ESPN_2023_CONFERENCE_SLIPS.get(t["name"]) == (t["espn_conference"], cmine)
        if mine != t["espn_overall"] or (t["espn_conference"] not in (None, cmine) and t["conference"] != "FBS Independents" and not slip):
            problems.append(f"{y} {t['name']}: games give {mine} ({cmine}), ESPN standings say {t['espn_overall']} ({t['espn_conference']})")
        teams.append({"season": y, "espn_id": tid, "team": t["name"], "conference": t["conference"],
                      "wins": rec[tid][0], "losses": rec[tid][1], "conf_wins": crec[tid][0], "conf_losses": crec[tid][1]})
    rounds = [g["playoff_round"] for g in season_games if g["playoff_round"]]
    want = {"first round": 4, "quarterfinal": 4, "semifinal": 2, "final": 1} if y >= 2024 else {"semifinal": 2, "final": 1}
    if {r: rounds.count(r) for r in set(rounds)} != want:
        problems.append(f"{y}: playoff games found {sorted(rounds)}")
    games += season_games
    print(f"{y}: {len(season_games)} games, {len(conf)} FBS teams, {len(rounds)} playoff games")
if problems:
    print("\n".join(problems)); sys.exit(f"{len(problems)} problems")
os.makedirs(out, exist_ok=True)
for name, rows in (("history-games.csv", games), ("history-teams.csv", teams)):
    with open(os.path.join(out, name), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(f"{len(games)} games and {len(teams)} team seasons; every record equals ESPN's standings of its season")
