#!/usr/bin/env python3
"""Writes the bowl leaderboard episode (BowlBoard, Dec 27 2026) from run bowl-picks-1's fixed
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
def fooled(f):
    """games no AI picked right, biggest margin first"""
    w = [g for g in f["games"] if not g["right"]]
    return sorted(w, key=lambda g: (-(int(g["score"].split("-")[0]) - int(g["score"].split("-")[1])), g["id"]))


# ---------------------------------------------------------------- the episode (written for the Dec 27 2026 results)
def episode(f):
    """Grok against the plain rule. Every number is computed or asserted, so the script stops if a result changes."""
    S = Script("BowlBoard", "bowlboard")
    G, T, n = f["G"], f["team"], len(f["games"])
    st_ = {NAME[s["model"]]: s for s in f["stand"]}
    b = f["base_right"]
    grok = "grok-4-7"
    raw = {m: json.loads(re.search(r"\{.*\}", json.load(open(os.path.join(ROOT, f"experiments/runs/bowl-picks-1/{m}/try-{t}.json"), encoding="utf-8"))["reply"], re.S).group())
           for m, t in (("claude-haiku-5-5", 2), (grok, 3), ("gemini-4-hydrogen", 1))}
    why = lambda m, i: next(p["why"] for p in raw[m]["picks"] if p["bowl"] == i)
    dev = [g for g in f["games"] if g["picks"][grok]["winner"] != g["base"]]
    fo = fooled(f)
    # the facts the sentences below state
    assert n == 21 and len(f["left"]) == 15 and f["bowls"][f["left"][-1]]["date"] == "2027-01-02"
    assert (st_["Claude"]["right"], st_["Gemini"]["right"], st_["GPT"]["right"], st_["Grok"]["right"], b) == (13, 13, 12, 9, 12)
    assert f["stand"][0]["model"] == "claude-haiku-5-5"
    assert [(g["id"], g["picks"][grok]["winner"]) for g in dev] == [("B14", "Liberty"), ("B20", "Central Michigan"), ("B21", "Minnesota")] and all(g["base_right"] for g in dev)
    assert "I weighed team records most heavily" in raw[grok]["how_i_picked"]
    assert G["B09"]["picks"][grok]["confidence"] == 36 and G["B12"]["picks"][grok]["confidence"] == 35
    assert (G["B09"]["loser"], G["B09"]["score"], G["B12"]["loser"], G["B12"]["score"]) == ("Toledo", "21-13", "UTSA", "31-7")
    assert T["Toledo"] == T["UTSA"] == {"wins": 11, "losses": 2}
    assert [NAME[u["model"]] for u in f["upsets"] if u["team"] == "Georgia Southern"] == ["GPT", "Gemini"]
    assert "much tougher" in raw["gemini-4-hydrogen"]["upset_special"]["why"]
    assert [NAME[m] for m in G["B12"]["right"]] == ["Claude"] == [NAME[m] for m in G["B21"]["right"]]
    assert "+112 margin versus UTSA +57" in why("claude-haiku-5-5", "B12")
    assert len(fo) == 5 and not any(g["base_right"] for g in fo) and {"B03", "B19"} <= {g["id"] for g in fo}
    assert T["North Carolina"] == T["Illinois"] == {"wins": 6, "losses": 6} and (G["B19"]["winner"], G["B19"]["score"]) == ("Illinois", "35-14")
    assert (G["B03"]["winner"], G["B03"]["loser"], G["B03"]["score"]) == ("Fresno State", "South Alabama", "38-7")
    assert (G["B21"]["winner"], G["B21"]["loser"], G["B21"]["score"], G["B21"]["date"]) == ("UCF", "Minnesota", "24-3", "2026-12-26")
    lb = "leaderboard: " + "; ".join(f"{k} {v['right']} of {n}, {v['cp']} confidence points" for k, v in st_.items()) + f"; better record {b}"
    tag = lambda m: {"kind": "tag", "text": TAG[m][0], "y": 18.2, "bg": TAG[m][1]}
    final = lambda g: {"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104}
    STAND = S.board("stand", f"RIGHT OUT OF {n}", ["CLAUDE: 13", "GEMINI: 13", "GPT: 12", "BETTER RECORD: 12", "GROK: 9"])
    DUEL = S.board("duel", f"AFTER {n} BOWLS", ["THE RULE: 12", "GROK: 9"], "DARKB")
    KEPT = S.board("kept", "IF GROK KEPT THE RULE", ["THE RULE: 12", "GROK: 12"], "DARKB")
    RULE = S.board("rule", "THE RULE", ["BETTER RECORD WINS", "TIED? BIGGER MARGIN"], "GREEN")
    # 0: the hook
    S.seg()
    S.p("Four A.I. models picked every bowl game outside the playoff, before the first kickoff.", "4 AI models picked every bowl game outside the playoff, before the first kickoff.",
        'four(s, f, { grok: "smile", gpt: "grin" }, 1, K)', "run bowl-picks-1, Dec 10 2026: all 36 bowls outside the playoff; first bowl Dec 15 (bowls.json B01)")
    S.p("Twenty-one are done.", "21 are done.", 'two(s, f, ["UCF", "grin"], ["Minnesota", "dazed"], -1, K)', f"results.json: {n} bowls through {f['through']}")
    S.p("And Grok is losing to a rule a ten-year-old could use:", "And Grok is losing to a rule a 10-year-old could use:", 'ai(s, f, "grok", "dazed", 1, K)', lb, item=tag(grok), cue="Grok")
    S.p("take the team with the better record.", "take the team with the better record.", f'bd(s, f, {RULE}([0]), -1, K)', "README-bowls.md: the 'better record' baseline")
    # 1: the setup
    S.seg()
    S.p("Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines.", "Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines.",
        'four(s, f, {}, -1, K)', "on screen: Claude's entry is its try 2 and Grok's its try 3, the earlier tries were not valid (README-bowls.md asks the video to say so); prompt.txt: every game both teams played in 2026; 'no polls, no rankings, no betting lines'",
        item={"kind": "pill", "text": "CLAUDE: TRY 2, GROK: TRY 3", "sub": "earlier tries were not valid", "y": 30, "size": 60})
    S.p("One point for every winner.", "1 point for every winner.", 'two(s, f, ["Alabama", "set"], ["Cincinnati", "set"], 1, K)', "README-bowls.md: 1 point per correct winner", cue="point")
    S.p("Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins.", "Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins.",
        f'bd(s, f, {RULE}(f >= Wn(1, "same", 2) ? [1] : [0]), -1, K)', "README-bowls.md: baseline 'the better record' (tie: season points margin), never called an AI")
    # 2: Grok against the rule
    DEV = S.board("dev", "GROK BROKE THE RULE", ["LIBERTY: LOST", "CENTRAL MICHIGAN: LOST", "MINNESOTA: LOST"], "RED")
    S.seg()
    S.p("The rule has twelve right. Grok has nine.", "The rule has 12 right. Grok has 9.", f'bd(s, f, {DUEL}(f >= Wn(2, "grok", 1) ? [1] : [0]), 1, K)', lb)
    S.p("Here's the strange part. Grok said it weighed team records most heavily.", "Here's the strange part. Grok said it weighed team records most heavily.", 'ai(s, f, "grok", "set", -1, K)',
        "Grok try 3 how_i_picked: 'I weighed team records most heavily as the primary factor...'", item=tag(grok))
    S.p("In eighteen of the twenty-one games, it made the exact pick the rule made.", "In 18 of the 21 games, it made the exact pick the rule made.", f'bd(s, f, {RULE}([0, 1]), 1, K, ["App State", "Middle Tennessee"])',
        "Grok's entry = baseline_better_record in 18 of B01-B21; differs in B14, B20, B21")
    S.p("Three times, it broke away. Liberty. Central Michigan. Minnesota.", "3 times, it broke away. Liberty. Central Michigan. Minnesota.",
        f'bd(s, f, {DEV}(f >= Wn(2, "minnesota", 1) ? [2] : f >= Wn(2, "central", 1) ? [1] : f >= Wn(2, "liberty", 1) ? [0] : []), -1, K, ["Marshall", "Central Michigan"])', "same comparison", cue="times")
    S.p("All three lost.", "All 3 lost.", 'ai(s, f, "grok", "dazed", 1, K)', "B14 New Mexico 34-20 Liberty; B20 Marshall 41-24 Central Michigan; B21 UCF 24-3 Minnesota")
    S.p("Stick to the rule, and Grok has twelve too.", "Stick to the rule, and Grok has 12 too.", f'bd(s, f, {KEPT}([1]), -1, K)', "9 right + the 3 games where the baseline had the winner")
    # 3: the picks it was surest of
    SURE = S.board("sure", "GROK'S 2 SUREST PICKS", ["1. TOLEDO (11-2)", "2. UTSA (11-2)"], "DARKB")
    g9, g12, g19, g3, g21 = (G[i] for i in ("B09", "B12", "B19", "B03", "B21"))
    S.seg()
    S.p("Each A.I. also ranked its picks, surest first.", "Each AI also ranked its picks, surest first.", 'four(s, f, { grok: "smile" }, -1, K)', "prompt.txt: 36 picks in order of confidence")
    S.p("Grok's top two were Toledo and U-T-S-A, both eleven and two.", "Grok's top 2 were Toledo and UTSA, both 11-2.",
        f'bd(s, f, {SURE}(f >= Wn(3, "utsa", 1) ? [1] : f >= Wn(3, "toledo", 1) ? [0] : []), 1, K, ["Toledo", "Georgia Southern"])', "Grok's entry: B09 Toledo first (36 confidence points), B12 UTSA second (35); records in teams.csv")
    S.p("Toledo lost to Georgia Southern, twenty-one to thirteen.", "Toledo lost to Georgia Southern, 21-13.", 'hc(s, f, "Georgia Southern", "Toledo", "grin", -1, K)', "result B09 Cure Bowl", item=final(g9))
    S.p("U-T-S-A lost to Air Force, thirty-one to seven.", "UTSA lost to Air Force, 31-7.", 'hc(s, f, "Air Force", "UTSA", "grin", 1, K)', "result B12 Armed Forces Bowl", item=final(g12))
    # 4: who saw them coming
    S.seg()
    S.p("Georgia Southern was the upset special for GPT and Gemini.", "Georgia Southern was the upset special for GPT and Gemini.", 'two(s, f, ["Georgia Southern", "grin"], ["Toledo", "dazed"], 1, K)', "upset_special of GPT and Gemini = B09 Georgia Southern")
    S.p("Gemini's reason: it played a much tougher schedule.", "Gemini's reason: it played a much tougher schedule.",
        'ai(s, f, "gemini", "grin", -1, K, ["Georgia Southern", "Toledo"])', "upset_special of GPT and Gemini = B09 Georgia Southern; Gemini: 'Georgia Southern played a much tougher 80-53 schedule'", item=tag("gemini-4-hydrogen"))
    S.p("And only Claude had Air Force. It looked past the records, at the scoring margin.", "And only Claude had Air Force. It looked past the records, at the scoring margin.",
        'ai(s, f, "claude", "grin", 1, K, ["Air Force", "UTSA"])', "B12: Claude's entry Air Force, the others UTSA; Claude's why: 'Air Force +112 margin versus UTSA +57 ... more convincing'", item=tag("claude-haiku-5-5"))
    # 5: what nobody saw
    FOOL = S.board("fool", "NO AI PICKED THESE", [f"{up(g['winner'])} {g['score']}" for g in fo], "RED")
    S.seg()
    S.p("But five games fooled all four A.I. models, and the rule too.", "But 5 games fooled all 4 AI models, and the rule too.", f'bd(s, f, {FOOL}(), -1, K, ["Illinois", "North Carolina"])',
        "no right entry and baseline wrong: " + ", ".join(g["id"] for g in fo))
    S.p("North Carolina and Illinois were both six and six, and they played in Charlotte.", "North Carolina and Illinois were both 6-6, and they played in Charlotte.", 'two(s, f, ["North Carolina", "set"], ["Illinois", "set"], 1, K)', "teams.csv; prompt.txt B19 site")
    S.p("Every A.I. took North Carolina.", "Every AI took North Carolina.", 'four(s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" }, -1, K)', "entries B19")
    S.p("Illinois won by twenty-one.", "Illinois won by 21.", 'hc(s, f, "Illinois", "North Carolina", "grin", 1, K)', "result B19 35-14", item=final(g19))
    S.p("They all had South Alabama, too. Fresno State won by thirty-one.", "They all had South Alabama, too. Fresno State won by 31.", 'hc(s, f, "Fresno State", "South Alabama", "grin", -1, K)', "entries and result B03 38-7", item=final(g3), cue="South")
    # 6: the standings
    S.seg()
    S.p("So here's the board. Grok, nine. GPT, twelve, tied with the rule.", "So here's the board. Grok, 9. GPT, 12, tied with the rule.",
        f'bd(s, f, {STAND}(f >= Wn(6, "gpt", 1) ? [2, 3] : f >= Wn(6, "grok", 1) ? [4] : []), 1, K)', lb)
    S.p("Claude and Gemini, thirteen.", "Claude and Gemini, 13.", f'bd(s, f, {STAND}([0, 1]), -1, K)', lb)
    S.p("One game better than the ten-year-old.", "1 game better than the 10-year-old.", 'four(s, f, { claude: "grin", gemini: "grin", grok: "dazed" }, 1, K)', lb)
    S.p("Claude is first on the tiebreaker,", "Claude is first on the tiebreaker,", 'ai(s, f, "claude", "grin", -1, K)', "tie broken by confidence points (287 to 269)",
        item={"kind": "pill", "text": "287 TO 269", "sub": "confidence points", "y": 22, "size": 90})
    S.p("because on Saturday night it was the only one that had U-C-F over Minnesota.", "because on Saturday night it was the only one that had UCF over Minnesota.",
        'hc(s, f, "UCF", "Minnesota", "grin", 1, K)', "tie broken by confidence points (287 to 269); B21 Dec 26 2026 (a Saturday) UCF 24-3, only Claude's entry had UCF, 28 points: without it Claude has 12", item=final(g21), cue="Saturday")
    # 7: the question, then the next experiment
    S.seg()
    S.p("Fifteen bowls are left, through January second.", "15 bowls are left, through Jan. 2.", f'bd(s, f, {STAND}(), 1, K)', "bowls.json: 15 not played, last Jan 2 2027")
    S.p("Would you trust an A.I., or just take the better record?", "Would you trust an AI, or just take the better record?", 'four(s, f, { claude: "smile", gpt: "grin", grok: "dazed", gemini: "grin" }, -1, K)', "question to viewers")
    S.p("Next, four A.I. models build the same country.", "Next, 4 AI models build the same country.", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, 1, K), 0.3)', "the Dec 28 2026 episode (run country-1), scheduled")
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
    for S in (episode(f),):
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
