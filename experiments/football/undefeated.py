#!/usr/bin/env python3
"""Eight undefeated national champions, rated against the opponents they really played. Reads files only.

    python3 experiments/football/undefeated.py                         (re)writes data/undefeated-8.json
    python3 experiments/football/undefeated.py --opponents ALL.csv     only once: writes data/undefeated-opponents.csv
                                                                       from James Howell's archive (every team, every season)

What differs from pool.py (which stays as it is): offense and defense are measured against the opponents, not the season.
  offense = points scored per game minus what those opponents allowed on average in their other games
  defense = what those opponents scored on average in their other games minus points allowed per game
Games against lower-division opponents are left out of both numbers. Special teams, staff rating, run share and plays per
game are pool.py's own for the seven teams since 2004. 2001 Miami is not in the pool (ESPN has no team statistics before
2004), so its numbers come from the school's 2001 season statistics (11 games, without the Rose Bowl) by the same formulas.
"""
import csv, html, json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
TEAMS = [("2001 Miami", None), ("2019 LSU", 99), ("2005 Texas", 251), ("2010 Auburn", 2),
         ("2018 Clemson", 228), ("2020 Alabama", 333), ("2013 Florida State", 52), ("2025 Indiana", 84)]
HOWELL = {"2001 Miami": "Miami (Florida)", "2019 LSU": "Louisiana State"}      # name in Howell's archive where it differs
MIAMI = {"head_coach": "Larry Coker", "rush_attempts": 422, "pass_attempts": 340, "stat_games": 11, "third_down_made": 64, "third_down_tries": 149,
         "fg_made": 21, "fg_tried": 26, "punts": 38, "punt_yards": 1503, "punt_returns": 44, "punt_return_yards": 583,
         "source": "https://storage.googleapis.com/hurricanesports-com/2018/04/881a1089-2001fbstats.pdf"}
ALIAS = {"lsu": "louisianastate", "usc": "southerncalifornia", "ucf": "centralflorida", "olemiss": "mississippi", "miami": "miamiflorida",
         "miamifl": "miamiflorida", "miamioh": "miamiohio", "byu": "brighamyoung", "smu": "southernmethodist", "tcu": "texaschristian",
         "ncstate": "northcarolinastate", "pitt": "pittsburgh", "louisianalafayette": "louisiana", "louisianamonroe": "louisianamonroe"}
LOWER = {"Northwestern State", "Chattanooga", "Bethune–Cookman", "Furman", "Indiana State"}


def norm(s):
    return re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", html.unescape(s)).encode("ascii", "ignore").decode().lower())


def key(s):
    return ALIAS.get(norm(s), norm(s))


