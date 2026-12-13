#!/usr/bin/env python3
"""Write the FULL-DATA pack for the playoff bracket experiment: the no-rankings record of the 2026 season (the same
901 games, no committee ranking, no poll, no real bracket) with more added, after a viewer's comment (Dec 10 2026):
points by quarter for every game, season statistics for every team, head-to-head results between the teams with
nine or more wins, the season's awards and All-America teams (awards.json, once they are announced), and the ten
seasons 2016 to 2025 as background. Nothing in the pack is an opinion or a rating: every number is a score, a
count or an average worked out from scores and counts.

Usage: python3 experiments/cfp/build_pack.py experiments/cfp/season-2026-full     (build_pack.py hands over to this file)

Reads full.json, quarters.csv, team-stats.csv, history-games.csv, history-teams.csv and (if there) awards.json in
that folder; games.csv, teams.csv and format.json come from the folder full.json names as "source". Never opens
rankings.json. Stops if a ranking word gets into the pack.
"""
import csv, json, os, re, sys
from collections import defaultdict
from datetime import date

from build_pack_norank import pct, wl


def per(total, games):
    return f"{float(total) / games:.1f}"


def signed(x):
    return f"{x:+.1f}"


def build(folder):
    cfg = json.load(open(os.path.join(folder, "full.json"), encoding="utf-8"))
    src = os.path.join(os.path.dirname(os.path.abspath(folder)), cfg["source"])
    rd = lambda where, name: list(csv.DictReader(open(os.path.join(where, name), encoding="utf-8")))
    games = rd(src, "games.csv")
    teams = {t["espn_id"]: t for t in rd(src, "teams.csv")}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    quarters = {q["espn_id"]: q for q in rd(folder, "quarters.csv")}
    stats = {s["team"]: s for s in rd(folder, "team-stats.csv")}
    hgames, hteams = rd(folder, "history-games.csv"), rd(folder, "history-teams.csv")
    awards_file = os.path.join(folder, "awards.json")
    awards = json.load(open(awards_file, encoding="utf-8")) if os.path.isfile(awards_file) else None
    power, g6 = set(cfg["power_conferences"]), set(cfg["group_of_six"])
    conf_of = {tid: t["conference"] for tid, t in teams.items()}
    if power | g6 | {"FBS Independents"} != set(conf_of.values()):
        sys.exit("full.json: the conference lists do not cover every conference")
    if set(quarters) != {g["espn_id"] for g in games} or set(stats) != {t["team"] for t in teams.values()}:
        sys.exit("quarters.csv or team-stats.csv does not cover the season's games and teams")
    rec = lambda t: f"{t['wins']}-{t['losses']}"
    W = {tid: int(t["wins"]) for tid, t in teams.items()}
    L = {tid: int(t["losses"]) for tid, t in teams.items()}
    cs = lambda c: short[c] if c != "FBS Independents" else "independent"

    def day(iso):
        d = date.fromisoformat(iso)
        return d.strftime("%b ") + str(d.day)

    def title_name(g):
        return g["title_game"].replace("Edward Jones ", "")

    # one row per team per game: (opponent id, opponent name, my points, their points, where, the game, my periods, their periods)
    rows = defaultdict(list)
    for g in games:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        neutral = g["neutral_site"] == "1"
        q = quarters[g["espn_id"]]
        hq, aq = [int(x) for x in q["home_periods"].split("-")], [int(x) for x in q["away_periods"].split("-")]
        if sum(hq) != hs or sum(aq) != as_:
            sys.exit(f"game {g['espn_id']}: periods do not add up to the score")
        if g["home_id"] in teams:
            rows[g["home_id"]].append((g["away_id"], g["away"], hs, as_, "neutral" if neutral else "home", g, hq, aq))
        if g["away_id"] in teams:
            rows[g["away_id"]].append((g["home_id"], g["home"], as_, hs, "neutral" if neutral else "away", g, aq, hq))
    h2h = defaultdict(lambda: [0, 0])
    for tid, rs in rows.items():
        for r in rs:
            h2h[(tid, r[0])][0 if r[2] > r[3] else 1] += 1
    for tid in teams:
        if sum(r[2] > r[3] for r in rows[tid]) != W[tid] or sum(r[2] < r[3] for r in rows[tid]) != L[tid]:
            sys.exit(f"{teams[tid]['team']}: game lines do not add up to its record")

    def opp_record(tid):
        w = l = 0
        for r in rows[tid]:
            if r[0] in teams:
                w += W[r[0]] - h2h[(r[0], tid)][0]; l += L[r[0]] - h2h[(r[0], tid)][1]
        return w, l

    def opp_opp_record(tid):
        w = l = 0
        for r in rows[tid]:
            if r[0] in teams:
                a, b = opp_record(r[0]); w += a; l += b
        return w, l

    def split(tid, test):
        return (sum(1 for r in rows[tid] if test(r) and r[2] > r[3]), sum(1 for r in rows[tid] if test(r) and r[2] < r[3]))

    def margin(tid, test):
        ms = [r[2] - r[3] for r in rows[tid] if test(r)]
        return signed(sum(ms) / len(ms)) if ms else "n/a"

    # ---- the ten earlier seasons
    seasons = sorted({int(t["season"]) for t in hteams})
    hconf = {(int(t["season"]), t["espn_id"]): t for t in hteams}
    hpower = {}
    for span, confs in cfg["history_power_conferences"].items():
        a, b = (int(x) for x in span.split("-"))
        for y in range(a, b + 1):
            hpower[y] = set(confs)
    if sorted(hpower) != seasons:
        sys.exit("full.json: history_power_conferences does not cover the seasons in history-teams.csv")
    now_name = {tid: t["team"] for tid, t in teams.items()}
    hname = lambda g, side: now_name.get(g[f"{side}_id"], g[side])
    mark = defaultdict(list)                    # (season, team id) -> notes for its history line
    ROUND = {"first round": "lost in playoff first round", "quarterfinal": "lost in playoff quarterfinal", "semifinal": "lost in playoff semifinal"}
    for g in hgames:
        y = int(g["season"])
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        win, lose = (g["home_id"], g["away_id"]) if hs > as_ else (g["away_id"], g["home_id"])
        if g["kind"] == "title game":
            mark[(y, win)].append("won conference title game"); mark[(y, lose)].append("lost conference title game")
        if g["playoff_round"] == "final":
            mark[(y, win)].append("national champion"); mark[(y, lose)].append("lost playoff final")
        elif g["playoff_round"]:
            mark[(y, lose)].append(ROUND[g["playoff_round"]])

    out = []
    A = out.append
    A("# 2026 college football season: the full record, with no rankings")
    A("")
    A(f"Every game involving a Football Bowl Subdivision (FBS) team in the 2026 season, through the conference championship games "
      f"of December 4 and 5, 2026: {len(games)} games, {len(teams)} FBS teams, with the points scored in every quarter and each team's "
      "season statistics. Only Army vs Navy (December 12) is still to be played. Records and scores are final. \"FCS\" marks an opponent "
      f"from the lower subdivision. The ten seasons {seasons[0]} to {seasons[-1]} are added as background. This record holds no ranking, "
      "poll or rating of any kind: every number in it is a score, a count, or an average worked out from scores and counts.")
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
            A(f"- {title_name(g)}: {w} {ws}, {l} {ls}{ot}")
    A("- Notre Dame and UConn are independents and play in no conference.")
    A("")
    A("## 3. How the conferences did against each other in 2026")
    A("Games between teams of different conferences only (wins-losses). \"Power four\" means the ACC, Big Ten, Big 12 and SEC; "
      "\"Group of Six\" means the American, Conference USA, MAC, Mountain West, Pac-12 and Sun Belt. Conferences are in alphabetical order.")
    order = sorted(set(conf_of.values()), key=lambda c: short[c].lower())
    grid = defaultdict(lambda: [0, 0])
    for tid, rs in rows.items():
        for r in rs:
            other = conf_of.get(r[0], "FCS")
            if other != conf_of[tid]:
                grid[(conf_of[tid], other)][0 if r[2] > r[3] else 1] += 1
    for c in order:
        def tot(group):
            return [sum(grid[(c, o)][i] for o in group if o != c and (c, o) in grid) for i in (0, 1)]
        parts = [f"against all FBS teams outside it {wl(tot(set(order)))}", f"against power-four teams {wl(tot(power))}",
                 f"against Group of Six teams {wl(tot(g6))}", f"against independents {wl(tot({'FBS Independents'}))}",
                 f"against FCS teams {wl(grid[(c, 'FCS')]) if (c, 'FCS') in grid else '0-0'}"]
        A(f"- {short[c] if c != 'FBS Independents' else 'Independents (Notre Dame, UConn)'} ({sum(1 for t in conf_of.values() if t == c)} teams): " + "; ".join(parts))
        pairs = [f"{short[o] if o != 'FBS Independents' else 'independents'} {wl(grid[(c, o)])}" for o in order if o != c and (c, o) in grid]
        A("  By opponent's conference: " + ", ".join(pairs))
    A("")
    n = int(cfg["head_to_head_wins"])
    big = {tid for tid in teams if W[tid] >= n}
    A(f"## 4. Head-to-head: every 2026 game between two teams that won {n} or more")
    A(f"{len(big)} teams won {n} or more games. These are all the games they played against each other, in date order, winner first.")
    for g in games:
        if g["home_id"] in big and g["away_id"] in big:
            hs, as_ = int(g["home_score"]), int(g["away_score"])
            w, l, ws, ls = (g["home"], g["away"], hs, as_) if hs > as_ else (g["away"], g["home"], as_, hs)
            where = "neutral site" if g["neutral_site"] == "1" else f"at {g['home']}"
            ot = f" ({g['overtime']})" if g["overtime"] else ""
            title = f" [{title_name(g)}]" if g["title_game"] else ""
            A(f"- {day(g['date'])}: {w} {ws}, {l} {ls}{ot}, {where}{title}")
    A("")
    A("## 5. Awards and All-America teams, 2026")
    if awards is None:
        A("(to be added when they are announced)")
    else:
        A(awards["intro"])
        for group in awards["groups"]:
            A("")
            A(f"### {group['title']}")
            for line in group["lines"]:
                A(f"- {line}")
        A("")
        A("Counted by team from the lists above:")
        for line in awards["by_team"]:
            A(f"- {line}")
    A("")
    A("## 6. Every FBS team: its 2026 numbers, its last ten seasons, and every 2026 game by quarter")
    A("Conferences are in alphabetical order; inside a conference, teams are in order of wins. Conference records leave out title games. "
      "Under each team's name:")
    A("- \"schedule\": the combined final records of its FBS opponents (one count for each game played), leaving out their games against this team, and that as a share of games won; "
      "the same count one step further out (\"opponents' opponents\"); its record against FBS teams that finished with more wins than losses, against the other FBS teams and against FCS teams; "
      "its record at home, away and at neutral sites.")
    A("- \"margins\": its average winning (+) or losing (-) margin in all games, against winning FBS teams and against other FBS teams, and its record in games decided by 8 points or fewer.")
    A("- \"by quarter\": points it scored and points it allowed in the first, second, third and fourth quarters over the whole season (OT = overtime periods).")
    A("- \"per game\": points, yards (rushing and passing) and yards per play, for the team and for its opponents. Sacks count as rushing plays.")
    A("- \"totals\": turnovers taken and lost, sacks, penalties and passing for the season.")
    A(f"- \"last ten seasons\": for each season from {seasons[0]} to {seasons[-1]}, its final record with bowl and playoff games, and in brackets its conference record "
      "(title games left out; the conference is named when it was not the one the team is in now). Background only.")
    A("Each game line: date, win or loss, the team's score first, where it was played, the opponent with its final record, and after \"q\" the points "
      "by quarter, the team's first and then the opponent's (a fifth number or more is overtime).")
    for conf in order:
        members = sorted((t for t in teams.values() if t["conference"] == conf), key=lambda t: (-int(t["wins"]), int(t["losses"]), t["team"]))
        A("")
        A(f"### {conf} ({len(members)} teams)")
        for t in members:
            tid, name = t["espn_id"], t["team"]
            R = rows[tid]
            pf, pa = sum(r[2] for r in R), sum(r[3] for r in R)
            cr = "" if conf == "FBS Independents" else f", conference {t['conf_wins']}-{t['conf_losses']}"
            o, oo = opp_record(tid), opp_opp_record(tid)
            is_win = lambda r: r[0] in teams and W[r[0]] > L[r[0]]
            is_rest = lambda r: r[0] in teams and W[r[0]] <= L[r[0]]
            win, rest, fcs = split(tid, is_win), split(tid, is_rest), split(tid, lambda r: r[0] not in teams)
            s = stats[name]
            gp = int(s["games"])
            if gp != len(R) or int(s["points"]) != pf or int(s["points_allowed"]) != pa:
                sys.exit(f"{name}: team-stats.csv does not agree with its games")
            A("")
            A(f"{name}: {rec(t)}{cr}, points {pf}-{pa}")
            A(f"  schedule: opponents {wl(o)} ({pct(*o)}); opponents' opponents {wl(oo)} ({pct(*oo)}); against winning FBS teams {wl(win)}, "
              f"other FBS teams {wl(rest)}, FCS {wl(fcs)}; home {wl(split(tid, lambda r: r[4] == 'home'))}, "
              f"away {wl(split(tid, lambda r: r[4] == 'away'))}, neutral {wl(split(tid, lambda r: r[4] == 'neutral'))}")
            if sum(win) + sum(rest) + sum(fcs) != W[tid] + L[tid]:
                sys.exit(f"{name}: the schedule line does not add up to its record")
            A(f"  margins: all games {margin(tid, lambda r: True)}; against winning FBS teams {margin(tid, is_win)}, other FBS teams {margin(tid, is_rest)}; "
              f"decided by 8 or fewer {wl(split(tid, lambda r: abs(r[2] - r[3]) <= 8))}")
            mq = [sum(r[6][i] for r in R) for i in range(4)]; tq = [sum(r[7][i] for r in R) for i in range(4)]
            mot, tot_ = sum(sum(r[6][4:]) for r in R), sum(sum(r[7][4:]) for r in R)
            if sum(mq) + mot != pf or sum(tq) + tot_ != pa:
                sys.exit(f"{name}: quarters do not add up to its points")
            ot = f" (OT {mot})" if mot or tot_ else ""
            ot2 = f" (OT {tot_})" if mot or tot_ else ""
            A(f"  by quarter: scored {'-'.join(map(str, mq))}{ot}, allowed {'-'.join(map(str, tq))}{ot2}")
            ypp = lambda y, p: f"{int(y) / int(p):.2f}"
            A(f"  per game: scored {per(pf, gp)} points, gained {per(s['yards'], gp)} yards ({per(s['rush_yards'], gp)} rushing, {per(s['pass_yards'], gp)} passing; "
              f"{ypp(s['yards'], s['plays'])} a play); allowed {per(pa, gp)} points, {per(s['yards_allowed'], gp)} yards "
              f"({per(s['rush_yards_allowed'], gp)} rushing, {per(s['pass_yards_allowed'], gp)} passing; {ypp(s['yards_allowed'], s['plays_allowed'])} a play)")
            sk = lambda x: str(int(float(x))) if float(x) == int(float(x)) else x
            A(f"  totals: turnovers taken {s['takeaways']}, lost {s['turnovers']}; sacks made {sk(s['sacks'])}, allowed {sk(s['sacks_allowed'])}; "
              f"penalties {s['penalties']} for {s['penalty_yards']} yards; passing {s['pass_cmp']} of {s['pass_att']}, {s['pass_td']} touchdowns, {s['pass_int']} intercepted; "
              f"opponents' passing {s['pass_cmp_allowed']} of {s['pass_att_allowed']}, {s['pass_td_allowed']} touchdowns, {s['interceptions_made']} intercepted")
            hist, tw, tl = [], 0, 0
            for y in seasons:
                h = hconf.get((y, tid))
                if not h:
                    hist.append(f"{y} not in FBS"); continue
                tw += int(h["wins"]); tl += int(h["losses"])
                if h["conference"] == "FBS Independents":
                    c = "independent" if conf != "FBS Independents" else ""
                else:
                    c = (f"{cs(h['conference'])} " if h["conference"] != conf else "") + f"{h['conf_wins']}-{h['conf_losses']}"
                notes = ", ".join(mark.get((y, tid), []))
                hist.append(f"{y} {h['wins']}-{h['losses']}" + (f" ({c})" if c else "") + (f" {notes}" if notes else ""))
            A(f"  last ten seasons: " + "; ".join(hist) + f"; total {tw}-{tl}")
            for oid, oname, ms, os_, where, g, mqs, tqs in R:
                ot = f" ({g['overtime']})" if g["overtime"] else ""
                title = f" [{title_name(g)}]" if g["title_game"] else ""
                opp = f"{oname} ({rec(teams[oid])})" if oid in teams else f"{oname} (FCS)"
                A(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {opp}{title}  q {'-'.join(map(str, mqs))} / {'-'.join(map(str, tqs))}")
    A("")
    A(f"## 7. The ten seasons before this one ({seasons[0]} to {seasons[-1]}): background")
    A("For each season: the conference title games, the playoff games, and how each conference did in games against FBS teams from outside it "
      "(bowl and playoff games included; in brackets, its record in those games against teams of that season's power conferences). "
      f"The power conferences were the ACC, Big Ten, Big 12, Pac-12 and SEC through 2023 and the ACC, Big Ten, Big 12 and SEC from 2024. "
      "Teams are called by their 2026 names. Winner first in every score.")
    for y in seasons:
        yg = [g for g in hgames if int(g["season"]) == y]
        yconf = {tid: t["conference"] for (yy, tid), t in hconf.items() if yy == y}
        A("")
        A(f"### {y} season ({len(yconf)} FBS teams)")

        def score(g):
            hs, as_ = int(g["home_score"]), int(g["away_score"])
            return f"{hname(g, 'home')} {hs}, {hname(g, 'away')} {as_}" if hs > as_ else f"{hname(g, 'away')} {as_}, {hname(g, 'home')} {hs}"
        titles = sorted((cs(yconf[g["home_id"]]), score(g)) for g in yg if g["kind"] == "title game")
        A("- Conference title games: " + "; ".join(f"{c}: {s}" for c, s in titles))
        for rnd, label in (("first round", "first round"), ("quarterfinal", "quarterfinals"), ("semifinal", "semifinals"), ("final", "final")):
            gs = [score(g) for g in yg if g["playoff_round"] == rnd]
            if gs:
                A(f"- Playoff {label}: " + "; ".join(gs))
        cg = defaultdict(lambda: [0, 0, 0, 0])      # conference -> wins, losses outside it v FBS; wins, losses v power conferences
        for g in yg:
            hc, ac = yconf.get(g["home_id"]), yconf.get(g["away_id"])
            if not hc or not ac or hc == ac:
                continue
            hw = int(g["home_score"]) > int(g["away_score"])
            for mine, theirs, won in ((hc, ac, hw), (ac, hc, not hw)):
                cg[mine][0 if won else 1] += 1
                if theirs in hpower[y]:
                    cg[mine][2 if won else 3] += 1
        A("- Conferences against outside FBS teams: " + "; ".join(
            f"{cs(c) if c != 'FBS Independents' else 'independents'} {v[0]}-{v[1]} ({v[2]}-{v[3]})" for c, v in sorted(cg.items(), key=lambda kv: cs(kv[0]).lower())))
    text = "\n".join(out) + "\n"
    leak = re.search(r"No\. ?\d|\bAP\b(?! All-America)|top 25|ranked No|unranked|\bpoll\b(?! or)|committee No|\bseeded\b|#\d", text.replace("any poll, or the field", "").replace("ranking, poll or rating", ""))
    if leak:
        sys.exit(f"a ranking word got into the pack: {leak.group(0)!r}")
    return text


def write(folder):
    text = build(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md (full data, no rankings): {len(text):,} characters, {text.count(chr(10)):,} lines")


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    write(sys.argv[1])
