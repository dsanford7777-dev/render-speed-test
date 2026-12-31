#!/usr/bin/env python3
"""Write the data pack every AI is given in the playoff bracket experiment: one text file, facts only.

Usage: python3 experiments/cfp/build_pack.py experiments/cfp/season-2026

Reads games.csv, teams.csv, rankings.json and format.json from that folder and writes data-pack.md there.
Nothing in the pack is an opinion: it is the results, the standings, the two final rankings and the playoff's rules.
"""
import csv, json, os, sys
from collections import defaultdict
from datetime import date

folder = sys.argv[1]
if os.path.isfile(os.path.join(folder, "players.csv")):     # a Heisman season folder: its two packs are built by heisman.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import heisman
    heisman.write_packs(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "coaches.csv")):     # the coach-of-the-year folder: its two packs are built by coach.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import coach
    coach.write_packs(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "full.json")):     # the full-data pack (no rankings, more data): build_pack_full.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_pack_full
    build_pack_full.write(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "easywins.json")):     # the season with every easy win erased: build_pack_easywins.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_pack_easywins
    build_pack_easywins.write(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "norank.json")):     # the no-rankings pack: build_pack_norank.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_pack_norank
    build_pack_norank.write(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "hires.json")):     # the coaching hires experiment: its sheet is built by hires.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import hires
    hires.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "takeover.json")):    # the AI takeover: what both players are told, printed by ../takeover.py
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    import takeover
    takeover.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "virus.json")):       # the virus town: its rules are printed by virus.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import virus
    virus.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "game.json")):        # grading a real game: its questions are printed by gamegrade.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import gamegrade
    gamegrade.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "champs.json")):      # every champion until 2100: its questions are printed by champs.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import champs
    champs.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "ambulance.json")):   # San Francisco's ambulances: the questions are printed by ambulance.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import ambulance
    ambulance.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "crime.json")):       # twenty years to end crime: the rules are printed by crime.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import crime
    crime.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "island.json")):      # four systems on one island: the rules are printed by island.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import island
    island.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "relegation.json")):  # NFL relegation: its questions are printed by relegation.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import relegation
    relegation.write_pack(folder)
    sys.exit()
if os.path.isfile(os.path.join(folder, "zombies.json")):     # the zombie game: its rules sheet is printed by zombies.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import zombies
    zombies.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "careers.json")):     # careers for two kids: its brief is printed by careers.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import careers
    careers.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "grocery.json")):     # 30 days of food for a family of four: its brief is printed by grocery.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import grocery
    grocery.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "house.json")):       # the $100,000 house: its brief is printed by house.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import house
    house.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "hideout.json")):     # the survival tournament: its rules sheet is printed by hideout.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import hideout
    hideout.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "uniforms.json")):    # the iconic-uniform experiment: its questions are printed by uniforms.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import uniforms
    uniforms.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "alltime.json")):     # the all-time four-team playoff: its sheet is built by alltime.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import alltime
    alltime.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "quarterbacks.csv")):     # the quarterback tier list: its table is printed by qbtiers.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import qbtiers
    qbtiers.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "legends.csv")):     # the greatest coach: its table is printed by greatcoach.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import greatcoach
    greatcoach.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "offers.json")):     # the signing offer episode: its questions are printed by offer.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import offer
    offer.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "offenses.json")):     # the dream offenses: its questions are printed by dreamoff.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import dreamoff
    dreamoff.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "electrifying.csv")):     # the most electrifying player bracket: its table is printed by electric.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import electric
    electric.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "movies.json")):    # the movie futures: their sheet is printed by movies.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import movies
    movies.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "flips.json")):     # the recruiting flips: their sheet is printed by flips.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import flips
    flips.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "races.json")):     # the Heisman re-vote: its sheet is printed by heisrob.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import heisrob
    heisrob.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "seasons.csv")):     # the most-dominant-season ranking: its tables are printed by dominant.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import dominant
    dominant.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "mascots.json")):     # the dumbest-mascot experiment: its lists are printed by mascots.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import mascots
    mascots.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "stories.json")):     # the story-of-2026 experiment: its fact sheet is built by story.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import story
    story.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "crossing.json")):     # the Washington's Crossing experiment: its question sheet is built by crossing.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import crossing
    crossing.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "evidence.json")):     # the Christmas experiment: its evidence sheet is built by christmas.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import christmas
    christmas.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "country.json")):     # the country-building experiment: the country is written out by country.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import country
    country.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "swap.json")):     # the conference-swap folder: its pack is built by swap.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import swap
    swap.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "conference.json")):     # the toughest-conference folder: its pack is built by conference.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import conference
    conference.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "bowls.json")):     # the bowl-picks folder: its pack is built by bowls.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import bowls
    bowls.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "dream.json")):     # the college v NFL dream matchup: its pack is built by dream.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import dream
    dream.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "undefeated.json")):     # eight undefeated champions: its pack is built by undefeated.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import undefeated
    undefeated.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "fiesta.json")):     # the Fiesta Bowl coached by AIs: its pack is built by fiesta.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import fiesta
    fiesta.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "street.json")):     # the blackout street: its pack is the rules each house reads
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    import blackout_street
    blackout_street.write_pack(folder)
    sys.exit(0)
if os.path.isfile(os.path.join(folder, "draft.json")):     # the football draft folder: its pool pack is built by draft.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import draft
    draft.write_pack(folder)
    sys.exit(0)
