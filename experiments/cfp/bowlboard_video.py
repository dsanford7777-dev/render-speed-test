#!/usr/bin/env python3
"""Writes the bowl leaderboard videos (episode BowlBoard, Shorts BowlUpset and BowlFool) from run bowl-picks-1's fixed
entries (bowls-2026/picks.json) and the real results (bowls-2026/results.json):

    python3 experiments/cfp/bowlboard_video.py [--results test.json] [--through 2026-12-26] [--out DIR] [--print]

Same machinery as scorecard_video.py (Script, render): for each video it writes src/videos/<folder>/timeline.ts,
story.ts and claims.md. Every fact comes from facts() below: the entries are picks.json (written once, before the
first bowl), the results are results.json (each result's two sources are in sources/results-sources.md), the season
records are season-2026/teams.csv (the file the AIs were given). Scoring follows README-bowls.md (written before the
run): one point per correct winner; ties broken by confidence points (36 for an AI's most confident pick, down to 1);
"better record" is a plain baseline, never called an AI. Bowls counted: those dated on or before --through.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import bowls as BW  # noqa: E402
import scorecard_video as SV  # noqa: E402

FOLDER = os.path.join(HERE, "bowls-2026")
M = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]
NAME = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "GPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}
KEY = {"claude-haiku-5-5": "claude", "gpt-6-1-terra": "gpt", "grok-4-7": "grok", "gemini-4-hydrogen": "gemini"}
TAG = {"claude-haiku-5-5": ("CLAUDE HAIKU 5.5", "#d97745"), "gpt-6-1-terra": ("GPT-6.1 TERRA", "#12a37f"),
       "grok-4-7": ("GROK 4.7", "#22222a"), "gemini-4-hydrogen": ("GEMINI 4 HYDROGEN", "#3f7fe8")}
nw, Script, up = SV.nw, SV.Script, SV.up
MONTH = {"12": "December", "01": "January"}
ORD = {1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth",
       10: "tenth", 11: "eleventh", 12: "twelfth", 13: "thirteenth", 14: "fourteenth", 15: "fifteenth", 16: "sixteenth",
       17: "seventeenth", 18: "eighteenth", 19: "nineteenth", 20: "twentieth", 21: "twenty-first", 22: "twenty-second",
       23: "twenty-third", 24: "twenty-fourth", 25: "twenty-fifth", 26: "twenty-sixth", 27: "twenty-seventh",
       28: "twenty-eighth", 29: "twenty-ninth", 30: "thirtieth", 31: "thirty-first"}
SAY_TEAM = {"UTSA": "U-T-S-A", "UCF": "U-C-F", "LSU": "L-S-U", "UNLV": "U-N-L-V", "UConn": "U-Conn", "SMU": "S-M-U",
            "UCLA": "U-C-L-A", "USC": "U-S-C"}


def st(t):
    """a team name as the voice should read it"""
    return SAY_TEAM.get(t, t)


def names(ms):
    n = [NAME[m] for m in ms]
    return n[0] if len(n) == 1 else ", ".join(n[:-1]) + " and " + n[-1]


def cnt(n):
    return nw(n)


def spoken_date(iso):
    y, m, d = iso.split("-")
    return f"{MONTH[m]} {ORD[int(d)]}", f"{MONTH[m][:3]}. {int(d)}"


def score_say(s):
    a, b = (int(x) for x in s.split("-"))
    return f"{nw(a)}, {nw(b)}"


def rec(t):
    return f"{nw(t['wins'])} and {nw(t['losses'])}", f"{t['wins']}-{t['losses']}"


# ---------------------------------------------------------------- facts
def facts(results, through):
    picks = json.load(open(os.path.join(FOLDER, "picks.json"), encoding="utf-8"))
    d = BW.load(FOLDER)
    team = {t["team"]: {"wins": int(t["wins"]), "losses": int(t["losses"])} for t in d["teams"].values()}
    bowls = {b["id"]: b for b in d["bowls"]}
    counted = sorted(i for i, b in bowls.items() if b["date"] <= through)
    missing = [i for i in counted if not (results.get(i) or {}).get("winner") and i not in results]
    if missing:
        sys.exit("no result yet for " + ", ".join(missing))
    played = {i: results[i] for i in counted if results[i].get("winner")}
    for i, r in played.items():
        if r["winner"] not in picks["bowls"][i]["teams"] or not re.fullmatch(r"\d+-\d+", r["score"]):
            sys.exit(f"results {i}: {r}")
        a, b = (int(x) for x in r["score"].split("-"))
        if a < b:
            sys.exit(f"results {i}: the score is written winner first ({r['score']})")
    ent = {m: {p["bowl"]: p for p in picks["models"][m]["entry"]} for m in M}
    base = {p["bowl"]: p["winner"] for p in picks["baseline_better_record"]}
    games = []
    for i in counted:
        if i not in played:
            continue
        r = played[i]
        W = r["winner"]
        L = next(t for t in picks["bowls"][i]["teams"] if t != W)
        games.append({"id": i, "name": bowls[i]["name"], "date": bowls[i]["date"], "winner": W, "loser": L, "score": r["score"],
                      "right": [m for m in M if ent[m][i]["winner"] == W],
                      "picks": {m: ent[m][i] for m in M}, "base_right": base[i] == W, "base": base[i]})
    G = {g["id"]: g for g in games}
    stand = []
    for m in M:
        right = [g for g in games if m in g["right"]]
        stand.append({"model": m, "right": len(right), "played": len(games),
                      "cp": sum(g["picks"][m]["confidence"] for g in right)})
    stand.sort(key=lambda s: (-s["right"], -s["cp"], M.index(s["model"])))
    upsets = []
    for m in M:
        b = picks["models"][m]["upset_special"]
        t = ent[m][b]["winner"]
        o = next(x for x in picks["bowls"][b]["teams"] if x != t)
        upsets.append({"model": m, "bowl": b, "team": t, "over": o, "played": b in G,
                       "won": G[b]["winner"] == t if b in G else None, "score": G[b]["score"] if b in G else None})
    left = [i for i in sorted(bowls) if i not in played]
    return {"games": games, "G": G, "stand": stand, "base_right": sum(g["base_right"] for g in games), "upsets": upsets,
            "team": team, "bowls": bowls, "left": left, "through": through, "picks": picks}


# ---------------------------------------------------------------- pieces
def res_line(g):
    return f"{up(g['winner'])} {g['score']} {up(g['loser'])}"


def fooled(f):
    """games no AI picked right, biggest margin first"""
    w = [g for g in f["games"] if not g["right"]]
    return sorted(w, key=lambda g: (-(int(g["score"].split("-")[0]) - int(g["score"].split("-")[1])), g["id"]))


def stand_lines(f):
    return [f"{up(NAME[s['model']])}: {s['right']}-{s['played'] - s['right']}" for s in f["stand"]] + \
           [f"BETTER RECORD: {f['base_right']}-{len(f['games']) - f['base_right']}"]


def stand_say(f):
    """[(say, show, highlighted lines)]"""
    st_, n = f["stand"], len(f["games"])
    groups = []
    for i, s in enumerate(st_):
        if groups and groups[-1][0] == s["right"]:
            groups[-1][1].append((i, s))
        else:
            groups.append((s["right"], [(i, s)]))
    out = []
    for gi, (r, ms) in enumerate(groups):
        who = names([s["model"] for _, s in ms])
        hi = [i for i, _ in ms]
        if gi == 0:
            if len(ms) == 1:
                out.append((f"{who} leads, {nw(r)} right out of {nw(n)}.", f"{who} leads, {r} right out of {n}.", hi))
            else:
                out.append((f"{who} are tied at {nw(r)} right out of {nw(n)}.", f"{who} are tied at {r} right out of {n}.", hi))
                lead = ms[0][1]
                if ms[0][1]["cp"] != ms[1][1]["cp"]:
                    out.append((f"The tiebreaker is confidence points, and {NAME[lead['model']]} has more, so it's in first.",
                                f"The tiebreaker is confidence points, and {NAME[lead['model']]} has more, so it's in first.", [0]))
        else:
            v = "has" if len(ms) == 1 else "have"
            out.append((f"{who} {v} {nw(r)}.", f"{who} {v} {r}.", hi))
    b = f["base_right"]
    beat = [s["model"] for s in st_ if s["right"] < b]
    out.append((f"And just picking the team with the better record? {nw(b)}.", f"And just picking the team with the better record? {b}.", [len(st_)]))
    if beat and len(beat) == len(st_):
        out.append(("That beats all four A.I.s.", "That beats all 4 AIs.", list(range(len(st_) + 1))))
    elif beat:
        out.append((f"That beats {names(beat)}.", f"That beats {names(beat)}.", [len(st_)] + [i for i, s in enumerate(st_) if s["model"] in beat]))
    elif all(s["right"] > b for s in st_):
        out.append(("Every A.I. is ahead of it.", "Every AI is ahead of it.", list(range(len(st_)))))
    return out


def upset_say(u, f):
    W = f"{u['team']} over {u['over']}"
    if not u["played"]:
        return f"{NAME[u['model']]}: {st(u['team'])} over {st(u['over'])}. Not played yet.", f"{NAME[u['model']]}: {W}. Not played yet."
    if u["won"]:
        return (f"{NAME[u['model']]}: {st(u['team'])} over {st(u['over'])}. It happened, {score_say(u['score'])}.",
                f"{NAME[u['model']]}: {W}. It happened, {u['score']}.")
    return (f"{NAME[u['model']]}: {st(u['team'])} over {st(u['over'])}. {st(u['over'])} won.", f"{NAME[u['model']]}: {W}. {u['over']} won.")


# ---------------------------------------------------------------- the episode
def episode(f):
    S = Script("BowlBoard", "bowlboard")
    n, games = len(f["games"]), f["games"]
    fo = fooled(f)
    STAND = S.board("stand", f"AFTER {n} BOWLS", stand_lines(f))
    FOOL = S.board("fool", "NO A.I. HAD THESE", [res_line(g) for g in fo] or ["NONE"], "RED")
    lead = f["stand"][0]
    t0 = games[0]
    # 0: the hook
    S.seg()
    S.p(f"{nw(n).capitalize()} bowl games are done.", f"{n} bowl games are done.",
        f'wide(s, f, {STAND}(), ["{t0["winner"]}", "{t0["loser"]}"])', f"results.json: {n} bowls played through {f['through']} ({games[0]['id']}-{games[-1]['id']})")
    S.p("Four A.I.s picked all thirty-six before the first kickoff.", "4 AIs picked all 36 before the first kickoff.",
        'four(s, f, { gpt: "grin" }, 1, K)', "run bowl-picks-1, merged and run Dec 10 2026; first bowl Dec 15 (bowls.json B01)")
    if fo:
        k = len(fo)
        S.p(f"{'One game' if k == 1 else nw(k).capitalize() + ' games'} fooled all four.", f"{'1 game' if k == 1 else str(k) + ' games'} fooled all 4.",
            f'bd(s, f, {FOOL}(), -1, K)', "bowls no AI's entry picked right: " + ", ".join(g["id"] for g in fo), cue="fooled")
    S.p(f"And {NAME[lead['model']]} is on top.", f"And {NAME[lead['model']]} is on top.",
        f'ai(s, f, "{KEY[lead["model"]]}", "grin", 1, K)', "leaderboard: " + "; ".join(f"{NAME[s['model']]} {s['right']}, {s['cp']} cp" for s in f["stand"]),
        item={"kind": "tag", "text": TAG[lead["model"]][0], "y": 18.2, "bg": TAG[lead["model"]][1]}, cue="on")
    # 1: the rules
    RULES = S.board("rules", "THE RULES", ["1 POINT PER WINNER", "TIE: CONFIDENCE POINTS", "VS. THE BETTER RECORD"], "DARKB")
    S.seg()
    S.p("The rules: one point for every winner it got right.", "The rules: 1 point for every winner it got right.",
        f'bd(s, f, {RULES}([0]), -1, K)', "README-bowls.md (written before the run): 1 point per correct winner")
    S.p("Each A.I. also ranked its picks from most sure to least. That breaks ties.", "Each AI also ranked its picks from most sure to least. That breaks ties.",
        f'bd(s, f, {RULES}([0, 1]), 1, K)', "README-bowls.md: ties by confidence points, 36 for the first pick in the AI's list down to 1", cue="also")
    S.p("And we score one more player: just take the team with the better record.", "And we score one more player: just take the team with the better record.",
        f'bd(s, f, {RULES}([0, 1, 2]), -1, K)', "README-bowls.md: baseline 'better record' (tie: season points margin), not an AI")
    # 2: the games that fooled all four (the sponsor spot sits before this segment)
    S.seg()
    if fo:
        S.p("First, the games nobody saw coming.", "First, the games nobody saw coming.", f'bd(s, f, {FOOL}(), 1, K)', "same list", cue="nobody")
        for j, g in enumerate(fo[:3]):
            lead_w = "" if j == 0 else ("Then " if j == 1 else "And ")
            S.p(f"{lead_w}{st(g['winner'])} beat {st(g['loser'])}, {score_say(g['score'])}.", f"{lead_w}{g['winner']} beat {g['loser']}, {g['score']}.",
                f'hc(s, f, "{g["winner"]}", "{g["loser"]}", "grin", {1 if j % 2 else -1}, K)',
                f"result {g['id']} {g['name']}: {g['winner']} {g['score']} over {g['loser']}; all four entries had {g['loser']}",
                item={"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104}, cue="beat")
        S.p(f"All four A.I.s had {st(fo[0]['loser'])}." if len(fo) == 1 else "All four A.I.s had the other team, every time.",
            f"All 4 AIs had {fo[0]['loser']}." if len(fo) == 1 else "All 4 AIs had the other team, every time.",
            'four(s, f, { claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }, 1, K)', "entries for " + ", ".join(g["id"] for g in fo))
        if len(fo) > 3:
            S.p(f"Plus {nw(len(fo) - 3)} more on the board.", f"Plus {len(fo) - 3} more on the board.", f'bd(s, f, {FOOL}({json.dumps(list(range(3, len(fo))))}), -1, K)',
                "same list", cue="plus")
        fb = [g for g in fo if g["base_right"]]
        if fb:
            S.p(f"The better record got {'that one' if len(fb) == 1 else nw(len(fb)) + ' of them'} right.", f"The better record got {'that one' if len(fb) == 1 else str(len(fb)) + ' of them'} right.",
                f'bd(s, f, {FOOL}({json.dumps([fo.index(g) for g in fb])}), 1, K)', "baseline_better_record in picks.json: " + ", ".join(f"{g['id']} {g['base']}" for g in fb), cue="better")
    else:
        S.p("First: not one game fooled all four.", "First: not one game fooled all 4.", 'four(s, f, {}, 1, K)', "every played bowl has at least one right entry")
    # 3: upset specials
    US = S.board("ups", "UPSET SPECIALS", [f"{up(NAME[u['model']])}: {up(u['team'])}" + ("" if not u["played"] else (" ✓" if u["won"] else " ✗")) for u in f["upsets"]], "DARKB")
    S.seg()
    S.p("Each A.I. also called one upset special.", "Each AI also called one upset special.", f'bd(s, f, {US}(), 1, K)', "upset_special in each entry (picks.json)", cue="upset")
    for j, u in enumerate(f["upsets"]):
        say, show = upset_say(u, f)
        S.p(say, show, f'ai(s, f, "{KEY[u["model"]]}", "{"grin" if u["won"] else "dazed" if u["played"] else "set"}", {-1 if j % 2 else 1}, K, ["{u["team"]}", "{u["over"]}"])',
            f"{NAME[u['model']]} upset_special {u['bowl']} {u['team']}; result: " + (f"{f['G'][u['bowl']]['winner']} {u['score']}" if u["played"] else "not played"),
            item={"kind": "tag", "text": TAG[u["model"]][0], "y": 18.2, "bg": TAG[u["model"]][1]})
    # 4: the standings
    S.seg()
    S.p(f"So, after {nw(n)} bowls:", f"So, after {n} bowls:", 'four(s, f, {}, -1, K)', "bowls_score.py leaderboard")
    for j, (say, show, hi) in enumerate(stand_say(f)):
        S.p(say, show, f'bd(s, f, {STAND}({json.dumps(hi)}), {1 if j % 2 == 0 else -1}, K)',
            "leaderboard: " + "; ".join(f"{NAME[s['model']]} {s['right']} of {s['played']}, {s['cp']} confidence points" for s in f["stand"]) + f"; better record {f['base_right']}")
    # 5: next
    nb = f["bowls"][f["left"][0]] if f["left"] else None
    S.seg()
    if nb:
        ds, dw = spoken_date(nb["date"])
        lb = f["bowls"][f["left"][-1]]
        ls_, lw = spoken_date(lb["date"])
        S.p(f"{nw(len(f['left'])).capitalize()} bowls to go, starting with the {nb['name']}, {ds}.", f"{len(f['left'])} bowls to go, starting with the {nb['name']}, {dw}.",
            f'two(s, f, ["{nb["teams"][0]["team"]}", "set"], ["{nb["teams"][1]["team"]}", "set"], 1, K)', f"bowls.json: {len(f['left'])} not played; next {nb['id']} {nb['date']}")
        S.p(f"We'll post the final leaderboard after the last one, {ls_}.", f"We'll post the final leaderboard after the last one, {lw}.",
            f'four(s, f, {{ claude: "smile", gpt: "grin" }}, -1, K)', f"bowls.json: last bowl {lb['id']} {lb['date']}")
    S.p("Who do you think finishes first?", "Who do you think finishes first?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, 1, K), 0.3)', "question to viewers")
    return S


# ---------------------------------------------------------------- Short 1: the upset specials
def short_upset(f):
    S = Script("BowlUpset", "bowlupset")
    us = f["upsets"]
    US = S.board("ups", "UPSET SPECIALS", [f"{up(NAME[u['model']])}: {up(u['team'])}" for u in us], "DARKB")
    played = [u for u in us if u["played"]]
    S.seg()
    S.p("Four A.I.s each got to call one bowl upset.", "4 AIs each got to call one bowl upset.", 'four(s, f, { grok: "grin" }, 1, K)', "upset_special in each entry, run bowl-picks-1")
    if len(played) == len(us):
        S.p("All four games have now been played.", "All 4 games have now been played.", f'bd(s, f, {US}(), -1, K)', "results.json: " + ", ".join(u["bowl"] for u in us))
    # one segment per distinct bowl
    seen = []
    for u in us:
        if u["bowl"] in seen:
            continue
        seen.append(u["bowl"])
        same = [v for v in us if v["bowl"] == u["bowl"]]
        T, O = f["team"][u["team"]], f["team"][u["over"]]
        S.seg()
        who = names([v["model"] for v in same])
        S.p(f"{who} {'both ' if len(same) == 2 else ''}took {st(u['team'])} over {st(u['over'])}.", f"{who} {'both ' if len(same) == 2 else ''}took {u['team']} over {u['over']}.",
            f'two(s, f, ["{u["team"]}", "set"], ["{u["over"]}", "set"], {1 if len(seen) % 2 else -1}, K)', f"upset_special: {who} {u['bowl']} {u['team']}")
        rt, rts = rec(T)
        ro, ros = rec(O)
        tail = " The better record, so not much of an upset." if (T["wins"] / (T["wins"] + T["losses"]) > O["wins"] / (O["wins"] + O["losses"])) else ""
        S.p(f"{st(u['team'])} was {rt}. {st(u['over'])}, {ro}.{tail}", f"{u['team']} was {rts}. {u['over']}, {ros}.{tail}",
            f'hc(s, f, "{u["team"]}", "{u["over"]}", "set", {-1 if len(seen) % 2 else 1}, K)', f"season-2026/teams.csv (the AIs' file): {u['team']} {rts}, {u['over']} {ros}")
        if u["played"]:
            g = f["G"][u["bowl"]]
            S.p(f"{st(g['winner'])} won, {score_say(g['score'])}.", f"{g['winner']} won, {g['score']}.",
                f'hc(s, f, "{g["winner"]}", "{g["loser"]}", "grin", 1, K)', f"result {u['bowl']}: {g['winner']} {g['score']}",
                item={"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104}, cue="won")
        else:
            S.p("That one isn't played yet.", "That one isn't played yet.", f'ai(s, f, "{KEY[u["model"]]}", "set", 1, K)', f"bowls.json date {f['bowls'][u['bowl']]['date']}")
    hit = [u["model"] for u in us if u["won"]]
    S.seg()
    if hit:
        S.p(f"So {names(hit)} called {'it' if len(hit) == 1 else 'theirs'}.", f"So {names(hit)} called {'it' if len(hit) == 1 else 'theirs'}.",
            f'bd(s, f, {US}({json.dumps([us.index(u) for u in us if u["won"]])}), 1, K)', "upsets vs results")
    elif played:
        S.p("So far, none of them called it.", "So far, none of them called it.", f'four(s, f, {{ claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }}, 1, K)', "upsets vs results")
    S.p("What's your upset special?", "What's your upset special?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


# ---------------------------------------------------------------- Short 2: the game that fooled all four
def short_fool(f):
    fo = fooled(f)
    if not fo:
        sys.exit("no game fooled all four: write the second Short by hand")
    g = fo[0]
    W, L = g["winner"], g["loser"]
    S = Script("BowlFool", "bowlfool")
    TW, TL = f["team"][W], f["team"][L]
    ranks = {m: 37 - g["picks"][m]["confidence"] for m in M}
    S.seg()
    S.p(f"Four A.I.s picked every bowl game. {nw(len(f['games'])).capitalize()} are done.", f"4 AIs picked every bowl game. {len(f['games'])} are done.",
        'four(s, f, { gpt: "grin" }, 1, K)', f"run bowl-picks-1; results.json through {f['through']}")
    S.p("This is the one that fooled them worst.", "This is the one that fooled them worst.", f'two(s, f, ["{W}", "set"], ["{L}", "set"], -1, K)',
        f"{g['id']}: no entry had {W}; the biggest winning margin among such bowls ({', '.join(x['id'] for x in fo)})", cue="fooled")
    S.seg()
    ds, dw = spoken_date(g["date"])
    S.p(f"The {g['name']}, {ds}: {st(L)} against {st(W)}.", f"The {g['name']}, {dw}: {L} against {W}.",
        f'two(s, f, ["{L}", "set"], ["{W}", "set"], 1, K)', f"bowls.json {g['id']}")
    rl, rls = rec(TL)
    rw, rws = rec(TW)
    S.p(f"{st(L)} was {rl}. {st(W)}, {rw}.", f"{L} was {rls}. {W}, {rws}.", f'hc(s, f, "{L}", "{W}", "set", -1, K)', f"season-2026/teams.csv: {L} {rls}, {W} {rws}")
    SURE = S.board("sure", f"HOW SURE ON {up(L)}?", [f"{up(NAME[m])}: NO. {ranks[m]} OF 36" for m in M])
    S.seg()
    S.p(f"All four took {st(L)}.", f"All 4 took {L}.", f'hc(s, f, "{L}", "{W}", "smile", 1, K)', f"entries {g['id']}: all {L}", cue="took")
    S.p("Each A.I. ranked its thirty-six picks, most sure first.", "Each AI ranked its 36 picks, most sure first.", f'bd(s, f, {SURE}(), -1, K)',
        "README-bowls.md / prompt-bowls.md: picks listed most confident first")
    sure = sorted(M, key=lambda m: ranks[m])
    m0 = sure[0]
    S.p(f"{NAME[m0]} had this one at number {nw(ranks[m0])}.", f"{NAME[m0]} had this one at No. {ranks[m0]}.",
        f'ai(s, f, "{KEY[m0]}", "set", 1, K, ["{L}", "{W}"])', f"{NAME[m0]}'s entry {g['id']}: confidence {g['picks'][m0]['confidence']} = position {ranks[m0]} of 36",
        item={"kind": "tag", "text": TAG[m0][0], "y": 18.2, "bg": TAG[m0][1]})
    S.seg()
    S.p(f"{st(W)} won, {score_say(g['score'])}.", f"{W} won, {g['score']}.", f'hc(s, f, "{W}", "{L}", "grin", -1, K)', f"result {g['id']}: {W} {g['score']}",
        item={"kind": "pill", "text": g["score"], "sub": f"Final: {W}", "y": 24.5, "size": 104}, cue="won")
    SC = S.board("scores", "THEIR SCORES", [f"{up(NAME[m])}: {up(L)} {g['picks'][m]['score']}" for m in M])
    S.p("Their predicted scores, for the record.", "Their predicted scores, for the record.", f'bd(s, f, {SC}(), 1, K, ["{W}", "{L}"])',
        f"entries {g['id']}: " + "; ".join(f"{NAME[m]} {L} {g['picks'][m]['score']}" for m in M), cue="predicted")
    if g["base_right"]:
        S.p(f"Just picking the better record would have had {st(W)}.", f"Just picking the better record would have had {W}.", f'hc(s, f, "{W}", "{L}", "grin", -1, K)',
            f"baseline_better_record {g['id']}: {g['base']}", cue="better")
    S.seg()
    lead = f["stand"][0]
    S.p(f"After {nw(len(f['games']))} bowls, {NAME[lead['model']]} leads the board.", f"After {len(f['games'])} bowls, {NAME[lead['model']]} leads the board.",
        f'ai(s, f, "{KEY[lead["model"]]}", "grin", 1, K)', "leaderboard: " + "; ".join(f"{NAME[s['model']]} {s['right']}" for s in f["stand"]))
    S.p(f"Did you have {st(W)}?", f"Did you have {W}?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


NOTE = ("Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: "
        "bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--results")
    ap.add_argument("--through", default="2026-12-26")
    ap.add_argument("--out", default=os.path.join(ROOT, "src/videos"))
    ap.add_argument("--print", action="store_true")
    a = ap.parse_args()
    results = json.load(open(a.results or os.path.join(FOLDER, "results.json"), encoding="utf-8"))
    f = facts(results, a.through)
    note = ("TEST RESULTS from " + a.results + ". ") if a.results else ""
    fo = fooled(f)
    g0 = fo[0] if fo else f["games"][-1]
    for S in (episode(f), short_upset(f), short_fool(f)):
        # board shots without teams: dress the stadium for the headline game (not the playoff kit's default teams)
        for ps in S.segs:
            for ph in ps:
                if ph["shot"].startswith("bd(") and '["' not in ph["shot"] and ph["shot"].endswith(", K)"):
                    ph["shot"] = ph["shot"][:-1] + f', ["{g0['winner']}", "{g0['loser']}"])'
        tl, story, claims = SV.render(S, note + NOTE)
        story = story.replace("experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1",
                              "experiments/cfp/bowlboard_video.py from the real results and run bowl-picks-1")
        tl = tl.replace("scorecard_video.py", "bowlboard_video.py")
        claims = re.sub(r"Sources: the official picks = .*?\n", "Sources: " + NOTE + " Rules: README-bowls.md (written before the run).\n", claims, count=1)
        if a.print:
            print(f"==== {S.video}")
            for i, ps in enumerate(S.segs):
                print(f"[{i}] " + " ".join(p["show"] for p in ps))
            print("  SAY:", " | ".join(" ".join(p["say"] for p in ps) for ps in S.segs))
            continue
        d = os.path.join(a.out, S.folder)
        os.makedirs(d, exist_ok=True)
        for nm, src in (("timeline.ts", tl), ("story.ts", story), ("claims.md", claims)):
            open(os.path.join(d, nm), "w", encoding="utf-8").write(src)
        print("wrote", d)


if __name__ == "__main__":
    main()
