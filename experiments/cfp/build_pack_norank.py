#!/usr/bin/env python3
"""Write the NO-RANKINGS data pack for the playoff bracket experiment: the same 901 games as season-2026, with every
ranking taken out (no committee ranking, no poll, no real bracket, no rank beside an opponent) and, in their place,
numbers added up from the games themselves: each team's schedule strength and how every conference did against the
others. Nothing in the pack is an opinion or a rating: every number is a count of wins and losses.

Usage: python3 experiments/cfp/build_pack.py experiments/cfp/season-2026-norank     (build_pack.py hands over to this file)

Reads norank.json in that folder; games.csv, teams.csv and format.json come from the folder it names as "source".
Never opens rankings.json. Stops if a ranking word gets into the pack.

BLIND variant (norank.json holds "blind": {"seed": N}, folder season-2026-blind): the same pack with every FBS team
written as a code ("Team 101" to "Team 238"), every conference as a code ("Conference A" to "Conference J"; the two
independents stay "Independents") and every FCS opponent as "FCS team". The codes are drawn at random from the seed;
the key is written to blind-key.json in the folder, which no model is shown. The rules in that norank.json use
{power}, {g6}, {nd} and {uconn} for the codes. Stops if any real team or conference name is left in the text.
"""
import csv, json, os, re, sys
from collections import defaultdict
from datetime import date


def pct(w, l):
    return f"{w / (w + l):.3f}".lstrip("0") if w + l else "n/a"


def wl(p):
    return f"{p[0]}-{p[1]}"