games = list(csv.DictReader(open(os.path.join(folder, "games.csv"), encoding="utf-8")))
teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(folder, "teams.csv"), encoding="utf-8"))}
rank = json.load(open(os.path.join(folder, "rankings.json"), encoding="utf-8"))
fmt = json.load(open(os.path.join(folder, "format.json"), encoding="utf-8"))
cfp = {t["team"]: t for t in rank["cfp_top25"]["teams"]}
ap = {t["team"]: t for t in rank["ap_top25"]["teams"]}
seeds = rank["cfp_seeds"]["teams"]
short = fmt["conference_short"]
by_name = {t["team"]: t for t in teams.values()}

def rec(t):
    return f"{t['wins']}-{t['losses']}"

def tag(name, tid):
    """Opponent with its final record and, if ranked, its final committee rank."""
    t = teams.get(tid)
    if not t:
        return f"{name} (FCS)"
    r = f", No. {cfp[name]['rank']}" if name in cfp else ""
    return f"{name} ({rec(t)}{r})"

def day(iso):
    d = date.fromisoformat(iso)
    return d.strftime("%b ") + str(d.day)

lines = defaultdict(list); pts = defaultdict(lambda: [0, 0])
for g in games:
    hs, as_ = int(g["home_score"]), int(g["away_score"])
    ot = f" ({g['overtime']})" if g["overtime"] else ""
    title = f" [{g['title_game']}]" if g["title_game"] else ""
    for me, opp, ms, os_, where in ((g["home_id"], (g["away"], g["away_id"]), hs, as_, "neutral" if g["neutral_site"] == "1" else "home"),
                                    (g["away_id"], (g["home"], g["home_id"]), as_, hs, "neutral" if g["neutral_site"] == "1" else "away")):
        if me in teams:
            pts[me][0] += ms; pts[me][1] += os_
            lines[me].append(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {tag(*opp)}{title}")

out = []
A = out.append
A("# 2026 college football season: the complete record")
A("")
A(f"Every game involving a Football Bowl Subdivision (FBS) team in the 2026 season, through the conference championship games "
  f"of December 4 and 5, 2026: {len(games)} games, {len(teams)} FBS teams. Only Army vs Navy (December 12) is still to be played. "
  "Records and scores are final. \"FCS\" marks an opponent from the lower subdivision.")
A("")
A("## 1. How the real 2026 playoff field is chosen")
for r in fmt["rules"]:
    A(f"- {r}")
A("")
A("## 2. Conference championship games")
for g in games:
    if g["title_game"]:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        w, l, ws, ls = (g["home"], g["away"], hs, as_) if hs > as_ else (g["away"], g["home"], as_, hs)
        ot = f" ({g['overtime']})" if g["overtime"] else ""
        A(f"- {g['title_game'].replace('Edward Jones ', '')}: {w} {ws}, {l} {ls}{ot}")
A("- Notre Dame and UConn are independents and play in no conference.")
A("")
A("## 3. What the real selection committee decided (announced December 6, 2026)")
A("Final committee ranking, with each team's rank the week before in brackets:")
for t in rank["cfp_top25"]["teams"]:
    prev = t["previous_rank"]
    A(f"{t['rank']}. {t['team']} {t['record']} ({short[by_name[t['team']]['conference']]}) [{'unranked' if not prev else prev}]")
A("")
A("The committee's 12-team field and seeds:")
for t in seeds:
    how = fmt["how_qualified"][t["team"]]
    A(f"{t['rank']}. {t['team']} {t['record']} ({short[by_name[t['team']]['conference']]}): {how}")
A("")
for r in fmt["real_bracket_notes"]:
    A(f"- {r}")
A("")
A("Final Associated Press poll (media voters, December 6, 2026), for comparison:")
A("; ".join(f"{t['rank']}. {t['team']} {t['record']}" for t in rank["ap_top25"]["teams"]))
A("")
A("## 4. Every FBS team, every game")
A("Each line: date, win or loss, the team's score first, where it was played (home, away or neutral site), the opponent with "
  "its final record and, where it has one, its final committee rank. Conference records leave out title games.")
order = fmt["conference_order"]
for conf in order:
    members = sorted((t for t in teams.values() if t["conference"] == conf), key=lambda t: (-int(t["wins"]), int(t["losses"]), t["team"]))
    A("")
    A(f"### {conf} ({len(members)} teams)")
    for t in members:
        tid = t["espn_id"]; name = t["team"]
        extra = []
        if name in cfp: extra.append(f"committee No. {cfp[name]['rank']}")
        if name in ap: extra.append(f"AP No. {ap[name]['rank']}")
        cr = "" if conf == "FBS Independents" else f", conference {t['conf_wins']}-{t['conf_losses']}"
        A("")
        A(f"{name}: {rec(t)}{cr}, points {pts[tid][0]}-{pts[tid][1]}" + (", " + ", ".join(extra) if extra else ""))
        out.extend(lines[tid])
        if len(lines[tid]) != int(t["wins"]) + int(t["losses"]):
            sys.exit(f"{name}: game lines do not add up to its record")
if set(order) != {t["conference"] for t in teams.values()}:
    sys.exit("conference_order does not cover every conference")
text = "\n".join(out) + "\n"
open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
print(f"data-pack.md: {len(text):,} characters, {len(out):,} lines")
