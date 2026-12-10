#!/usr/bin/env python3
"""Make the coach-of-the-year experiment's small files from the raw downloads.

Usage: python3 experiments/cfp/coach_extract.py RAW_FOLDER experiments/cfp/coach-2026

RAW_FOLDER holds what .github/workflows/fetch-files.yml downloaded on Dec 10 2026 (13:07 and 13:12 UTC):
  espn-standings-2024.json, -2025.json   ESPN's final standings of the two earlier seasons (all games, bowls included)
  espn-coach-<team>-<coach>.json         ESPN's head coach of each FBS team (as of the download)
  wiki-current-coaches.txt               Wikipedia, "List of current NCAA Division I FBS football coaches" (wikitext)
  wiki-season-2025.txt, wiki-season-2026.txt   Wikipedia's season pages: their "Coaching changes" tables
The raw files are in git history, folder public/coach/raw (see README-coach.md for the commit).

Writes coaches.csv: for each of the 138 teams, who was its head coach in the 2026 regular season, whether 2026 was
his first season in that job, and the team's final records of 2025 and 2024.

Who coached a team in 2026:
- A team that is in neither of the 2026 season page's coaching-change tables: ESPN's head coach and Wikipedia's list
  must name the same man, or this script stops.
- A team that is in one of those tables (CHANGED below, written by hand from the tables): the outgoing coach is the
  2026 coach. If he left before the team's last regular-season game, the line says when and names the interim.
  This script checks that every name and date written below is in the Wikipedia page's text.
"New in 2026" = he was not this team's head coach in any regular-season game before 2026: Wikipedia's list gives 2026
as his first season, or the 2025 season page shows him taking the job (not as an interim) on or after November 30,
2025, the day after that regular season ended.
"""
import csv, glob, json, os, re, sys

raw, out = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
SEASON = os.path.join(HERE, "season-2026")
teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(SEASON, "teams.csv"), encoding="utf-8"))}
games = list(csv.DictReader(open(os.path.join(SEASON, "games.csv"), encoding="utf-8")))
rd = lambda n: open(os.path.join(raw, n), encoding="utf-8").read()

# The 2026 season page's two tables, by hand: team -> (outgoing coach, date he left, why, who took over, as the page words it)
CHANGED = {
    "Maryland": ("Mike Locksley", "October 21, 2026", "fired", "Aazaar Abdul-Rahim (interim)"),
    "NC State": ("Dave Doeren", "October 24, 2026", "fired", "Todd Goebbel (interim)"),
    "Baylor": ("Dave Aranda", "October 25, 2026", "fired", "Joe Klanderman (interim)"),
    "Sam Houston": ("Phil Longo", "October 28, 2026", "fired", "Eric Raisbeck and Freddie Aughtry-Lindsay (interim)"),
    "Florida State": ("Mike Norvell", "November 1, 2026", "fired", "Rick Stockstill (interim)"),
    "UTEP": ("Scotty Walden", "November 16, 2026", "fired", "Kyle Beyer (interim)"),
    "Arkansas State": ("Butch Jones", "November 17, 2026", "fired", "Jalen Ortiz (interim)"),
    "TCU": ("Sonny Dykes", "November 22, 2026", "fired", "Andy Avalos (interim)"),
    "Cincinnati": ("Scott Satterfield", "November 29, 2026", "fired", ""),
    "UTSA": ("Jeff Traylor", "November 29, 2026", "left", ""),
    "New Mexico": ("Jason Eck", "December 1, 2026", "left", ""),
    "Western Michigan": ("Lance Taylor", "December 2, 2026", "left", ""),
    "Florida Atlantic": ("Zach Kittley", "December 6, 2026", "left", ""),
    "Eastern Michigan": ("Chris Creighton", "November 25, 2026", "fired", ""),
    "Akron": ("Joe Moorhead", "November 27, 2026", "resigned", ""),
    "New Mexico State": ("Tony Sanchez", "November 29, 2026", "fired", ""),
    "Northern Illinois": ("Rob Harley", "November 30, 2026", "interim all season", ""),
    "California": ("Tosh Lupoi", "November 30, 2026", "fired", ""),
    "Colorado State": ("Jim L. Mora", "December 1, 2026", "fired", ""),
    "Michigan": ("Kyle Whittingham", "December 6, 2026", "fired", ""),
    "UL Monroe": ("Bryant Vincent", "December 7, 2026", "resigned", ""),
}
WIKI_NAME = {"UL Monroe": "Louisiana–Monroe"}
MONTHS = {m: i + 1 for i, m in enumerate("January February March April May June July August September October November December".split())}


