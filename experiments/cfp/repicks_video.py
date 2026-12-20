#!/usr/bin/env python3
"""Writes the second-chance playoff picks videos (episode Repick, Shorts RepickGpt and RepickClaude) from run
cfp-repicks-1 and the official first picks of cfp-picks-1:

    python3 experiments/cfp/repicks_video.py [--print]

For each video it writes src/videos/<folder>/timeline.ts, story.ts and claims.md with scorecard_video.py's writer
(same football set, same board pages and shot helpers). The sentences are written by hand for this run, but every
fact in them is read from the run files below and checked with an assert, so the script stops if a fact is not what
a sentence says. Comparisons follow README-repicks.md (written before the run): "kept", "forced", "chose".
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import picks  # noqa: E402
import repicks as R  # noqa: E402
import scorecard_video as V  # noqa: E402

RUN = os.path.join(ROOT, "experiments/runs/cfp-repicks-1")
M = V.M
NAME, KEY = V.NAME, V.KEY
TAG = {"claude-haiku-5-5": ("CLAUDE HAIKU 5.5", "#d97745"), "gpt-6-1-terra": ("GPT-6.1 TERRA", "#12a37f"),
       "grok-4-7": ("GROK 4.7", "#22222a"), "gemini-4-hydrogen": ("GEMINI 4 HYDROGEN", "#3f7fe8")}
nw, score_say, names = V.nw, V.score_say, V.names
CL, GPT, GROK, GEM = M


def tag(m):
    t, bg = TAG[m]
    return {"kind": "tag", "text": t, "y": 18.2, "bg": bg}


def pill(score, sub):
    return {"kind": "pill", "text": score, "sub": sub, "y": 24.5, "size": 104}


def facts():
    s = json.load(open(os.path.join(RUN, "summary.json"), encoding="utf-8"))
    r1 = s["first_round"]
    first = {m: picks.official(R.FIRST_RUN, m)[1] for m in M}
    tries = {m: [t for t in R.tries(RUN, m) if t.get("valid")] for m in M}
    assert all(len(tries[m]) == 3 for m in M), "every model has 3 valid tries"
    second = {m: tries[m][0]["parsed"] for m in M}
    assert all(tries[m][0]["try"] == 1 for m in M), "try 1 is the second-chance set of every model"
    cmp_ = {m: R.compare(first[m], second[m], r1) for m in M}
    by = lambda p: {x["game"]: x for x in p["games"]}
    return {"r1": r1, "first": first, "second": second, "cmp": cmp_, "tries": tries, "by": by, "usd": s["usd_total"]}


def episode(F):
    S = V.Script("Repick", "repick")
    r1, first, second, cmp_, by = F["r1"], F["first"], F["second"], F["cmp"], F["by"]
    order = ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]
    res_line = lambda g: f"{V.up(r1[g]['winner'])} {picks.points(r1[g]['score'])[0]}, {V.up(r1[g]['loser'])} {picks.points(r1[g]['score'])[1]}"
    RES = S.board("res", "ROUND 1 RESULTS", [res_line(g) for g in order])
    champs_now = {m: second[m]["champion"] for m in M}
    assert all(c["champion"] == "kept" for c in cmp_.values()), "no model changed its champion (try 1)"
    assert all(t["parsed"]["champion"] == first[m]["champion"] for m in M for t in F["tries"][m]), "...in any try"
    # ---- 0: the hook
    S.seg()
    S.p("Four A.I.s picked every game of the College Football Playoff.", "4 AIs picked every game of the College Football Playoff.",
        'four(s, f, { gpt: "grin" }, 1, K)', "run cfp-picks-1 (Dec 10, before the first game): 11 games each")
    S.p("Then round one was played.", "Then round 1 was played.", f'wide(s, f, {RES}(), ["{r1["R1-6v11"]["winner"]}", "{r1["R1-6v11"]["loser"]}"])',
        "the four first-round results in picks-2026.json (PR 287)")
    S.p("So we gave each one a second chance.", "So we gave each one a second chance.", 'four(s, f, { claude: "smile", gemini: "smile" }, -1, K)',
        "run cfp-repicks-1 (README-repicks.md): each AI re-picked the 7 games left", cue="second")
    S.p("Not one of them changed its champion.", "Not one of them changed its champion.", 'four(s, f, { claude: "set", gpt: "set", grok: "set", gemini: "set" }, 1, K)',
        "cfp-repicks-1: champion of every valid try = the champion of its official first picks (12 of 12 tries)", cue="not")
    S.p("And only one switched a single pick.", "And only one switched a single pick.", 'ai(s, f, "gpt", "set", -1, K)',
        "repicks.py compare: only GPT 'chose' a change (QF-ROSE, SF-SUGAR)", item=tag(GPT), cue="only")
    # ---- 1: the set-up
    HOW = S.board("how", "SECOND CHANCE", ["THE 4 RESULTS", "ITS OWN PICKS", "7 GAMES LEFT", "FIRST PICKS STILL SCORED"], "DARKB")
    S.seg()
    S.p("Each A.I. got the four real results, and its own picks from before.", "Each AI got the 4 real results, and its own picks from before.",
        f'bd(s, f, {HOW}([...on(f, K, 0), ...on(f, W(1, "own"), 1)]), -1, K)', "prompt-repicks.md: the four results and the model's own official picks, word for word")
    S.p("Then it picked the seven games left, again.", "Then it picked the 7 games left, again.", f'bd(s, f, {HOW}([0, 1, 2]), 1, K)', "prompt-repicks.md: QF-FIESTA to FINAL", cue="picked")
    S.p("Keep any pick, or change any of them.", "Keep any pick, or change any of them.", 'four(s, f, {}, -1, K)', "prompt-repicks.md: 'You may keep every pick or change any of them'")
    S.p("Its first picks still count for the scoring.", "Its first picks still count for the scoring.", f'bd(s, f, {HOW}([3]), 1, K)', "README-repicks.md: cfp-picks-1 stays the only scored run", cue="first")
    # ---- 2: round one
    g = r1
    S.seg()
    S.p(f"Round one: {g['R1-8v9']['winner']} beat {g['R1-8v9']['loser']}, {score_say(g['R1-8v9']['score'])}.",
        f"Round 1: {g['R1-8v9']['winner']} beat {g['R1-8v9']['loser']}, {g['R1-8v9']['score']}.",
        f'hc(s, f, "{g["R1-8v9"]["winner"]}", "{g["R1-8v9"]["loser"]}", "grin", 1, K)', f"result R1-8v9 {g['R1-8v9']}",
        item=pill(g["R1-8v9"]["score"], "Final: " + g["R1-8v9"]["winner"]))
    w, l = picks.points(g["R1-6v11"]["score"])
    assert (g["R1-6v11"]["winner"], w - l) == ("Iowa", 1)
    S.p("Iowa won at Tennessee, by one.", "Iowa won at Tennessee, by 1.", 'hc(s, f, "Iowa", "Tennessee", "grin", -1, K)', f"result R1-6v11 {g['R1-6v11']} (at Tennessee's home stadium)",
        item=pill(g["R1-6v11"]["score"], "Final: Iowa"))
    S.p(f"Texas beat Boise State, {score_say(g['R1-5v12']['score'])}.", f"Texas beat Boise State, {g['R1-5v12']['score']}.", 'hc(s, f, "Texas", "Boise State", "grin", 1, K)',
        f"result R1-5v12 {g['R1-5v12']}", item=pill(g["R1-5v12"]["score"], "Final: Texas"))
    assert g["R1-7v10"]["winner"] == "Miami" and g["R1-7v10"].get("ot") == "double overtime"
    S.p(f"And Miami beat Texas Tech, {score_say(g['R1-7v10']['score'])}, in double overtime.", f"And Miami beat Texas Tech, {g['R1-7v10']['score']}, in double overtime.",
        'hc(s, f, "Miami", "Texas Tech", "grin", -1, K)', f"result R1-7v10 {g['R1-7v10']}", item=pill(g["R1-7v10"]["score"], "Final: Miami (2OT)"))
    # ---- 3: how their first picks did
    right = {m: cmp_[m]["first_round_right"] for m in M}
    assert right == {CL: 2, GPT: 3, GROK: 3, GEM: 3}, right
    assert all(by(first[m])["R1-6v11"]["winner"] == "Tennessee" for m in M) and by(first[CL])["R1-8v9"]["winner"] == "Indiana"
    R1B = S.board("r1score", "ROUND 1, FIRST PICKS", [f"{V.up(NAME[m])}: {right[m]} OF 4" for m in [GPT, GROK, GEM, CL]])
    S.seg()
    S.p("Their first picks? Every A.I. had Tennessee.", "Their first picks? Every AI had Tennessee.", f'bd(s, f, {RES}([1]), 1, K, ["Tennessee", "Iowa"])',
        "official picks R1-6v11: Tennessee in all four")
    S.p("Claude also had Indiana.", "Claude also had Indiana.", 'ai(s, f, "claude", "dazed", -1, K, ["Indiana", "BYU"])', "Claude's official pick R1-8v9: Indiana", item=tag(CL))
    S.p("So GPT, Grok and Gemini went three for four. Claude, two.", "So GPT, Grok and Gemini went 3 for 4. Claude, 2.", f'bd(s, f, {R1B}([0, 1, 2]), 1, K)',
        "official picks vs results: " + ", ".join(f"{NAME[m]} {right[m]} of 4" for m in M), cue="so")
    # ---- 4: Claude (the sponsor spot sits before this segment)
    c = cmp_[CL]
    assert c["kept"] == 7 and not c["chose"] and not c["forced"]
    assert all(cmp_[m]["kept"] == 7 for m in (CL, GROK, GEM))
    for t in F["tries"][CL]:
        assert R.compare(first[CL], t["parsed"], r1)["chose"] == [], "Claude changed nothing in any try"
    fb, fa = by(first[CL])["FINAL"], by(second[CL])["FINAL"]
    assert (fb["winner"], fb["loser"], fb["score"], fa["winner"], fa["loser"], fa["score"]) == ("Georgia", "Utah", "28-24", "Georgia", "Utah", "27-24")
    S.seg()
    S.p("So, did anyone change its mind? Claude first.", "So, did anyone change its mind? Claude first.", 'ai(s, f, "claude", "set", 1, K)', "cfp-repicks-1 claude-haiku-5-5", item=tag(CL), cue="claude")
    S.p("It kept every pick. The same seven winners, all three times we asked.", "It kept every pick. The same 7 winners, all 3 times we asked.",
        'ai(s, f, "claude", "smile", -1, K)', "repicks.py compare: Claude kept 7 of 7 in try 1; tries 2 and 3 also change no winner")
    S.p("Its title game moved by one point: Georgia over Utah, twenty-seven, twenty-four.", "Its title game moved by 1 point: Georgia over Utah, 27-24.",
        'two(s, f, ["Georgia", "grin"], ["Utah", "set"], 1, K)', "Claude FINAL: first Georgia over Utah 28-24, now Georgia over Utah 27-24", item=pill("27-24", "Claude's title game"), cue="title")
    cq = second[CL]["biggest_change"]
    assert cq.startswith("I changed nothing, because the four results did not alter the strength evidence")
    Q1 = S.board("clq", "CLAUDE'S REASON", ["\"THE FOUR RESULTS", "DID NOT ALTER", "THE STRENGTH", "EVIDENCE\""], "DARKB")
    S.p("Its reason: the four results did not alter the strength evidence.", "Its reason: the four results did not alter the strength evidence.",
        f'bd(s, f, {Q1}(), -1, K)', f"claude try-1 biggest_change: {cq!r}", cue="reason")
    # ---- 5: Grok and Gemini
    for m in (GROK, GEM):
        for t in F["tries"][m]:
            assert R.compare(first[m], t["parsed"], r1)["chose"] == [], f"{m} changed nothing in any try"
    assert second[GROK]["champion"] == "Utah" and by(second[GROK])["FINAL"]["loser"] == "Georgia"
    assert second[GEM]["champion"] == "Georgia" and by(second[GEM])["FINAL"]["loser"] == "Notre Dame"
    gk = second[GROK]["champion_why"]
    assert gk == "Utah's 13-0 season and No. 2 ranking still outrank every remaining team."
    S.seg()
    S.p("Grok and Gemini: the same seven winners too, in every try.", "Grok and Gemini: the same 7 winners too, in every try.",
        'four(s, f, { grok: "smile", gemini: "smile" }, 1, K)', "repicks.py compare: Grok and Gemini kept 7 of 7, tries 1-3 change no winner")
    S.p("Grok still has Utah beating Georgia.", "Grok still has Utah beating Georgia.", 'ai(s, f, "grok", "grin", -1, K, ["Utah", "Georgia"])',
        "Grok FINAL try 1: Utah over Georgia 27-24 (first: 28-24)", item=tag(GROK), cue="grok")
    GKQ = S.board("gkq", "GROK'S REASON", ["\"UTAH'S 13-0 SEASON", "AND NO. 2 RANKING", "STILL OUTRANK EVERY", "REMAINING TEAM\""], "DARKB")
    S.p("Utah's thirteen-and-oh season, it says, still outranks everyone.", "Utah's 13-0 season, it says, still outranks everyone.", f'bd(s, f, {GKQ}(), 1, K, ["Utah", "Georgia"])',
        f"grok try-1 champion_why: {gk!r}", cue="utah's")
    S.p("Gemini still has Georgia over Notre Dame.", "Gemini still has Georgia over Notre Dame.", 'ai(s, f, "gemini", "grin", -1, K, ["Georgia", "Notre Dame"])',
        "Gemini FINAL try 1: Georgia over Notre Dame 31-23 (first: 31-21)", item=tag(GEM), cue="gemini")
    # ---- 6: GPT
    c = cmp_[GPT]
    assert c["chose"] == ["QF-ROSE", "SF-SUGAR"] and c["kept"] == 5
    rb, ra = by(first[GPT])["QF-ROSE"], by(second[GPT])["QF-ROSE"]
    assert (rb["winner"], ra["winner"], ra["score"], ra["confidence"]) == ("Texas", "Wake Forest", "34-31", 52)
    assert min(x["confidence"] for x in second[GPT]["games"]) == 52
    w, l = picks.points(r1["R1-5v12"]["score"])
    assert w - l == 26
    sb, sa = by(first[GPT])["SF-SUGAR"], by(second[GPT])["SF-SUGAR"]
    assert (sb["winner"], sa["winner"]) == ("Notre Dame", "Utah")
    fa = by(second[GPT])["FINAL"]
    assert (fa["winner"], fa["loser"]) == ("Georgia", "Utah")
    assert all(by(t["parsed"])["QF-ROSE"]["winner"] == "Wake Forest" for t in F["tries"][GPT])
    ROSE = S.board("rose", "GPT: ROSE BOWL", ["BEFORE: TEXAS", "NOW: WAKE FOREST 34-31", "HOW SURE: 52 OF 100"], "DARKB")
    S.seg()
    S.p("Only GPT switched any picks.", "Only GPT switched any picks.", 'ai(s, f, "gpt", "set", 1, K)', "repicks.py compare: GPT chose QF-ROSE and SF-SUGAR; no other model chose any", item=tag(GPT), cue="only")
    S.p("Before, it had Texas winning the Rose Bowl.", "Before, it had Texas winning the Rose Bowl.", f'bd(s, f, {ROSE}([0]), -1, K, ["Texas", "Wake Forest"])',
        "GPT first picks QF-ROSE: Texas over Wake Forest 30-27")
    S.p("Then Texas won by twenty-six.", "Then Texas won by 26.", 'hc(s, f, "Texas", "Boise State", "grin", 1, K)', "R1-5v12 Texas 44-18", item=pill(r1["R1-5v12"]["score"], "Final: Texas"))
    S.p("And GPT dropped Texas, for Wake Forest, thirty-four, thirty-one.", "And GPT dropped Texas, for Wake Forest, 34-31.", f'bd(s, f, {ROSE}([0, 1]), -1, K, ["Wake Forest", "Texas"])',
        "GPT try 1 QF-ROSE: Wake Forest over Texas 34-31 (Wake Forest in all 3 tries)", cue="dropped")
    S.p("Its least sure pick: fifty-two out of a hundred.", "Its least sure pick: 52 out of 100.", f'bd(s, f, {ROSE}([2]), 1, K, ["Wake Forest", "Texas"])',
        "GPT try 1 confidences: lowest = 52 (QF-ROSE)", cue="least")
    S.p("It also flipped the Sugar Bowl, from Notre Dame to Utah.", "It also flipped the Sugar Bowl, from Notre Dame to Utah.", 'two(s, f, ["Utah", "grin"], ["Notre Dame", "dazed"], -1, K)',
        "GPT SF-SUGAR: first Notre Dame over Utah 31-27; try 1 Utah over Notre Dame 30-27", cue="flipped")
    S.p("Champion? Still Georgia.", "Champion? Still Georgia.", 'hc(s, f, "Georgia", "Utah", "grin", 1, K)', "GPT FINAL try 1: Georgia over Utah 31-24", cue="champion")
    # ---- 7: the tally
    CH = S.board("champs", "CHAMPIONS, 12 TRIES", [f"{V.up(NAME[m])}: {V.up(champs_now[m])} 3 OF 3" for m in M])
    S.seg()
    S.p("Twelve tries in all. Champions changed: zero.", "12 tries in all. Champions changed: 0.", f'bd(s, f, {CH}([0, 1, 2, 3]), -1, K)',
        "cfp-repicks-1: 12 valid tries, every champion = its first champion", cue="12")
    S.p("Georgia for Claude, GPT and Gemini. Utah for Grok.", "Georgia for Claude, GPT and Gemini. Utah for Grok.", 'two(s, f, ["Georgia", "grin"], ["Utah", "grin"], 1, K)',
        "champions: " + ", ".join(f"{NAME[m]} {champs_now[m]}" for m in M))
    # ---- 8: next
    assert all(by(second[m])["QF-FIESTA"]["winner"] == "Utah" for m in M)
    S.seg()
    S.p("Next, the Fiesta Bowl, December thirtieth: Utah against Miami.", "Next, the Fiesta Bowl, Dec. 30: Utah against Miami.", 'two(s, f, ["Utah", "set"], ["Miami", "set"], -1, K)',
        "picks-2026.json QF-FIESTA 2026-12-30: Utah v Miami (R1-7v10 winner)")
    S.p("All four A.I.s still have Utah.", "All 4 AIs still have Utah.", 'four(s, f, {}, 1, K)', "QF-FIESTA: Utah in every first pick and every second-chance try")
    S.p("Would you have changed your picks?", "Would you have changed your picks?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)',
        "question to viewers")
    return S


def short_gpt(F):
    S = V.Script("RepickGpt", "repickgpt")
    r1, first, second, by = F["r1"], F["first"], F["second"], F["by"]
    rb, ra = by(first[GPT])["QF-ROSE"], by(second[GPT])["QF-ROSE"]
    others = [m for m in M if m != GPT]
    assert all(by(first[m])["QF-ROSE"]["winner"] == "Wake Forest" for m in others)
    BEF = S.board("bef", "ROSE BOWL, FIRST PICKS", [f"{V.up(NAME[m])}: {V.up(by(first[m])['QF-ROSE']['winner'])}" for m in [CL, GROK, GEM, GPT]])
    S.seg()
    S.p("Before the playoff, four A.I.s picked the Rose Bowl.", "Before the playoff, 4 AIs picked the Rose Bowl.", f'bd(s, f, {BEF}(), 1, K, ["Wake Forest", "Texas"])',
        "cfp-picks-1 official QF-ROSE picks")
    S.p("Three took Wake Forest. GPT took Texas.", "3 took Wake Forest. GPT took Texas.", f'bd(s, f, {BEF}([3]), -1, K, ["Texas", "Wake Forest"])',
        "QF-ROSE: Claude, Grok, Gemini Wake Forest; GPT Texas 30-27", cue="3")
    assert (rb["winner"], rb["score"], rb["confidence"]) == ("Texas", "30-27", 54)
    WHY0 = S.board("why0", "GPT, BEFORE", ["\"TEXAS WON AT", "TENNESSEE AND", "FACED A", "TOUGHER SLATE\""], "DARKB")
    assert rb["why"].startswith("Texas won at Tennessee and faced a tougher slate")
    S.p("Its reason: Texas won at Tennessee and faced a tougher schedule.", "Its reason: Texas won at Tennessee and faced a tougher schedule.",
        f'bd(s, f, {WHY0}(), 1, K, ["Texas", "Wake Forest"])', f"gpt cfp-picks-1 try-1 QF-ROSE why: {rb['why']!r}", cue="reason")
    S.seg()
    w, l = picks.points(r1["R1-5v12"]["score"])
    S.p("Then Texas played Boise State in round one.", "Then Texas played Boise State in round 1.", 'two(s, f, ["Texas", "set"], ["Boise State", "set"], -1, K)', "picks-2026.json R1-5v12")
    S.p(f"Texas won, {score_say(r1['R1-5v12']['score'])}.", f"Texas won, {r1['R1-5v12']['score']}.", 'hc(s, f, "Texas", "Boise State", "grin", 1, K)', f"result R1-5v12 {r1['R1-5v12']}",
        item=pill(r1["R1-5v12"]["score"], "Final: Texas"), cue="won")
    S.p("We showed GPT that result and its own picks, and let it pick again.", "We showed GPT that result and its own picks, and let it pick again.", 'ai(s, f, "gpt", "set", -1, K)',
        "prompt-repicks.md", item=tag(GPT), cue="showed")
    S.seg()
    assert (ra["winner"], ra["score"], ra["confidence"]) == ("Wake Forest", "34-31", 52)
    S.p("It dropped Texas.", "It dropped Texas.", 'hc(s, f, "Texas", "Wake Forest", "dazed", 1, K)', "GPT try 1 QF-ROSE: Wake Forest over Texas", cue="dropped")
    S.p("Wake Forest, thirty-four, thirty-one.", "Wake Forest, 34-31.", 'hc(s, f, "Wake Forest", "Texas", "grin", -1, K)', "GPT try 1 QF-ROSE score 34-31", item=pill("34-31", "GPT's new pick"))
    assert all(by(t["parsed"])["QF-ROSE"]["winner"] == "Wake Forest" for t in F["tries"][GPT])
    S.p("We asked three times. Wake Forest, all three.", "We asked 3 times. Wake Forest, all 3.", 'ai(s, f, "gpt", "smile", 1, K, ["Wake Forest", "Texas"])', "GPT tries 1-3 QF-ROSE: Wake Forest", cue="asked")
    bc = second[GPT]["biggest_change"]
    assert bc.startswith("I changed QF-ROSE to Wake Forest because its elite scoring margin and ACC championship win outweigh Texas's strong first-round performance")
    WHY1 = S.board("why1", "GPT, NOW", ["WAKE: SCORING MARGIN", "WAKE: ACC TITLE", "OUTWEIGH TEXAS'S", "ROUND 1 WIN"], "DARKB")
    S.seg()
    S.p("Its reason: Wake Forest's scoring margin and A-C-C title outweigh Texas's strong first round.",
        "Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round.", f'bd(s, f, {WHY1}([0, 1, 2, 3]), -1, K, ["Wake Forest", "Texas"])',
        f"gpt try-1 biggest_change: {bc!r}", cue="reason")
    assert min(x["confidence"] for x in second[GPT]["games"]) == 52
    S.p("How sure? Fifty-two out of a hundred. Its least sure pick.", "How sure? 52 out of 100. Its least sure pick.", 'ai(s, f, "gpt", "set", 1, K)', "GPT try 1 QF-ROSE confidence 52, its lowest", cue="how")
    assert second[GPT]["toughest_call"]["game"] == "QF-ROSE"
    S.p("And its toughest call.", "And its toughest call.", f'bd(s, f, {WHY1}([2, 3]), -1, K, ["Wake Forest", "Texas"])', "GPT try 1 toughest_call.game = QF-ROSE", cue="toughest")
    S.seg()
    S.p("Wake Forest plays Texas on New Year's Day.", "Wake Forest plays Texas on New Year's Day.", 'two(s, f, ["Wake Forest", "set"], ["Texas", "set"], -1, K)',
        "picks-2026.json QF-ROSE 2027-01-01: Wake Forest v Texas (R1-5v12 winner)")
    S.p("Now all four A.I.s have Wake Forest.", "Now all 4 AIs have Wake Forest.", 'four(s, f, {}, 1, K)', "second-chance QF-ROSE: Wake Forest in all four (try 1)")
    assert all(by(second[m])["QF-ROSE"]["winner"] == "Wake Forest" for m in M)
    S.p("Was GPT right to switch?", "Was GPT right to switch?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


def short_claude(F):
    S = V.Script("RepickClaude", "repickclaude")
    r1, first, second, by, cmp_ = F["r1"], F["first"], F["second"], F["by"], F["cmp"]
    f1 = by(first[CL])
    assert f1["R1-8v9"]["winner"] == "Indiana" and f1["R1-6v11"]["winner"] == "Tennessee" and cmp_[CL]["first_round_right"] == 2
    CLR1 = S.board("r1", "CLAUDE'S ROUND 1", [f"{V.up(f1[g]['winner'])}: {'RIGHT' if f1[g]['winner'] == r1[g]['winner'] else 'WRONG'}" for g in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]])
    S.seg()
    S.p("Claude picked every game of the playoff.", "Claude picked every game of the playoff.", 'ai(s, f, "claude", "grin", 1, K)', "cfp-picks-1 claude-haiku-5-5 try 1", item=tag(CL))
    S.p("In round one, it missed two of four.", "In round 1, it missed 2 of 4.", f'bd(s, f, {CLR1}([0, 1]), -1, K)', "Claude official R1: Indiana (BYU won), Tennessee (Iowa won); Texas, Miami right", cue="missed")
    S.seg()
    S.p(f"It had Indiana. {r1['R1-8v9']['winner']} won, {score_say(r1['R1-8v9']['score'])}.", f"It had Indiana. {r1['R1-8v9']['winner']} won, {r1['R1-8v9']['score']}.",
        'hc(s, f, "BYU", "Indiana", "grin", 1, K)', f"Claude R1-8v9 Indiana 27-24; result {r1['R1-8v9']}", item=pill(r1["R1-8v9"]["score"], "Final: BYU"))
    S.p("It had Tennessee. Iowa won by one.", "It had Tennessee. Iowa won by 1.", 'hc(s, f, "Iowa", "Tennessee", "grin", -1, K)', f"Claude R1-6v11 Tennessee 31-20; result {r1['R1-6v11']}",
        item=pill(r1["R1-6v11"]["score"], "Final: Iowa"), cue="tennessee")
    S.p("No other A.I. picked Indiana.", "No other AI picked Indiana.", 'four(s, f, { claude: "dazed" }, 1, K)', "official R1-8v9: GPT, Grok, Gemini BYU", cue="no")
    assert all(by(first[m])["R1-8v9"]["winner"] == "BYU" for m in M if m != CL)
    S.seg()
    S.p("Then we gave it a second chance at the seven games left.", "Then we gave it a second chance at the 7 games left.", 'ai(s, f, "claude", "set", -1, K)',
        "cfp-repicks-1: the four results + its own first picks", cue="second")
    assert cmp_[CL]["kept"] == 7
    for t in F["tries"][CL]:
        assert R.compare(first[CL], t["parsed"], r1)["chose"] == []
    S.p("It kept every pick. Not one winner changed.", "It kept every pick. Not one winner changed.", 'ai(s, f, "claude", "smile", 1, K)', "repicks.py compare: Claude kept 7 of 7", cue="kept")
    S.p("We asked three times. Same picks, every time.", "We asked 3 times. Same picks, every time.", 'ai(s, f, "claude", "smile", -1, K)', "Claude tries 1-3: same 7 winners as its first picks", cue="asked")
    q = second[CL]["biggest_change"]
    Q = S.board("q", "CLAUDE'S REASON", ["\"THE FOUR RESULTS", "DID NOT ALTER", "THE STRENGTH", "EVIDENCE\""], "DARKB")
    S.seg()
    S.p("Its reason: the four results did not alter the strength evidence behind its picks.", "Its reason: the four results did not alter the strength evidence behind its picks.",
        f'bd(s, f, {Q}(), 1, K)', f"claude try-1 biggest_change: {q!r}", cue="reason")
    les = second[CL]["first_round_lesson"]
    assert les.startswith("The four results were mostly close")
    S.p("The games were close, it said. They told it little.", "The games were close, it said. They told it little.", 'ai(s, f, "claude", "set", -1, K)',
        f"claude try-1 first_round_lesson: {les!r}", cue="games")
    fa = by(second[CL])["FINAL"]
    fb = by(first[CL])["FINAL"]
    assert (fb["score"], fa["score"]) == ("28-24", "27-24")
    S.seg()
    S.p("Its title game score moved by one point: twenty-eight, twenty-four became twenty-seven, twenty-four.", "Its title game score moved by 1 point: 28-24 became 27-24.",
        'two(s, f, ["Georgia", "grin"], ["Utah", "set"], -1, K)', "Claude FINAL: first 28-24, try 1 27-24", item=pill("27-24", "Claude's title game"), cue="title")
    S.p("Its champion: still Georgia, over Utah.", "Its champion: still Georgia, over Utah.", 'hc(s, f, "Georgia", "Utah", "grin", 1, K)', f"Claude FINAL try 1: {fa['winner']} over {fa['loser']} {fa['score']}", cue="champion")
    import scorecard as SC
    st = {x["model"]: x["right"] for x in SC.facts(R.FIRST_RUN, {k: r1[k] for k in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]})["standings"]}
    assert st == {CL: 2, GPT: 3, GROK: 3, GEM: 3}, st
    S.p("On the scorecard, it trails the other three by a point.", "On the scorecard, it trails the other 3 by a point.", 'four(s, f, { claude: "dazed" }, -1, K)',
        "scorecard.py standings after round 1 (first picks, the scored ones): Claude 2, GPT 3, Grok 3, Gemini 3", cue="scorecard")
    S.p("Stubborn, or smart?", "Stubborn, or smart?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--print", action="store_true")
    ap.add_argument("--out", default=os.path.join(ROOT, "src/videos"))
    a = ap.parse_args()
    F = facts()
    note = "Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json."
    for S in (episode(F), short_gpt(F), short_claude(F)):
        tl, story, claims = V.render(S, note)
        claims = claims.replace("experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid)",
                                "experiments/runs/cfp-picks-1/<model>/try-1.json and experiments/runs/cfp-repicks-1/<model>/try-N.json (all valid)")
        if a.print:
            words = sum(len(" ".join(p["say"] for p in ps).split()) for ps in S.segs)
            print(f"==== {S.video} ({words} words)")
            for i, ps in enumerate(S.segs):
                print(f"[{i}] " + " ".join(p["say"] for p in ps))
            continue
        d = os.path.join(a.out, S.folder)
        os.makedirs(d, exist_ok=True)
        for n, src in (("timeline.ts", tl), ("story.ts", story), ("claims.md", claims)):
            open(os.path.join(d, n), "w", encoding="utf-8").write(src)
        print("wrote", d)


if __name__ == "__main__":
    main()
