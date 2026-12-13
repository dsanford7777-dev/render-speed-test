#!/usr/bin/env python3
"""Turn ESPN's postseason scoreboard into bowls.json, the list of bowl games the bowl-picks experiment asks about.

Usage: python3 experiments/cfp/bowls_extract.py RAW_FILE SEASON_FOLDER OUT_FOLDER

RAW_FILE is ESPN's public site API scoreboard for the 2026 postseason (seasontype=3, groups=80), downloaded by
.github/workflows/fetch-files.yml on Dec 10 2026 13:03 UTC. It is 0.8 MB, so it is not kept in the tree: it is in
git history (git show 850a1d9:public/bowls/raw/espn-post-b.json, with the NCAA.com and Wikipedia pages beside it).
SEASON_FOLDER is the checked season folder (season-2026): team names come from its teams.csv, by ESPN id.

Kept: every postseason game whose name is not a College Football Playoff game, 36 in all. The playoff's 11 games are
another episode. The script stops unless there are exactly 36 and every team is in teams.csv.
"""
import csv, json, os, sys
from datetime import datetime
from zoneinfo import ZoneInfo

raw, season, out = sys.argv[1], sys.argv[2], sys.argv[3]
ET, CT = ZoneInfo("America/New_York"), ZoneInfo("America/Chicago")
teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(season, "teams.csv"), encoding="utf-8"))}

# ESPN's name (with the sponsor) -> the plain name, as NCAA.com's bowl schedule page writes it
SHORT = {
    "IS4S Salute to Veterans Bowl": "Salute to Veterans Bowl", "Frisco Football Classic": "Frisco Football Classic",
    "TransPerfect San Juan Bowl": "San Juan Bowl", "CURE Auto Insurance Boca Raton Bowl": "Boca Raton Bowl",
    "Union Home Mortgage Gasparilla Bowl": "Gasparilla Bowl", "Myrtle Beach Bowl": "Myrtle Beach Bowl",
    "Famous Idaho Potato Bowl": "Famous Idaho Potato Bowl", "Sanders Grossman Law Puerto Rico Bowl": "Puerto Rico Bowl",
    "StaffDNA Cure Bowl": "Cure Bowl", "Radiance Technologies Independence Bowl": "Independence Bowl",
    "AWM New Orleans Bowl": "New Orleans Bowl", "Lockheed Martin Armed Forces Bowl": "Armed Forces Bowl",
    "San Diego County Credit Union Poinsettia Bowl": "Poinsettia Bowl", "Frisco Bowl": "Frisco Bowl",
    "Isleta New Mexico Bowl": "New Mexico Bowl", "Sheraton Hawaiʻi Bowl": "Hawaii Bowl",
    "Bad Boy Mowers Pinstripe Bowl": "Pinstripe Bowl", "Wasabi Fenway Bowl": "Fenway Bowl", "Duke's Mayo Bowl": "Duke's Mayo Bowl",
    "68 Ventures Bowl": "68 Ventures Bowl", "Cactus Bowl": "Cactus Bowl", "Freedom Mortgage Military Bowl": "Military Bowl",
    "The Onion Holiday Bowl": "Holiday Bowl", "JLab Birmingham Bowl": "Birmingham Bowl", "Pop-Tarts Bowl": "Pop-Tarts Bowl",
    "Valero Alamo Bowl": "Alamo Bowl", "TaxSlayer Gator Bowl": "Gator Bowl", "Liberty Mutual Music City Bowl": "Music City Bowl",
    "ReliaQuest Bowl": "ReliaQuest Bowl", "Old El Paso Sun Bowl": "Sun Bowl", "Las Vegas Bowl": "Las Vegas Bowl",
    "Kinder's Texas Bowl": "Texas Bowl", "Ethos Citrus Bowl": "Citrus Bowl", "SERVPRO First Responder Bowl": "First Responder Bowl",
    "Snoop Dogg Arizona Bowl": "Arizona Bowl", "AutoZone Liberty Bowl": "Liberty Bowl",
}
STATE = {"AL": "Alabama", "TX": "Texas", "FL": "Florida", "SC": "South Carolina", "ID": "Idaho", "LA": "Louisiana", "CA": "California",
         "NM": "New Mexico", "HI": "Hawaii", "NY": "New York", "MA": "Massachusetts", "NC": "North Carolina", "AZ": "Arizona",
         "MD": "Maryland", "TN": "Tennessee", "NV": "Nevada", None: "Puerto Rico"}

d = json.load(open(raw, encoding="utf-8"))
bowls = []
for e in sorted(d["events"], key=lambda e: (e["date"], e["id"])):
    c = e["competitions"][0]
    name = (c.get("notes") or [{}])[0].get("headline", "")
    if "College Football Playoff" in name:
        continue
    if name not in SHORT:
        sys.exit(f"a bowl this script does not know: {name!r}")
    when = datetime.fromisoformat(e["date"].replace("Z", "+00:00"))
    two = []
    for x in c["competitors"]:
        tid = x["team"]["id"]
        if tid not in teams:
            sys.exit(f"{name}: team id {tid} ({x['team'].get('location')}) is not in teams.csv")
        t = teams[tid]
        espn_rec = (x.get("records") or [{}])[0].get("summary")
        if espn_rec != f"{t['wins']}-{t['losses']}":
            sys.exit(f"{name}: {t['team']} is {t['wins']}-{t['losses']} in teams.csv but {espn_rec} on ESPN's bowl page")
        two.append({"espn_id": tid, "team": t["team"], "espn_home_away": x["homeAway"]})
    two.sort(key=lambda t: t["team"].lower())
    addr = c["venue"].get("address", {})
    home = None if c.get("neutralSite") else next(t["team"] for t in two if t["espn_home_away"] == "home")
    bowls.append({"espn_id": e["id"], "name": SHORT[name], "espn_name": name, "kickoff_utc": e["date"],
                  "date": when.astimezone(ET).strftime("%Y-%m-%d"), "kickoff_et": when.astimezone(ET).strftime("%-I:%M %p"),
                  "kickoff_ct": when.astimezone(CT).strftime("%-I:%M %p"), "city": addr.get("city"), "state": STATE[addr.get("state")],
                  "stadium_espn": c["venue"].get("fullName"), "home_stadium_of": home,
                  "teams": [{"espn_id": t["espn_id"], "team": t["team"]} for t in two]})
if len(bowls) != 36:
    sys.exit(f"expected 36 bowls, found {len(bowls)}")
if len({t["espn_id"] for b in bowls for t in b["teams"]}) != 72:
    sys.exit("a team is in two bowls")
for i, b in enumerate(bowls, 1):
    b["id"] = f"B{i:02d}"
bowls = [{"id": b["id"], **{k: v for k, v in b.items() if k != "id"}} for b in bowls]
os.makedirs(out, exist_ok=True)
json.dump({"what": "The 36 bowl games of the 2026-27 season that are not College Football Playoff games, in kickoff order. Made by "
                   "bowls_extract.py from ESPN's postseason scoreboard (downloaded Dec 10 2026 13:03 UTC); matchups, dates and kickoff "
                   "times agree with NCAA.com's bowl schedule page of Dec 7 2026 (sources/ncaa-bowl-schedule.txt). Teams of a game are in "
                   "alphabetical order. \"date\" and \"kickoff_et\" are US Eastern. \"home_stadium_of\": ESPN does not flag the game as a "
                   "neutral site and lists this team as the home team.",
           "games_from": "season-2026", "bowls": bowls},
          open(os.path.join(out, "bowls.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"bowls.json: {len(bowls)} bowls, {bowls[0]['date']} to {bowls[-1]['date']}")