def iso(d):
    m = re.fullmatch(r"(\w+) (\d+), (\d{4})", d)
    return f"{m.group(3)}-{MONTHS[m.group(1)]:02d}-{int(m.group(2)):02d}"


def strip_refs(t):
    t = re.sub(r"<ref[^>]*?/>", "", t)
    return re.sub(r"<ref.*?</ref>", "", t, flags=re.S)


def unlink(s):
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", s)
    return re.sub(r"\{\{[^}]*\}\}", "", s).strip().lstrip("|").strip()


def change_rows(page, section):
    """Rows of one "Coaching changes" table: lists of cell texts."""
    t = strip_refs(rd(page))
    t = t[t.index("==Coaching changes=="):]
    t = t[t.index(f"==={section}==="):].split("\n|}")[0]
    rows = []
    for r in t.split("\n|-")[1:]:
        cells = [unlink(c) for c in re.split(r"\n\||\|\|", "\n" + r.strip()) if c.strip()]
        if cells and not cells[0].startswith("!"):
            rows.append(cells)
    return rows


# every hand-written entry must be in the 2026 page
rows26 = change_rows("wiki-season-2026.txt", "Preseason and in-season") + change_rows("wiki-season-2026.txt", "End of season")
schools26 = {r[0] for r in rows26}
for team, (coach, when, why, interim) in CHANGED.items():
    w = WIKI_NAME.get(team, team)
    hit = [r for r in rows26 if r[0] == w and r[1].split(" (")[0] == coach and r[2].strip() == when]
    if not hit:
        sys.exit(f"{team}: {coach}, {when} is not a row of the 2026 season page's tables")
    for name in re.findall(r"[A-Z][\w.'-]+(?: [A-Z][\w.'-]+)+", interim):
        if not any(r[0] == w and name in " ".join(r) for r in rows26):
            sys.exit(f"{team}: interim {name} is not in the 2026 season page's tables")
left = {WIKI_NAME.get(t, t) for t in CHANGED}
if schools26 - left:
    sys.exit(f"in the 2026 tables but not written above: {sorted(schools26 - left)}")

# Wikipedia's list of current coaches: team -> (coach, first season)
wiki = {}
names = sorted((t["team"] for t in teams.values()), key=len, reverse=True)
ALIAS = {"Hawai{{okina}}i Rainbow Warriors": "Hawai'i", "Miami RedHawks": "Miami (OH)", "Miami Hurricanes": "Miami", "UMass Minutemen": "Massachusetts",
         "Louisiana–Monroe Warhawks": "UL Monroe", "San Jose State Spartans": "San José State", "Appalachian State Mountaineers": "App State",
         "FIU Panthers": "Florida International"}
for r in rd("wiki-current-coaches.txt").split("\n|-"):
    m = re.search(r"\|\s*\[\[([^|\]]+ football)\|([^\]]+)\]\]\s*\n\|\s*(.*?)\n\|[^\n]*?\[\[(\d{4}) [^|]*\|(\d{4})\]\]", r, re.S)
    if not m:
        continue
    sn = re.search(r"\{\{sortname\|([^|}]+)\|([^|}]+)", m.group(3))
    team = ALIAS.get(m.group(2)) or next((x for x in names if m.group(2).startswith(x + " ")), None)
    if team is None or team in wiki:
        sys.exit(f"Wikipedia's list: cannot place {m.group(2)}")
    wiki[team] = (f"{sn.group(1)} {sn.group(2)}" if sn else unlink(m.group(3)), m.group(5))
