#!/usr/bin/env python3
"""Write the EASY-WINS-ERASED data pack: the 2026 season with every win over a team without a winning record (and every
win over an FCS team) deleted. Every loss stays. No ranking of any kind. See README-easywins.md.

Usage: python3 experiments/cfp/build_pack.py experiments/cfp/season-2026-easywins     (build_pack.py hands over to this file)

"Winning record" = more wins than losses in teams.csv (through the title games of Dec 4 and 5, 2026). Only those teams are
listed. A team without one appears only as the opponent in somebody's loss, with no record, because its own list of losses
would give the erased wins away. Every printed record is counted from the games that are left. Never opens rankings.json.
"""
import csv, json, os, sys
from collections import defaultdict
from datetime import date


def load(folder):
    cfg = json.load(open(os.path.join(folder, "easywins.json"), encoding="utf-8"))
    src = os.path.join(os.path.dirname(os.path.abspath(folder)), cfg["source"])
    rd = lambda f: list(csv.DictReader(open(os.path.join(src, f), encoding="utf-8")))
    return cfg, rd("games.csv"), {t["espn_id"]: t for t in rd("teams.csv")}


def erase(games, teams):
    """team id -> the rows that are left: (opponent id, opponent name, my points, their points, where, the game)."""
    good = {i for i, t in teams.items() if int(t["wins"]) > int(t["losses"])}
    full, kept = defaultdict(lambda: [0, 0]), defaultdict(list)
    for g in games:
        hs, as_, neutral = int(g["home_score"]), int(g["away_score"]), g["neutral_site"] == "1"
        for me, opp, name, mine, theirs, where in ((g["home_id"], g["away_id"], g["away"], hs, as_, "home"),
                                                    (g["away_id"], g["home_id"], g["home"], as_, hs, "away")):
            if me not in teams:
                continue
            full[me][0 if mine > theirs else 1] += 1
            if me in good and (mine < theirs or opp in good):
                kept[me].append((opp, name, mine, theirs, "neutral" if neutral else where, g))
    for i, t in teams.items():
        if full[i] != [int(t["wins"]), int(t["losses"])]:
            sys.exit(f"{t['team']}: game lines do not add up to its record")
    return good, kept


def build(folder):
    cfg, games, teams = load(folder)
    good, kept = erase(games, teams)
    left = {i: (sum(r[2] > r[3] for r in kept[i]), sum(r[2] < r[3] for r in kept[i])) for i in good}
    rec = lambda i: "%d-%d" % left[i]
    day = lambda iso: date.fromisoformat(iso).strftime("%b ") + str(date.fromisoformat(iso).day)
    title = lambda g: g["title_game"].replace("Edward Jones ", "")
    out = ["# 2026 college football season: every easy win erased, no rankings", "",
           "The 2026 season through the conference championship games of December 4 and 5, 2026, with one rule applied to every team: "
           "a win over a team that did not finish with a winning record (more wins than losses) is deleted, and so is every win over a "
           "team from the lower subdivision (FCS). Every loss stays, whoever it was against. Scores are final. This record holds no "
           "ranking, poll or rating of any kind.", "",
           "## 1. How the real 2026 playoff field is chosen"]
    out += [f"- {r}" for r in cfg["rules"]]
    out += ["", "## 2. Conference championship games"]
    for g in games:
        if g["title_game"]:
            hs, as_ = int(g["home_score"]), int(g["away_score"])
            w, l = (g["home"], g["away"]) if hs > as_ else (g["away"], g["home"])
            easy = (g["away_id"] if hs > as_ else g["home_id"]) not in good
            note = f". The title stands, but the win is not in section 3: {l} did not finish with a winning record" if easy else ""
            out.append(f"- {title(g)}: {w} {max(hs, as_)}, {l} {min(hs, as_)}" + (f" ({g['overtime']})" if g["overtime"] else "") + note)
    out += ["- Notre Dame and UConn are independents and play in no conference.", "",
            "## 3. Every team with a winning record, and the games that are left",
            f"{len(good)} FBS teams finished with a winning record. Conferences are in alphabetical order, and so are the teams inside each one. "
            "Under each team is every game it has left: every win over another team on this list, and every loss. The record beside a "
            "team, and beside each opponent, is counted from the games that are left, not from the full season. An opponent marked "
            "\"no winning record\" is not on this list.",
            "Each game line: date, win or loss, the team's score first, where it was played, and the opponent."]
    for conf in sorted({teams[i]["conference"] for i in good}, key=str.lower):
        members = sorted((i for i in good if teams[i]["conference"] == conf), key=lambda i: teams[i]["team"])
        out += ["", f"### {conf} ({len(members)} teams on this list)"]
        for i in members:
            out += ["", f"{teams[i]['team']}: {rec(i)}"]
            for oid, oname, ms, os_, where, g in kept[i]:
                ot = f" ({g['overtime']})" if g["overtime"] else ""
                opp = f"{oname} ({rec(oid)})" if oid in good else f"{oname} (no winning record)" if oid in teams else f"{oname} (FCS)"
                out.append(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {opp}" + (f" [{title(g)}]" if g["title_game"] else ""))
    return "\n".join(out) + "\n"


def write(folder):
    text = build(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md (easy wins erased): {len(text):,} characters, {text.count(chr(10)):,} lines")


if __name__ == "__main__":
    write(sys.argv[1])
