#!/usr/bin/env python3
"""Second-source check of the ten earlier seasons in the full-data pack: every conference title game and every
playoff game in history-games.csv (ESPN) is looked up on Wikipedia's "<year> NCAA Division I FBS football season"
page: the page must name both teams next to the same score, written either as one "45–21" or as the two numbers
in table cells of their own beside the two names. The page's national champion (infobox) must be the winner of
ESPN's playoff final. The 2017 page shows its playoff only through the bracket template
"Template:2018 College Football Playoff", so that template's wikitext is read with it.

Then the 2023 conference records of the Pac-12 and Big 12 teams in history-teams.csv are compared with Wikipedia's
standings templates for those two conferences. ESPN's own 2023 standings give eight of those teams a conference
record that its game list does not (see ESPN_2023_CONFERENCE_SLIPS in extract_history.py); the pack uses the
record the games give, and this check shows Wikipedia has that same record.

Usage: python3 experiments/cfp/check_history_wikipedia.py experiments/cfp/season-2026-full
The wikitext, as downloaded on Dec 10 2026, is in sources/. Exits 1 if a game is not found or a record differs.
"""
import csv, os, re, sys

folder = sys.argv[1]
games = [g for g in csv.DictReader(open(os.path.join(folder, "history-games.csv"), encoding="utf-8"))
         if g["kind"] == "title game" or g["playoff_round"]]
# ESPN's name -> other ways the Wikipedia pages write it
alias = {"Miami": ["Miami (FL)", "Miami"], "Hawai'i": ["Hawaii", "Hawaiʻi"], "San José State": ["San Jose State"], "UL Monroe": ["Louisiana–Monroe"],
         "Massachusetts": ["UMass"], "Pittsburgh": ["Pitt", "Pittsburgh"], "App State": ["Appalachian State"], "Miami (OH)": ["Miami (OH)", "Miami (Ohio)", "Miami RedHawks"],
         "UTSA": ["UTSA", "Texas–San Antonio"], "UCF": ["UCF", "Central Florida"], "Southern Miss": ["Southern Miss", "Southern Mississippi"],
         "Florida International": ["FIU", "Florida International"], "Middle Tennessee": ["Middle Tennessee"], "USC": ["USC", "Southern California"],
         "Ole Miss": ["Ole Miss", "Mississippi"], "Louisiana": ["Louisiana", "Louisiana–Lafayette"], "SMU": ["SMU", "Southern Methodist"]}
bad, found, cells = [], 0, 0
for year in sorted({g["season"] for g in games}):
    text = open(os.path.join(folder, "sources", f"{year}-wiki-season.txt"), encoding="utf-8").read()
    extra = os.path.join(folder, "sources", f"{year}-wiki-playoff-template.txt")
    if os.path.isfile(extra):
        text += "\n" + open(extra, encoding="utf-8").read()
    text = text.replace("&nbsp;", " ").replace("&ndash;", "–").replace("−", "–")
    m = re.search(r"^\|\s*champions\s*=\s*\[\[[^|\]]*\|([^\]]+)\]\]", text, re.M)
    final = [g for g in games if g["season"] == year and g["playoff_round"] == "final"]
    if len(final) != 1:
        bad.append(f"{year}: {len(final)} playoff finals in history-games.csv"); continue
    f = final[0]
    champ = f["home"] if int(f["home_score"]) > int(f["away_score"]) else f["away"]
    if not m or m.group(1).strip() not in [champ] + alias.get(champ, []):
        bad.append(f"{year}: Wikipedia's champion is {m.group(1) if m else 'not found'}, ESPN's final was won by {champ}")
    for g in (x for x in games if x["season"] == year):
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        scores = (f"{max(hs, as_)}–{min(hs, as_)}", f"{min(hs, as_)}–{max(hs, as_)}", f"{max(hs, as_)}-{min(hs, as_)}")
        names = [[n] + alias.get(n, []) for n in (g["home"], g["away"])]
        ok = False
        for s in scores:
            for hit in re.finditer(r"(?<!\d)" + re.escape(s) + r"(?!\d)", text):
                near = text[max(0, hit.start() - 900):hit.end() + 500]
                if all(any(re.search(r"(?<![A-Za-z])" + re.escape(n) + r"(?![a-z])", near) for n in side) for side in names):
                    ok = True; break
            if ok:
                break
        if not ok:      # the playoff tables give each score in a table cell of its own, under the team's cell
            cell = lambda n: re.compile(r"\|\s*(?:''')?" + str(n) + r"(?:''')?\s*(?=\||\}\}|$)", re.M)
            name = lambda side: re.compile("|".join(r"(?<![A-Za-z])" + re.escape(n) + r"(?![a-z])" for n in side))
            for hit in name(names[0]).finditer(text):
                near = text[max(0, hit.start() - 400):hit.end() + 400]
                if name(names[1]).search(near) and cell(hs).search(near) and cell(as_).search(near):
                    ok = True; cells += 1; break
        found += ok
        if not ok:
            bad.append(f"{year}: not on the Wikipedia page: {g['kind'] if not g['playoff_round'] else 'playoff ' + g['playoff_round']}: "
                       f"{g['away']} {as_} at {g['home']} {hs}")
# the 2023 conference records of the Pac-12 and Big 12 teams against Wikipedia's standings templates
hist = {t["team"]: t for t in csv.DictReader(open(os.path.join(folder, "history-teams.csv"), encoding="utf-8")) if t["season"] == "2023"}
checked = 0
for conf, name in (("Pac-12 Conference", "pac12"), ("Big 12 Conference", "big12")):
    wiki = open(os.path.join(folder, "sources", f"2023-wiki-{name}-standings.txt"), encoding="utf-8").read()
    rows = re.findall(r"\{\{CFB standings entry\|(?:[a-z-]+=yes\|)*(?:No\. \d+ )?\[\[[^|\]]*\|([^\]]+)\]\]\*? ?\|(?:[a-z-]+=yes\|)*(\d+)\|(\d+)\|(\d+)\|(\d+)\}\}", wiki)
    mine = {t for t, r in hist.items() if r["conference"] == conf}
    if {r[0] for r in rows} != mine:
        bad.append(f"2023 {conf}: teams differ: {sorted({r[0] for r in rows} ^ mine)}")
    for team, cw, cl, w, l in rows:
        h = hist.get(team)
        checked += 1
        if h and (h["conf_wins"], h["conf_losses"], h["wins"], h["losses"]) != (cw, cl, w, l):
            bad.append(f"2023 {team}: Wikipedia {cw}-{cl} in conference, {w}-{l} overall; history-teams.csv "
                       f"{h['conf_wins']}-{h['conf_losses']}, {h['wins']}-{h['losses']}")
print(f"{checked} Pac-12 and Big 12 teams of 2023 compared with Wikipedia's standings (conference and overall record)")
print(f"{len(games)} title and playoff games of 2016 to 2025; {found} found on Wikipedia with the same two teams and score "
      f"({cells} of them as two table cells)")
if bad:
    print("\n".join(bad)); sys.exit(1)
print("history: every conference title game, every playoff game, every national champion and the 2023 Pac-12 and Big 12 records agree with Wikipedia")
