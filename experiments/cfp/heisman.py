#!/usr/bin/env python3
"""The Heisman experiment (AIRunsEverything): two questions, each asked in its own fresh call.

  "open"       every model gets the season statistics of the whole player pool (heisman-2026/data-pack.md) and names
               the four players it judges most deserving, in order. It is never told who the real finalists are.
  "finalists"  every model gets the four real finalists, their season lines and every game they played
               (heisman-2026/finalists-pack.md) and ranks the four.

This file builds the two packs from the season files, and holds the answer shapes and the checks. The calls are made
by bracket.py ("format": "heisman" in bracket.json), so the existing workflow runs it unchanged.

By hand:  python3 experiments/cfp/build_pack.py experiments/cfp/heisman-2026        (rebuilds both packs)
          python3 experiments/cfp/bracket.py --format heisman --season heisman-2026 --dry-run --out /tmp/x
"""
import csv, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
OFFENCE = {"QB": "qb", "RB": "rb", "FB": "rb", "WR": "rec", "TE": "rec"}


def load(folder):
    rd = lambda n: list(csv.DictReader(open(os.path.join(folder, n), encoding="utf-8")))
    js = lambda n: json.load(open(os.path.join(folder, n), encoding="utf-8"))
    short = json.load(open(os.path.join(HERE, "season-2026", "format.json"), encoding="utf-8"))["conference_short"]
    return {"players": rd("players.csv"), "pool": js("pool.json"), "finalists": js("finalists.json"), "games": rd("gamelogs.csv"), "short": short}


def v(r, col):
    return r[col] if r[col] != "" else "-"


def team(r, short):
    return f"{r['team']} ({short.get(r['conference'], r['conference'])}, {r['team_wins']}-{r['team_losses']})"


def table(head, rows):
    return [" | ".join(head)] + [" | ".join(x) for x in rows]


def build_open_pack(folder):
    d = load(folder)
    P, short, cut = d["players"], d["short"], d["pool"]["blank_means_below"]
    grp = {"qb": [], "rb": [], "rec": [], "def": []}
    for r in P:
        grp[OFFENCE.get(r["position"], "def")].append(r)
    out = []
    A = out.append
    A("# 2026 college football season: player statistics")
    A("")
    A(f"Season statistics of {len(P)} Football Bowl Subdivision (FBS) players, through the conference championship games of "
      "December 4 and 5, 2026. No bowl or playoff game has been played yet. Source: ESPN's player statistics, downloaded December 8, 2026.")
    A("")
    A("Who is listed: every FBS player in the top 40 in passing yards, rushing yards or receiving yards, or in the top 20 in "
      "passing touchdowns, rushing touchdowns, receiving touchdowns, touchdowns scored, tackles, sacks, interceptions or passes "
      "defended, or in the top 10 in kick-return or punt-return yards (ties at the last place included). The list was drawn from "
      "these statistics alone.")
    A("")
    A("How to read it:")
    A("- Players are grouped by position and listed alphabetically by team. The order means nothing.")
    A("- After each team: its conference and its final win-loss record (13-0 = 13 wins, no losses).")
    A("- G = games played. Rating = passer rating (the college formula). Sacked = times sacked.")
    A("- In college statistics a sack counts as a rushing attempt for lost yards, so a quarterback's rushing line includes his sacks.")
    A("- TDs scored = touchdowns he scored himself by run, catch or return. Touchdown passes thrown are not in it.")
    A("- A dash means no figure: none recorded, or below where the source's list stops (fewer than "
      f"{cut['rec_yds_below']:g} receiving yards, fewer than {cut['total_td_below']:g} touchdowns scored, or outside the top 200 defenders in every "
      "defensive column). Tackles for loss are not given at all.")
    A("")
    A(f"## Quarterbacks ({len(grp['qb'])})")
    out += table(["Player", "Team", "G", "Cmp-Att", "Cmp%", "Pass yds", "Yds/att", "Pass TD", "Int", "Rating", "Sacked", "Rush att", "Rush yds", "Rush TD", "Fumbles lost"],
                 [[r["player"], team(r, short), v(r, "games"), f"{v(r, 'pass_cmp')}-{v(r, 'pass_att')}", v(r, "pass_pct"), v(r, "pass_yds"), v(r, "pass_ypa"),
                   v(r, "pass_td"), v(r, "pass_int"), v(r, "passer_rating"), v(r, "times_sacked"), v(r, "rush_att"), v(r, "rush_yds"), v(r, "rush_td"),
                   v(r, "rush_fum_lost")] for r in grp["qb"]])
    A("")
    A(f"## Running backs ({len(grp['rb'])})")
    out += table(["Player", "Team", "G", "Rush att", "Rush yds", "Yds/rush", "Rush TD", "Catches", "Rec yds", "Rec TD", "TDs scored", "Fumbles lost"],
                 [[r["player"], team(r, short), v(r, "games"), v(r, "rush_att"), v(r, "rush_yds"), v(r, "rush_avg"), v(r, "rush_td"), v(r, "rec"),
                   v(r, "rec_yds"), v(r, "rec_td"), v(r, "total_td"), v(r, "rush_fum_lost")] for r in grp["rb"]])
    A("")
    A(f"## Receivers ({len(grp['rec'])})")
    out += table(["Player", "Team", "Pos", "G", "Catches", "Rec yds", "Yds/catch", "Rec TD", "Rush yds", "Rush TD", "TDs scored"],
                 [[r["player"], team(r, short), r["position"], v(r, "games"), v(r, "rec"), v(r, "rec_yds"), v(r, "rec_avg"), v(r, "rec_td"),
                   v(r, "rush_yds"), v(r, "rush_td"), v(r, "total_td")] for r in grp["rec"]])
    A("")
    A(f"## Defense ({len(grp['def'])})")
    out += table(["Player", "Team", "Pos", "G", "Tackles", "Solo", "Sacks", "Int", "Int TD", "Passes defended", "Forced fumbles"],
                 [[r["player"], team(r, short), r["position"], v(r, "games"), v(r, "tackles"), v(r, "solo_tackles"), v(r, "sacks"), v(r, "def_int"),
                   v(r, "def_int_td"), v(r, "passes_defended"), v(r, "forced_fumbles")] for r in grp["def"]])
    ret = [r for r in P if r["kick_ret"] not in ("", "0") or r["punt_ret"] not in ("", "0")]
    A("")
    A(f"## Kick and punt returns ({len(ret)} of the players above)")
    out += table(["Player", "Team", "Pos", "Kick returns", "KR yds", "KR TD", "Punt returns", "PR yds", "PR TD"],
                 [[r["player"], team(r, short), r["position"], v(r, "kick_ret"), v(r, "kick_ret_yds"), v(r, "kick_ret_td"), v(r, "punt_ret"),
                   v(r, "punt_ret_yds"), v(r, "punt_ret_td")] for r in ret])
    return "\n".join(out) + "\n"