def schedule(name, espn_id):
    """[(opponent, us, them)] in order: Wikipedia's season page for the seven, the all-time episode's sheet for Miami."""
    if espn_id is None:
        a = json.load(open(os.path.join(HERE, "..", "cfp", "alltime-four", "alltime.json"), encoding="utf-8"))
        return [(g["opponent"], g["us"], g["them"]) for t in a["teams"] if t["name"] == name for g in t["games"]]
    year, out = name[:4], []
    text = open(os.path.join(HERE, "sources", "wikipedia", f"{year}-{espn_id}.txt"), encoding="utf-8").read()
    for m in re.finditer(r"\{\{CFB [Ss]chedule [Ee]ntry(.*?)\n\}\}", text, re.S):
        o = re.search(r"\|\s*opponent\s*=\s*(.+)", m[1])[1]
        link = re.search(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", o)
        s = re.search(r"\|\s*score\s*=\s*(?:\[\[[^\]|]*\|)?\s*(\d+)\s*[–—\-−]\s*(\d+)", m[1])
        if s:
            a, b = int(s[1]), int(s[2])
            out.append((html.unescape(link[1] if link else o).strip(), max(a, b), min(a, b)))      # all eight won every game
    return out


def opponents():
    p = os.path.join(HERE, "data", "undefeated-opponents.csv")
    return {(r["year"], key(r["team"])): r for r in csv.DictReader(open(p, encoding="utf-8"))}


def build():
    pool = {t["key"]: t for t in json.load(open(os.path.join(HERE, "data", "pool.json"), encoding="utf-8"))["teams"]}
    arch, out = opponents(), []
    for name, eid in TEAMS:
        year, games = name[:4], schedule(name, eid)
        me = arch[(year, key(HOWELL.get(name, name[5:])))]
        pf, pa = sum(g[1] for g in games), sum(g[2] for g in games)
        if (len(games), pf, pa) != (int(me["games"]), int(me["pf"]), int(me["pa"])) or int(me["losses"]) or int(me["ties"]):
            sys.exit(f"{name}: schedule gives {len(games)} games {pf}-{pa}, the archive {me}")
        rows, offs, defs = [], [], []
        for opp, us, them in games:
            r = arch.get((year, key(opp)))
            if (r is None) != (opp in LOWER):
                sys.exit(f"{name}: opponent {opp!r} is not found, or is found and listed as lower division")
            if r is None:
                rows.append({"opponent": opp, "record": None, "us": us, "them": them}); continue
            meet = [g for g in games if key(g[0]) == key(opp)]        # take out every meeting with this team
            n = int(r["games"]) - len(meet)
            allowed = (int(r["pa"]) - sum(g[1] for g in meet)) / n
            scored = (int(r["pf"]) - sum(g[2] for g in meet)) / n
            offs.append(us - allowed); defs.append(scored - them)
            rows.append({"opponent": opp, "record": f"{r['wins']}-{r['losses']}", "us": us, "them": them, "opp_allows": round(allowed, 1), "opp_scores": round(scored, 1)})
        if eid is None:
            m = MIAMI
            sp = 0.05 * (100 * m["fg_made"] / m["fg_tried"] - 75) + 0.30 * (m["punt_yards"] / m["punts"] - 42) + 0.13 * (m["punt_return_yards"] / m["punt_returns"] - 9)
            plays = m["rush_attempts"] + m["pass_attempts"]
            share, pace = round(m["rush_attempts"] / plays, 3), round(plays / m["stat_games"], 1)
            staff, coach, third = round(100 * m["third_down_made"] / m["third_down_tries"] - 40, 1), m["head_coach"], (m["third_down_made"], m["third_down_tries"])
            plain = None
        else:
            t = pool[name]
            sp, staff = t["units"]["special"]["rating"], t["units"]["staff"]["rating"]
            share, pace, coach = t["units"]["staff"]["run_share"], t["units"]["staff"]["plays_per_game"], t["head_coach"]
            third = (t["real"]["third_down_made"], t["real"]["third_down_tries"])
            plain = {"offense": t["units"]["offense"]["rating"], "defense": t["units"]["defense"]["rating"]}
        o, d = round(sum(offs) / len(offs), 1), round(sum(defs) / len(defs), 1)
        opp_w = sum(int(r["record"].split("-")[0]) for r in rows if r["record"]); opp_l = sum(int(r["record"].split("-")[1]) for r in rows if r["record"])
        out.append({"name": name, "head_coach": coach, "wins": len(games), "points_for": pf, "points_against": pa, "opponents_record": f"{opp_w}-{opp_l}",
                    "third_down": list(third), "ratings_against_season_average": plain, "games": rows,
                    "sim": {"name": name, "offense": {"label": f"{name} offense", "rating": o, "run_share": share}, "defense": {"label": f"{name} defense", "rating": d},
                            "special": {"label": f"{name} special teams", "rating": round(sp, 1)},
                            "staff": {"label": f"{name} staff ({coach})", "rating": staff, "run_share": share, "plays_per_game": pace}}})
    return {"what": "Eight undefeated national champions, rated against their opponents. Built by undefeated.py.", "miami_statistics": MIAMI, "teams": out}


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--opponents":
        years = {n[:4] for n, _ in TEAMS}
        rows = [r for r in csv.DictReader(open(sys.argv[2], encoding="utf-8")) if r["year"] in years]
        with open(os.path.join(HERE, "data", "undefeated-opponents.csv"), "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, rows[0].keys(), lineterminator="\n"); w.writeheader(); w.writerows(rows)
        print(f"{len(rows)} team seasons")
    d = build()
    json.dump(d, open(os.path.join(HERE, "data", "undefeated-8.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for t in d["teams"]:
        s = t["sim"]
        print(f"{t['name']:19} {t['wins']}-0 {t['points_for']}-{t['points_against']} opp {t['opponents_record']:7} OFF {s['offense']['rating']:+} DEF {s['defense']['rating']:+} ST {s['special']['rating']:+} STAFF {s['staff']['rating']:+} share {s['staff']['run_share']} pace {s['staff']['plays_per_game']} plain {t['ratings_against_season_average']}")
