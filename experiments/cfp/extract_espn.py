#!/usr/bin/env python3
"""Turn the raw ESPN downloads into the small season files the bracket experiment uses.

Usage: python3 experiments/cfp/extract_espn.py RAW_FOLDER OUT_FOLDER

RAW_FOLDER holds what .github/workflows/fetch-files.yml downloaded from ESPN's public site API on Dec 7 2026
(05:24 UTC), the day after the committee's final ranking:
  espn-weekNN.json    scoreboard, weeks 1-14, every game with an FBS team (week 14 = conference title games)
  espn-standings.json conference membership and records
  espn-rankings.json  final committee top 25, the 12 seeds, final AP poll
  espn-teams.json     team colours
The raw files are about 15 MB, so they are not kept in the tree: they are in git history, folder public/cfp/raw at
commit 0a51f45 (git show 0a51f45:public/cfp/raw/espn-week01.json). This script is how games.csv, teams.csv and rankings.json were made from them.
"""
import csv, json, glob, os, sys
from collections import defaultdict
from datetime import datetime
from zoneinfo import ZoneInfo

raw, out = sys.argv[1], sys.argv[2]
ET = ZoneInfo("America/New_York")
os.makedirs(out, exist_ok=True)

# conference of every FBS team
conf = {}
def walk(node, path):
    for ch in node.get("children", []):
        walk(ch, path + [ch.get("name")])
    for e in (node.get("standings") or {}).get("entries", []):
        stats = {s.get("type"): s.get("summary") for s in e["stats"]}
        conf[e["team"]["id"]] = {"name": e["team"]["location"], "conference": path[0],
                                 "espn_overall": stats.get("total"), "espn_conference": stats.get("vsconf")}
walk(json.load(open(os.path.join(raw, "espn-standings.json"), encoding="utf-8")), [])

colours = {t["team"]["id"]: (t["team"].get("color"), t["team"].get("alternateColor"), t["team"].get("abbreviation"))
           for t in json.load(open(os.path.join(raw, "espn-teams.json"), encoding="utf-8"))["sports"][0]["leagues"][0]["teams"]}

games = []
for f in sorted(glob.glob(os.path.join(raw, "espn-week*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    for e in d["events"]:
        c = e["competitions"][0]
        if c["status"]["type"]["name"] != "STATUS_FINAL":
            sys.exit(f"game {e['id']} is not final")
        side = {x["homeAway"]: x for x in c["competitors"]}
        when = datetime.fromisoformat(e["date"].replace("Z", "+00:00")).astimezone(ET)
        detail = c["status"]["type"].get("shortDetail", "")
        games.append({
            "espn_id": e["id"], "week": d["week"]["number"], "date": when.strftime("%Y-%m-%d"),
            "away": side["away"]["team"]["location"], "away_id": side["away"]["team"]["id"], "away_score": int(side["away"]["score"]),
            "home": side["home"]["team"]["location"], "home_id": side["home"]["team"]["id"], "home_score": int(side["home"]["score"]),
            "neutral_site": int(bool(c.get("neutralSite"))), "conference_game": int(bool(c.get("conferenceCompetition"))),
            "overtime": detail.split("/")[1] if "/" in detail else "",
            "title_game": "; ".join(n.get("headline", "") for n in c.get("notes", []) if "Championship" in n.get("headline", "")),
        })
games.sort(key=lambda g: (g["date"], int(g["espn_id"])))
if len({g["espn_id"] for g in games}) != len(games):
    sys.exit("duplicate games")
with open(os.path.join(out, "games.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(games[0])); w.writeheader(); w.writerows(games)

# records from the games themselves; they must equal ESPN's own standings
rec, crec = defaultdict(lambda: [0, 0]), defaultdict(lambda: [0, 0])
for g in games:
    win, lose = (g["home_id"], g["away_id"]) if g["home_score"] > g["away_score"] else (g["away_id"], g["home_id"])
    rec[win][0] += 1; rec[lose][1] += 1
    if g["conference_game"] and not g["title_game"]:
        crec[win][0] += 1; crec[lose][1] += 1
for tid, t in conf.items():
    mine, cmine = "%d-%d" % tuple(rec[tid]), "%d-%d" % tuple(crec[tid])
    if mine != t["espn_overall"] or cmine != t["espn_conference"]:
        sys.exit(f"{t['name']}: games give {mine} ({cmine}), ESPN standings say {t['espn_overall']} ({t['espn_conference']})")
with open(os.path.join(out, "teams.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["espn_id", "team", "abbreviation", "conference", "wins", "losses", "conf_wins", "conf_losses", "colour", "colour2"])
    for tid, t in sorted(conf.items(), key=lambda kv: kv[1]["name"]):
        col = colours.get(tid, (None, None, None))
        w.writerow([tid, t["name"], col[2], t["conference"], *rec[tid], *crec[tid], col[0], col[1]])

r = json.load(open(os.path.join(raw, "espn-rankings.json"), encoding="utf-8"))
keep = {}
for rk in r["rankings"]:
    key = {"Playoff Committee Rankings": "cfp_top25", "College Football Playoff Seedings": "cfp_seeds", "AP Top 25": "ap_top25"}.get(rk["name"])
    if not key:
        continue
    rows = []
    for t in rk["ranks"]:
        tid = t["team"]["id"]
        if "%d-%d" % tuple(rec[tid]) != t["recordSummary"]:
            sys.exit(f"{rk['name']}: {t['team']['location']} record differs")
        rows.append({"rank": t["current"], "team": t["team"]["location"], "record": t["recordSummary"], "previous_rank": t.get("previous") or None})
    keep[key] = {"headline": rk.get("headline"), "date": rk.get("date"), "last_updated": rk.get("lastUpdated"), "teams": rows}
json.dump(keep, open(os.path.join(out, "rankings.json"), "w", encoding="utf-8"), indent=1)
print(f"{len(games)} games, {len(conf)} FBS teams; every record equals ESPN's standings and poll records")