def build_finalists_pack(folder):
    d = load(folder)
    by = {r["espn_id"]: r for r in d["players"]}
    short = d["short"]
    out = []
    A = out.append
    A("# The four finalists for the 2026 Heisman Trophy")
    A("")
    A("Named by the Heisman Trust on December 7, 2026, listed here alphabetically. The winner is announced on December 12, 2026. "
      "Statistics are for the 2026 season through the conference championship games of December 4 and 5 (source: ESPN, "
      "downloaded December 8, 2026). No bowl or playoff game has been played yet.")
    A("")
    A("How to read it: after each opponent is that team's final win-loss record. Result is the finalist's team's score first. "
      "In college statistics a sack counts as a rushing attempt for lost yards, so a quarterback's rushing line includes his sacks.")
    for f in d["finalists"]["finalists"]:
        r = by[f["espn_id"]]
        A("")
        A(f"## {r['player']}, {r['position']}, {team(r, short)}")
        if r["position"] == "QB":
            A(f"Season: {r['games']} games; passing {r['pass_cmp']}-{r['pass_att']} ({r['pass_pct']}%), {r['pass_yds']} yards, {r['pass_ypa']} yards per attempt, "
              f"{r['pass_td']} touchdowns, {r['pass_int']} interceptions, passer rating {r['passer_rating']}, sacked {r['times_sacked']} times; "
              f"rushing {r['rush_att']} attempts, {r['rush_yds']} yards, {r['rush_td']} touchdowns.")
            head = ["Date", "Opponent", "Result", "Cmp-Att", "Pass yds", "Pass TD", "Int", "Sacked", "Rush att", "Rush yds", "Rush TD"]
            line = lambda g: [f"{v(g, 'pass_cmp')}-{v(g, 'pass_att')}", v(g, "pass_yds"), v(g, "pass_td"), v(g, "pass_int"), v(g, "times_sacked"),
                              v(g, "rush_att"), v(g, "rush_yds"), v(g, "rush_td")]
        else:
            A(f"Season: {r['games']} games; receiving {r['rec']} catches, {r['rec_yds']} yards, {r['rec_avg']} yards per catch, {r['rec_td']} touchdowns; "
              f"rushing {v(r, 'rush_att')} attempts, {v(r, 'rush_yds')} yards, {v(r, 'rush_td')} touchdowns.")
            head = ["Date", "Opponent", "Result", "Catches", "Rec yds", "Rec TD", "Rush att", "Rush yds", "Rush TD"]
            line = lambda g: [v(g, "rec"), v(g, "rec_yds"), v(g, "rec_td"), v(g, "rush_att"), v(g, "rush_yds"), v(g, "rush_td")]
        rows = []
        for g in d["games"]:
            if g["player"] != r["player"]:
                continue
            where = {"home": "vs", "away": "at", "neutral": "vs (neutral site)"}[g["site"]]
            note = f", {g['title_game']}" if g["title_game"] else ""
            ot = f" ({g['overtime']})" if g["overtime"] else ""
            rows.append([g["date"], f"{where} {g['opponent']} ({g['opponent_record']}){note}", f"{g['result']} {g['team_points']}-{g['opponent_points']}{ot}"] + line(g))
        out += table(head, rows)
    return "\n".join(out) + "\n"