if set(wiki) != {t["team"] for t in teams.values()}:
    sys.exit("Wikipedia's list does not hold the same 138 teams")

espn = {}
for p in glob.glob(os.path.join(raw, "espn-coach-*-*.json")):
    d = json.load(open(p, encoding="utf-8"))
    espn[re.search(r"coach-(\d+)-", p).group(1)] = f"{d['firstName']} {d['lastName']}"

# who took a job for 2026, from the 2025 page: {coach: date}
took = {}
for r in change_rows("wiki-season-2025.txt", "End of season"):
    if len(r) > 4 and "(interim" not in r[4]:
        took[r[4].strip()] = "2025-12-31"
    elif len(r) > 4:      # Northern Illinois: an interim who then coached the whole 2026 season
        took[r[4].split(" (")[0].strip()] = "2025-12-31"
for r in change_rows("wiki-season-2025.txt", "Preseason and in-season"):
    if "(interim" not in r[-1] and r[-1].strip():
        took.setdefault(r[-1].strip(), iso(r[2].strip()))


def standings(year):
    out = {}

    def walk(node):
        for ch in node.get("children", []):
            walk(ch)
        for e in (node.get("standings") or {}).get("entries", []):
            out[e["team"]["id"]] = {s.get("type"): s.get("summary") for s in e["stats"]}.get("total")
    walk(json.load(open(os.path.join(raw, f"espn-standings-{year}.json"), encoding="utf-8")))
    return out


r24, r25 = standings(2024), standings(2025)
last = {}
for g in games:
    if not g["title_game"]:
        for k in ("home_id", "away_id"):
            last[g[k]] = max(last.get(g[k], ""), g["date"])
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
rows = []
for tid, t in sorted(teams.items(), key=lambda kv: kv[1]["team"].lower()):
    name = t["team"]
    if name in CHANGED:
        coach, when, why, interim = CHANGED[name]
        note = ""
        if why == "interim all season":
            note = "interim head coach for the whole season"
        elif iso(when) < last[tid]:
            day = when.split(",")[0]
            note = f"{why} {day}; {interim} finished the season"
        new = took.get(coach, "") >= "2025-11-30"
    else:
        coach = espn.get(tid)
        if coach is None or norm(coach) != norm(wiki[name][0]):
            sys.exit(f"{name}: ESPN says {coach}, Wikipedia's list says {wiki[name][0]}, and the team is in no 2026 change table")
        note = ""
        new = wiki[name][1] == "2026" or took.get(wiki[name][0], "") >= "2025-11-30"
        if (wiki[name][1] == "2026") != new:
            print(f"note: {name}, {coach}: Wikipedia's list gives first season {wiki[name][1]}; the 2025 page has him taking the job on {took.get(wiki[name][0])}: counted as new in 2026")
    rows.append({"espn_id": tid, "team": name, "coach": coach, "new_in_2026": "yes" if new else "no", "note": note,
                 "record_2025": r25.get(tid, "FCS"), "record_2024": r24.get(tid, "FCS")})
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, "coaches.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(f"{len(rows)} teams; {sum(r['new_in_2026'] == 'yes' for r in rows)} head coaches new in 2026; {sum(bool(r['note']) for r in rows)} with a note")
for r in rows:
    if r["note"] or r["team"] in CHANGED:
        print(f"  {r['team']}: {r['coach']} ({'new' if r['new_in_2026'] == 'yes' else 'not new'}) {r['note']}")
print("new in 2026:", ", ".join(f"{r['coach']} ({r['team']})" for r in rows if r["new_in_2026"] == "yes"))