def build(folder):
    cfg = json.load(open(os.path.join(folder, "norank.json"), encoding="utf-8"))
    src = os.path.join(os.path.dirname(os.path.abspath(folder)), cfg["source"])
    games = list(csv.DictReader(open(os.path.join(src, "games.csv"), encoding="utf-8")))
    teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    power, g6 = set(cfg["power_conferences"]), set(cfg["group_of_six"])
    conf_of = {tid: t["conference"] for tid, t in teams.items()}
    if power | g6 | {"FBS Independents"} != set(conf_of.values()):
        sys.exit("norank.json: the conference lists do not cover every conference")
    rec = lambda t: f"{t['wins']}-{t['losses']}"
    blind = cfg.get("blind")
    tname = {tid: t["team"] for tid, t in teams.items()}          # the name the pack prints for each FBS team
    cname = {c: c for c in set(conf_of.values())}                  # ... and for each conference (heading)
    cshort = dict(short)                                             # ... and its short name
    if blind:
        import random
        rng = random.Random(blind["seed"])
        ids = sorted(teams, key=lambda i: teams[i]["team"])
        codes = [f"Team {n}" for n in range(101, 101 + len(ids))]
        rng.shuffle(codes)
        tname = dict(zip(ids, codes))
        confs = sorted(c for c in set(conf_of.values()) if c != "FBS Independents")
        letters = [f"Conference {chr(65 + i)}" for i in range(len(confs))]
        rng.shuffle(letters)
        cname = dict(zip(confs, letters)); cname["FBS Independents"] = "Independents"
        cshort = {c: cname[c] for c in confs}; cshort["FBS Independents"] = "independent"
        by_name = {t["team"]: tid for tid, t in teams.items()}
        fill = {"power": ", ".join(sorted(cname[c] for c in power)), "g6": ", ".join(sorted(cname[c] for c in g6)),
                "nd": tname[by_name["Notre Dame"]], "uconn": tname[by_name["UConn"]]}
        cfg["rules"] = [r.format(**fill) for r in cfg["rules"]]
        json.dump({"what": "Key to the blind pack's codes. Never shown to a model.", "seed": blind["seed"],
                   "teams": {tname[i]: teams[i]["team"] for i in ids}, "conferences": {cname[c]: c for c in confs}},
                  open(os.path.join(folder, "blind-key.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    title_name = lambda g: f"{cshort[conf_of[g['home_id']]]} Championship" if blind else g["title_game"].replace("Edward Jones ", "")
    W = {tid: int(t["wins"]) for tid, t in teams.items()}
    L = {tid: int(t["losses"]) for tid, t in teams.items()}

    def day(iso):
        d = date.fromisoformat(iso)
        return d.strftime("%b ") + str(d.day)

    # one row per team per game: (opponent id, opponent name, my points, their points, where, the game)
    rows = defaultdict(list)
    for g in games:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        neutral = g["neutral_site"] == "1"
        if g["home_id"] in teams:
            rows[g["home_id"]].append((g["away_id"], g["away"], hs, as_, "neutral" if neutral else "home", g))
        if g["away_id"] in teams:
            rows[g["away_id"]].append((g["home_id"], g["home"], as_, hs, "neutral" if neutral else "away", g))
    h2h = defaultdict(lambda: [0, 0])            # (team, opponent) -> the team's wins and losses against that opponent
    for tid, rs in rows.items():
        for oid, _, ms, os_, _, _ in rs:
            h2h[(tid, oid)][0 if ms > os_ else 1] += 1
    for tid in teams:
        if sum(m > o for _, _, m, o, _, _ in rows[tid]) != W[tid] or sum(m < o for _, _, m, o, _, _ in rows[tid]) != L[tid]:
            sys.exit(f"{teams[tid]['team']}: game lines do not add up to its record")

    def opp_record(tid):
        """Combined final record of the team's FBS opponents (one count per game played), leaving out their games against it."""
        w = l = 0
        for oid, *_ in rows[tid]:
            if oid in teams:
                w += W[oid] - h2h[(oid, tid)][0]; l += L[oid] - h2h[(oid, tid)][1]
        return w, l

    def opp_opp_record(tid):
        w = l = 0
        for oid, *_ in rows[tid]:
            if oid in teams:
                a, b = opp_record(oid); w += a; l += b
        return w, l

    def split(tid, test):
        w = sum(1 for r in rows[tid] if test(r) and r[2] > r[3]); l = sum(1 for r in rows[tid] if test(r) and r[2] < r[3])
        return w, l

    out = []
    A = out.append
    A("# 2026 college football season: the complete record, with no rankings" + (", every name replaced by a code" if blind else ""))
    A("")
    A(f"Every game involving a Football Bowl Subdivision (FBS) team in the 2026 season, through the conference championship games "
      f"of December 4 and 5, 2026: {len(games)} games, {len(teams)} FBS teams. "
      + ("Only one game between two FBS teams (December 12) is still to be played. " if blind else "Only Army vs Navy (December 12) is still to be played. ")
      + "Records and scores are final. \"FCS\" marks an opponent from the lower subdivision. This record holds no ranking, poll or "
      "rating of any kind: every number in it is a score or a count of wins and losses added up from these games."
      + (" Every FBS team's name is replaced by a code (\"Team 101\" and so on), every conference's name by a code (\"Conference A\" "
         "and so on), and every FCS opponent is written only as \"FCS team\". The codes were drawn at random and say nothing about the teams." if blind else ""))
    A("")
    A("## 1. How the real 2026 playoff field is chosen")
    for r in cfg["rules"]:
        A(f"- {r}")
    A("")
    A("## 2. Conference championship games")
    for g in games:
        if g["title_game"]:
            hs, as_ = int(g["home_score"]), int(g["away_score"])
            w, l, ws, ls = (g["home"], g["away"], hs, as_) if hs > as_ else (g["away"], g["home"], as_, hs)
            ot = f" ({g['overtime']})" if g["overtime"] else ""
            w, l = (tname[g["home_id"]], tname[g["away_id"]]) if hs > as_ else (tname[g["away_id"]], tname[g["home_id"]])
            A(f"- {title_name(g)}: {w} {ws}, {l} {ls}{ot}")
    A(f"- {fill['nd']} and {fill['uconn']} are independents and play in no conference." if blind else "- Notre Dame and UConn are independents and play in no conference.")
    A("")
    A("## 3. How the conferences did against each other")
    if blind:
        A(f"Games between teams of different conferences only (wins-losses). \"Power four\" means {fill['power']}; "
          f"\"Group of Six\" means {fill['g6']}. Conferences are in alphabetical order of their codes.")
    else:
        A("Games between teams of different conferences only (wins-losses). \"Power four\" means the ACC, Big Ten, Big 12 and SEC; "
          "\"Group of Six\" means the American, Conference USA, MAC, Mountain West, Pac-12 and Sun Belt. Conferences are in alphabetical order.")
    order = sorted(set(conf_of.values()), key=lambda c: ("~" if blind and c == "FBS Independents" else cshort[c].lower()))
    grid = defaultdict(lambda: [0, 0])           # (conference, other conference or "FCS") -> wins, losses
    for tid, rs in rows.items():
        for oid, _, ms, os_, _, _ in rs:
            other = conf_of.get(oid, "FCS")
            if other != conf_of[tid]:
                grid[(conf_of[tid], other)][0 if ms > os_ else 1] += 1
    for c in order:
        def tot(group):
            return [sum(grid[(c, o)][i] for o in group if o != c and (c, o) in grid) for i in (0, 1)]
        fbs = tot(set(order))
        parts = [f"against all FBS teams outside it {wl(fbs)}", f"against power-four teams {wl(tot(power))}",
                 f"against Group of Six teams {wl(tot(g6))}", f"against independents {wl(tot({'FBS Independents'}))}",
                 f"against FCS teams {wl(grid[(c, 'FCS')]) if (c, 'FCS') in grid else '0-0'}"]
        indep = f"Independents ({fill['nd']}, {fill['uconn']})" if blind else "Independents (Notre Dame, UConn)"
        A(f"- {cshort[c] if c != 'FBS Independents' else indep} ({sum(1 for t in conf_of.values() if t == c)} teams): " + "; ".join(parts))
        pairs = [f"{cshort[o] if o != 'FBS Independents' else 'independents'} {wl(grid[(c, o)])}" for o in order if o != c and (c, o) in grid]
        A(f"  By opponent's conference: " + ", ".join(pairs))
    A("")
    A("## 4. Every FBS team, every game")
    A(("Conferences are in alphabetical order of their codes" if blind else "Conferences are in alphabetical order") + "; inside a conference, teams are in order of wins. Conference records leave out title games. "
      "Under each team's name is a schedule line, counted from the games in this record:")
    A("- \"opponents\": the combined final records of its FBS opponents (one count for each game played), leaving out their games against this team, and that as a share of games won;")
    A("- \"opponents' opponents\": the same count one step further out;")
    A("- its record against FBS teams that finished with more wins than losses, against the other FBS teams, and against FCS teams;")
    A("- its record at home, away and at neutral sites.")
    A("Each game line: date, win or loss, the team's score first, where it was played, and the opponent with its final record.")
    for conf in order:
        members = sorted((t for t in teams.values() if t["conference"] == conf), key=lambda t: (-int(t["wins"]), int(t["losses"]), tname[t["espn_id"]]))
        A("")
        A(f"### {cname[conf]} ({len(members)} teams)")
        for t in members:
            tid, name = t["espn_id"], tname[t["espn_id"]]
            pf, pa = sum(r[2] for r in rows[tid]), sum(r[3] for r in rows[tid])
            cr = "" if conf == "FBS Independents" else f", conference {t['conf_wins']}-{t['conf_losses']}"
            o, oo = opp_record(tid), opp_opp_record(tid)
            win = split(tid, lambda r: r[0] in teams and W[r[0]] > L[r[0]])
            rest = split(tid, lambda r: r[0] in teams and W[r[0]] <= L[r[0]])
            fcs = split(tid, lambda r: r[0] not in teams)
            A("")
            A(f"{name}: {rec(t)}{cr}, points {pf}-{pa}")
            A(f"  schedule: opponents {wl(o)} ({pct(*o)}); opponents' opponents {wl(oo)} ({pct(*oo)}); against winning FBS teams {wl(win)}, "
              f"other FBS teams {wl(rest)}, FCS {wl(fcs)}; home {wl(split(tid, lambda r: r[4] == 'home'))}, "
              f"away {wl(split(tid, lambda r: r[4] == 'away'))}, neutral {wl(split(tid, lambda r: r[4] == 'neutral'))}")
            if win[0] + win[1] + rest[0] + rest[1] + fcs[0] + fcs[1] != W[tid] + L[tid]:
                sys.exit(f"{name}: the schedule line does not add up to its record")
            for oid, oname, ms, os_, where, g in rows[tid]:
                ot = f" ({g['overtime']})" if g["overtime"] else ""
                title = f" [{title_name(g)}]" if g["title_game"] else ""
                opp = f"{tname[oid]} ({rec(teams[oid])})" if oid in teams else f"{'FCS team' if blind else oname} (FCS)"
                A(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {opp}{title}")
    text = "\n".join(out) + "\n"
    leak = re.search(r"No\. ?\d|\bAP\b|top 25|ranked No|unranked|\bpoll\b(?! or)|committee No", text.replace("any poll, or the field", ""))
    if leak:
        sys.exit(f"a ranking word got into the pack: {leak.group(0)!r}")
    if blind:
        fcs = {g[s] for g in games for s, i in (("home", "home_id"), ("away", "away_id")) if g[i] not in teams}
        words = {t["team"] for t in teams.values()} | fcs | set(conf_of.values()) | {v for v in short.values() if v != "independent"} \
            | {"SEC", "ACC", "Big Ten", "Big 12", "Pac-12", "Sun Belt", "Mountain West", "MAC", "American", "Army", "Navy", "Edward Jones"}
        left = sorted(w for w in words if re.search(rf"(?<![A-Za-z]){re.escape(w)}(?![A-Za-z])", text))
        if left:
            sys.exit(f"a real name is left in the blind pack: {left[:10]}")
    return text


def write(folder):
    text = build(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md (no rankings{', blind' if json.load(open(os.path.join(folder, 'norank.json'), encoding='utf-8')).get('blind') else ''}): {len(text):,} characters, {text.count(chr(10)):,} lines")


if __name__ == "__main__":
    write(sys.argv[1])