def write_packs(folder):
    a, b = build_open_pack(folder), build_finalists_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(a)
    open(os.path.join(folder, "finalists-pack.md"), "w", encoding="utf-8").write(b)
    print(f"data-pack.md: {len(a):,} characters; finalists-pack.md: {len(b):,} characters")


# ---- the answers ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA_OPEN = _obj(["top_four", "winner_case", "next_two_out", "what_mattered_most", "summary"], {
    "top_four": {"type": "array", "items": _obj(["rank", "player", "team", "why"], {"rank": {"type": "integer"}, "player": _s, "team": _s, "why": _s})},
    "winner_case": _s,
    "next_two_out": {"type": "array", "items": _obj(["player", "team", "why"], {"player": _s, "team": _s, "why": _s})},
    "what_mattered_most": _s, "summary": _s})
SCHEMA_FINALISTS = _obj(["ranking", "winner", "winner_case", "best_game", "what_mattered_most", "summary"], {
    "ranking": {"type": "array", "items": _obj(["rank", "player", "why"], {"rank": {"type": "integer"}, "player": _s, "why": _s})},
    "winner": _s, "winner_case": _s, "best_game": _s, "what_mattered_most": _s, "summary": _s})


def same_team(team, said, others=()):
    """The reply names the player's team: the bare name ("Utah") or the name followed by a bracket, as the pack's Team
    column prints it ("Utah (Big 12, 13-0)"), unless that is another team's own name ("Miami (OH)"). Until run heisman-1 only the bare name passed, which wrongly failed
    replies that copied the Team column exactly, as the prompt asks. See README-heisman.md, "Correction"."""
    return isinstance(said, str) and (said == team or (said.startswith(team + " (") and said not in others))


def check_open(d, players):
    """Why a reply is not a usable top four (empty list = it is one). players: {name: team} of the pool."""
    if d is None:
        return ["the reply holds no JSON object"]
    t = d.get("top_four")
    if not isinstance(t, list) or not all(isinstance(x, dict) for x in t):
        return ["no top_four list"]
    bad = []
    if [x.get("rank") for x in t] != [1, 2, 3, 4]:
        bad.append("ranks are not 1 to 4 in order")
    names = [x.get("player") for x in t]
    for x in t:
        if x.get("player") not in players:
            bad.append(f"not a player in the data: {x.get('player')}")
        elif not same_team(players[x["player"]], x.get("team"), set(players.values())):
            bad.append(f"{x['player']} plays for {players[x['player']]}, the reply says {x.get('team')}")
    if len(set(names)) != len(names):
        bad.append("a player is listed twice")
    o = d.get("next_two_out")
    if not isinstance(o, list) or not all(isinstance(x, dict) for x in o):
        bad.append("no next_two_out list")
    else:
        bad += [f"next_two_out: not a player in the data: {x.get('player')}" for x in o if x.get("player") not in players]
        bad += [f"next_two_out but also in the top four: {x.get('player')}" for x in o if x.get("player") in names]
    return bad


def check_finalists(d, four):
    """Why a reply is not a usable ranking of the four finalists (empty list = it is one). four: their names."""
    if d is None:
        return ["the reply holds no JSON object"]
    t = d.get("ranking")
    if not isinstance(t, list) or not all(isinstance(x, dict) for x in t):
        return ["no ranking list"]
    bad = []
    if [x.get("rank") for x in t] != [1, 2, 3, 4]:
        bad.append("ranks are not 1 to 4 in order")
    names = [x.get("player") for x in t]
    if sorted(str(n) for n in names) != sorted(four):
        bad.append(f"the ranking is not the four finalists: {names}")
    elif d.get("winner") != names[0]:
        bad.append("the winner is not the player ranked 1")
    return bad


def fake_open(rows, rng):
    pick = rng.sample(rows, 6)
    return json.dumps({"top_four": [{"rank": i + 1, "player": r["player"], "team": r["team"], "why": "dry run"} for i, r in enumerate(pick[:4])],
                       "winner_case": "dry run", "next_two_out": [{"player": r["player"], "team": r["team"], "why": "dry run"} for r in pick[4:]],
                       "what_mattered_most": "dry run", "summary": "dry run"})


def fake_finalists(four, rng):
    order = list(four); rng.shuffle(order)
    return json.dumps({"ranking": [{"rank": i + 1, "player": p, "why": "dry run"} for i, p in enumerate(order)], "winner": order[0],
                       "winner_case": "dry run", "best_game": "dry run", "what_mattered_most": "dry run", "summary": "dry run"})
