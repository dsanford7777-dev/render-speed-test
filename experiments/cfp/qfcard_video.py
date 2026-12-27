#!/usr/bin/env python3
"""Writes the quarterfinal scorecard (episode QfCard, and the Short QfFlip when there is one) from the real results:

    python3 experiments/cfp/qfcard_video.py [--results test.json] [--out DIR] [--print]
    python3 experiments/cfp/qfcard_video.py --all        every combination of winners, checks only, writes nothing

For each video it writes src/videos/<folder>/timeline.ts (`say` for the voice, `show` for the captions; estimated times
until scripts/align.py replaces them), story.ts (the shots, cut on the narration's words) and claims.md (every sentence
and the fact behind it). Every fact comes from scorecard.facts(): the AIs' official picks in run cfp-picks-1 (try 1), the
real results ("results" in picks-2026.json, or --results for a test) and the real bracket; the one line about GPT changing
its Rose Bowl pick comes from run cfp-repicks-1. A sentence is only written when the facts say it.

It overwrites aligned times: once the voice is aligned, use --out and copy story.ts and claims.md only.
QfFlip exists only when Texas wins the Rose Bowl: GPT had the right pick, was asked again, and changed it.
"""
import argparse, itertools, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import picks  # noqa: E402
import scorecard as sc  # noqa: E402

M, NAME, KEY = sc.MODELS, sc.NAME, sc.KEY
RUN = os.path.join(ROOT, "experiments/runs/cfp-picks-1")
REPICK = os.path.join(ROOT, "experiments/runs/cfp-repicks-1/gpt-6-1-terra")
CL, GP, GK, GE = M
QF = ["QF-PEACH", "QF-FIESTA", "QF-COTTON", "QF-ROSE"]
BOWL = {"QF-FIESTA": "Fiesta Bowl", "QF-COTTON": "Cotton Bowl", "QF-PEACH": "Peach Bowl", "QF-ROSE": "Rose Bowl",
        "SF-ORANGE": "Orange Bowl", "SF-SUGAR": "Sugar Bowl"}
FULL = {CL: "CLAUDE HAIKU 5.5", GP: "GPT-6.1 TERRA", GK: "GROK 4.7", GE: "GEMINI 4 HYDROGEN"}
AICOL = {CL: "#d97745", GP: "#12a37f", GK: "#22222a", GE: "#3f7fe8"}

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def nw(n):
    n = int(n)
    return ONES[n] if n < 20 else (TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10]) if n < 100 else {100: "a hundred"}[n])


def speak(show):
    """captions -> what the voice reads: digits as words, 31-20 as "thirty-one, twenty", AI as A.I."""
    s = re.sub(r"\b(\d+)-(\d+)\b", lambda m: f"{nw(m[1])}, {nw(m[2])}", show)
    s = re.sub(r"\b(\d+)\.(\d)\b", lambda m: f"{nw(m[1])} point {nw(m[2])}", s)
    s = re.sub(r"\b\d+\b", lambda m: nw(m[0]), s)
    s = re.sub(r"(^|[.?!:] )([a-z])", lambda m: m[1] + m[2].upper(), s)
    return re.sub(r"\bAI\b", "A.I.", s)


def names(ms):
    n = [NAME[m] for m in ms]
    return n[0] if len(n) == 1 else ", ".join(n[:-1]) + " and " + n[-1]


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


class Script:
    def __init__(self, video, folder, teams):
        self.video, self.folder, self.teams, self.segs, self.boards = video, folder, teams, [], {}

    def seg(self):
        self.segs.append([])

    def p(self, show, shot, claim, cue=None, item=None):
        """one phrase, its shot (TS over s, f and K, the frame of its cue word) and the fact behind it"""
        self.segs[-1].append({"say": speak(show), "show": show, "shot": shot, "claim": claim, "cue": cue, "item": item})

    def board(self, key, title, lines, col="NAVY"):
        self.boards[key] = (f"{self.folder}_{key}", title, lines, col)
        return key

    # shots
    def bd(self, key, hi, side=1, teams=None):
        x = f", {{ teams: {json.dumps(teams)} }}" if teams else ""
        return f"BR(s, f, {key}({json.dumps(hi)}), {side}, K{x})"

    def screen(self, key, hi, teams=None):
        x = f", {{ teams: {json.dumps(teams)} }}" if teams else ""
        return f"SCREEN(s, f, SB({key}({json.dumps(hi)})), K{x})"

    def hc(self, team, vs, expr, side=1):
        return f'COACH(s, f, "coach@{team}:headset", {6 * side}, "{expr}", {side}, K, {{ teams: {json.dumps([team, vs])} }})'

    def two(self, a, b, side=1, ea="set", eb="set"):
        return f'COACHES(s, f, ["coach@{a}:headset", "{ea}"], ["coach@{b}:headset", "{eb}"], {side}, K, {{ teams: {json.dumps([a, b])} }})'

    def ai(self, m, expr, side=1, teams=None):
        x = f", 0, {{ teams: {json.dumps(teams)} }}" if teams else ""
        return f'HOST(s, f, "ai:{KEY[m]}", "{expr}", {side}, K{x})'

    def four(self, expr=None, side=1):
        return f'DESK(s, f, {json.dumps({"ai:" + KEY[m]: e for m, e in (expr or {}).items()})}, {side}, K)'


def tag(m):
    return {"kind": "tag", "text": FULL[m], "y": 18.2, "bg": AICOL[m]}


def pill(g):
    return {"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104}


def render(S, note):
    cuts, specs, items = [], [], []
    for si, ps in enumerate(S.segs):
        for pi, p in enumerate(ps):
            toks = [norm(t) for t in p["show"].split()]
            cue = norm(p["cue"]) if p["cue"] else toks[0]
            if cue not in toks:
                sys.exit(f"{S.video} {si}.{pi}: cue {cue!r} not in {p['show']!r}")
            before = [norm(t) for q in ps[:pi] for t in q["show"].split()]
            # the cut lands on the phrase's first word; K (the camera kick, the label) on its cue word
            first = f'Wn({si}, "{toks[0]}", {before.count(toks[0]) + 1})'
            k = f'Wn({si}, "{cue}", {before.count(cue) + 1})'
            name = f"s{si}p{pi}"
            cuts.append(f'  // {si}.{pi}: {p["show"]}\n  ["{name}", {"0" if si == pi == 0 else f"A({si})" if pi == 0 else first + " - 2"}],')
            specs.append(f'  // {p["show"]}\n  {name}: (s, f) => {{ const K = {k}; return {p["shot"]}; }},')
            if p["item"]:
                it = ", ".join(f"{a}: {json.dumps(b)}" for a, b in {"key": name, **p["item"]}.items())
                items.append(f'  {{ {it}, f0: {k}, f1: B("{name}") }},')
    boards = [f"const {k} = (hi: number[] = []) => page({json.dumps(a)}, {json.dumps(t)}, {json.dumps(ls)}, hi, {c}, {'true' if len(ls) > 3 else 'false'});"
              for k, (a, t, ls, c) in S.boards.items()]
    nl = "\n"
    story = f'''// {S.video}: written by experiments/cfp/qfcard_video.py from the real results and run cfp-picks-1 (run it again to change
// it). {note}
// The shots are on the shared football set (../easyfb); the boards hold the AIs' official picks and the real results, and
// coaches in team colours stand for the teams named. Every sentence and its source: claims.md.
import {{ FPS, SEG_TIMES, TOTAL, wordAt, words }} from "./timeline";
import {{ makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, aside, Item, Spec, Vid }} from "../easyfb/kit";
import {{ asBoard as SB }} from "../easyfb/bracket";
import {{ page, NAVY, DARKB }} from "../easyfb/boards";

const VID: Vid = {{ name: "{S.video}", teams: {json.dumps(S.teams)} }};
const {{ A, Wn }} = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID);
void SCREEN; void NAVY; void DARKB; void SB; void HOST; void COACHES;

{nl.join(boards)}

const CUTS: [string, number][] = [
{nl.join(cuts)}
];
const SPECS: Record<string, Spec> = {{
{nl.join(specs)}
}};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
{nl.join(items)}
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
'''
    src = open(os.path.join(ROOT, "src/videos/easywins/timeline.ts"), encoding="utf-8").read()
    body = src[src.index("export const FPS"):]
    say = [(" ".join(p["say"] for p in ps), " ".join(p["show"] for p in ps)) for ps in S.segs]
    seg_ts = "export const SEGMENTS: Segment[] = [\n" + "".join(f"  {{ say: {json.dumps(a)}, show: {json.dumps(b)} }},\n" for a, b in say) + "];\n"
    body = re.sub(r"export const SEGMENTS: Segment\[\] = \[\n.*?\n\];\n", lambda m: seg_ts, body, flags=re.S)
    t, st = 0.0, []
    for a, _ in say:
        b = t + len([w for w in re.split(r"[\s-]+", a) if w]) / 3.0
        st.append([round(t, 2), round(b, 2)])
        t = b + 0.35
    body = re.sub(r"// __SEG_TIMES__\n.*?// __END_SEG_TIMES__", lambda m: f"// __SEG_TIMES__\nexport const SEG_TIMES: [number, number][] = {json.dumps(st)};\n// __END_SEG_TIMES__", body, flags=re.S)
    body = re.sub(r"// __WORDS__\n.*?// __END_WORDS__", lambda m: "// __WORDS__\nexport const WORDS: Word[] | null = null;\n// __END_WORDS__", body, flags=re.S)
    tl = f"// {S.video}: the narration, written by experiments/cfp/qfcard_video.py (run it again to change it). {note}\n// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.\n" + body
    claims = [f"# {S.video}: every sentence and its source\n", note + "\n",
              "Sources: official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); results = "
              "\"results\" in experiments/cfp/picks-2026.json (each result's sources are in the commit that added it); seeds, dates, bowls = "
              "picks-2026.json; points = README-picks.md (written before the run). GPT's second answer = experiments/runs/cfp-repicks-1.\n"]
    claims += [f"- \"{p['show']}\" -- {p['claim']}" for ps in S.segs for p in ps]
    return tl, story, "\n".join(claims) + "\n"


# ---------------------------------------------------------------- facts beyond scorecard.facts()
def outlook(f, results):
    """for each AI: can it still finish first (alone, tied) in any outcome of the games left?"""
    by = {m: {g["game"]: g["winner"] for g in picks.official(RUN, m)[1]["games"]} for m in M}
    pts = {s["model"]: s["right"] for s in f["standings"]}
    won = {g: r["winner"] for g, r in results.items()}
    can = {m: {"alone": False, "first": False} for m in M}
    orange, sugar = [won["QF-PEACH"], won["QF-ROSE"]], [won["QF-FIESTA"], won["QF-COTTON"]]
    for o, s in itertools.product(orange, sugar):
        for ch in (o, s):
            real = {"SF-ORANGE": o, "SF-SUGAR": s, "FINAL": ch}
            tot = {m: pts[m] + sum(by[m][g] == w for g, w in real.items()) for m in M}
            top = max(tot.values())
            for m in M:
                if tot[m] == top:
                    can[m]["first"] = True
                    can[m]["alone"] |= list(tot.values()).count(top) == 1
    return can, by


def rose_flip():
    """GPT's Rose Bowl winner over its 3 tries, first run and second run (asked again after round one)"""
    g = lambda p: next(x["winner"] for x in json.load(open(p))["parsed"]["games"] if x["game"] == "QF-ROSE")
    a = [g(os.path.join(RUN, GP, f"try-{i}.json")) for i in (1, 2, 3)]
    b = [g(os.path.join(REPICK, f"try-{i}.json")) for i in (1, 2, 3)]
    assert a == ["Texas"] * 3 and b == ["Wake Forest"] * 3
    return "GPT, QF-ROSE: Texas in 3 of 3 tries of cfp-picks-1, Wake Forest in 3 of 3 tries of cfp-repicks-1 (asked again Dec 19, after round one)"


def allpicks(g):
    return f"official picks {g['id']}: " + "; ".join(f"{NAME[m]} {g['picks'][m]['winner']} {g['picks'][m]['score']} over {g['picks'][m]['loser']}, sure {g['picks'][m]['confidence']}" for m in M)


def margin_line(S, g):
    """how the scores compare, for a game the AIs got right (only AIs that had both teams right)"""
    w, l = picks.points(g["score"])
    ok = [m for m in g["right"] if g["picks"][m]["off"] is not None]
    if not ok:
        return
    mar = {m: (lambda a, b: a - b)(*picks.points(g["picks"][m]["score"])) for m in ok}
    T = [g["winner"], g["loser"]]
    if g["exact"]:
        ex = g["exact"]
        S.p(f"{names(ex)} had the exact score.", S.ai(ex[0], "grin", 1, T), f"official pick {g['id']} = the real {g['score']}: {names(ex)}", item=tag(ex[0]))
    elif len(ok) > 1 and w - l > max(mar.values()):
        S.p(f"No AI saw it being that easy. The biggest margin was {max(mar.values())}.", S.ai(max(mar, key=mar.get), "set", 1, T),
            f"real margin {w - l}; predicted margins {', '.join(f'{NAME[m]} {v}' for m, v in mar.items())}", cue="margin")
    elif len(ok) > 1 and w - l < min(mar.values()):
        S.p("Every AI thought it would be easier than that.", S.four(side=-1), f"real margin {w - l}; predicted margins {', '.join(f'{NAME[m]} {v}' for m, v in mar.items())}", cue="easier")
    else:
        c = g["closest"]
        sco = {g["picks"][m]["score"] for m in c}
        if len(sco) == 1:
            S.p(f"Closest guess: {names(c)}, {sco.pop()}.", S.ai(c[0], "grin", 1, T), f"fewest points off, team by team ({g['picks'][c[0]]['off']}): {names(c)}", item=tag(c[0]) if len(c) == 1 else None)


# ---------------------------------------------------------------- the episode
def episode(f, results):
    G = {g["id"]: g for g in f["games"]}
    P, F, C, R = (G[k] for k in QF)
    ga_out, ut_out, nd_out, tx = P["winner"] == "BYU", F["winner"] == "Miami", C["winner"] == "Iowa", R["winner"] == "Texas"
    can, by = outlook(f, results)
    flip = rose_flip()
    S = Script("QfCard", "qfcard", [P["winner"], F["winner"]])
    champs = {s["model"]: s["champion"] for s in f["standings"]}
    assert champs == {CL: "Georgia", GP: "Georgia", GK: "Utah", GE: "Georgia"}
    champ_claim = "official champions: " + ", ".join(f"{NAME[m]} {t}" for m, t in champs.items())
    dz = lambda ms: {m: ("dazed" if m in ms else "grin") for m in M}

    # 0: the hook: the setup, then the verdict
    S.seg()
    S.p("4 AI models picked every College Football Playoff game before kickoff.", S.four({GP: "grin"}), "run cfp-picks-1, made Dec 10; the first game was Dec 18", cue="picked")
    if ga_out:
        S.p("3 of them had Georgia winning it all.", S.hc("Georgia", "BYU", "neutral", -1), champ_claim, cue="georgia")
        S.p("BYU just ended that.", S.hc("BYU", "Georgia", "grin", 1), f"result QF-PEACH: BYU {P['score']}", cue="ended")
        if ut_out:
            S.p("The other one had Utah. Utah is out too.", S.hc("Utah", "Miami", "dazed", -1), f"Grok's champion; result QF-FIESTA: Miami {F['score']}", cue="out")
    elif ut_out:
        S.p("All 4 had Utah winning the Fiesta Bowl. Grok had Utah winning it all.", S.hc("Utah", "Miami", "neutral", -1),
            "official picks: Utah wins QF-FIESTA in all four; " + champ_claim, cue="utah")
        S.p("Miami just ended that.", S.hc("Miami", "Utah", "grin", 1), f"result QF-FIESTA: Miami {F['score']}", cue="ended")
    elif nd_out:
        S.p("All 4 had Notre Dame winning the Cotton Bowl.", S.hc("Notre Dame", "Iowa", "neutral", -1), allpicks(C), cue="notre")
        S.p("Iowa won, and that makes twice Iowa has fooled every one of them.", S.hc("Iowa", "Notre Dame", "grin", 1),
            f"result QF-COTTON: Iowa {C['score']}; R1-6v11: Iowa {G['R1-6v11']['score']}, no AI had Iowa", cue="twice")
    else:
        S.p("Only one of them had Texas beating Wake Forest.", S.ai(GP, "set", 1, ["Texas", "Wake Forest"]), allpicks(R), cue="texas", item=tag(GP))
        if tx:
            S.p("Texas won, and now GPT is alone in first.", S.hc("Texas", "Wake Forest", "grin", -1), f"result QF-ROSE: Texas {R['score']}; standings", cue="alone")
        else:
            S.p("Texas lost, and GPT just dropped out of first.", S.hc("Texas", "Wake Forest", "dazed", -1), f"result QF-ROSE: Wake Forest {R['score']}; GPT shared first after round one", cue="dropped")

    # 1: the rules and where they stood
    RULES = S.board("rules", "THE RULES", ["RIGHT WINNER: 1 POINT", "11 GAMES", "FIRST PICKS ONLY"], "DARKB")
    R1 = S.board("r1", "AFTER ROUND 1", ["GPT: 3 OF 4", "GROK: 3 OF 4", "GEMINI: 3 OF 4", "CLAUDE: 2 OF 4"])
    S.seg()
    S.p("The rules are simple. Get the winner right, get 1 point.", S.bd(RULES, [0]), "README-picks.md: one point per game", cue="1")
    S.p("There are 11 games, and only the first picks count.", S.bd(RULES, [1, 2], -1), "README-picks.md: 11 games; try 1 is official", cue="first")
    S.p("After round 1, GPT, Grok and Gemini had 3. Claude had 2.", S.screen(R1, [0, 1, 2]), "first-round results against the official picks (scorecard.py)", cue="3")

    # the games, the most argued about first
    def who(g):
        k = g["id"].split("-")[1].lower()
        return S.board("who" + k, f"{BOWL[g['id']].upper()} PICKS", [f"{NAME[m].upper()}: {g['picks'][m]['winner'].upper()} {g['picks'][m]['score']}" for m in M]), [i for i, m in enumerate(M) if g["picks"][m]["right"]]

    def opening(g, first, side):
        a, b = {"QF-ROSE": ("Wake Forest", "Texas"), "QF-PEACH": ("Georgia", "BYU"), "QF-FIESTA": ("Utah", "Miami"), "QF-COTTON": ("Notre Dame", "Iowa")}[g["id"]]
        lead = "Start with the" if first else "The"
        S.p(f"{lead} {BOWL[g['id']]}, {a} against {b}.", S.two(a, b, side), f"picks-2026.json {g['id']}")
        S.p(f"{g['winner']} won, {g['score']}{', in ' + g['ot'] if g.get('ot') else ''}.", S.hc(g["winner"], g["loser"], "grin", side), f"result {g['id']}: {g['winner']} {g['score']} over {g['loser']}", cue="won", item=pill(g))

    def rose(first, side):
        g, T = R, [R["winner"], R["loser"]]
        W, hi = who(g)
        opening(g, first, side)
        S.p("It's the only quarterfinal they disagreed on.", S.bd(W, hi, -side, T), allpicks(g) + "; the other three quarterfinals: same winner in all four", cue="disagreed")
        if tx:
            S.p("GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule.", S.ai(GP, "grin", side, T),
                "gpt try-1 QF-ROSE why: 'Texas won at Tennessee and faced a tougher slate'; the win: Texas 20-17, Sep 26 (games.csv)", cue="alone", item=tag(GP))
            S.p("Grok took Wake Forest for 3 words: \"Wake better record.\"", S.ai(GK, "dazed", -side, T), "grok try-1 QF-ROSE why: 'Wake better record'", cue="3", item=tag(GK))
            S.p("But here's the twist. We asked again after round 1, and GPT switched to Wake Forest.", S.hc("Wake Forest", "Texas", "dazed", side), flip, cue="switched")
            S.p("First picks count, so it keeps the point.", S.four({GP: "grin"}, -side), "README-picks.md: only the official picks of cfp-picks-1 are scored", cue="point")
        else:
            S.p("Claude, Grok and Gemini took Wake Forest. Gemini liked the offense, 42.6 points a game.", S.ai(GE, "grin", side, T),
                "gemini try-1 QF-ROSE why: 'Wake Forest's 42.6 points-per-game offense'; 554 points in 13 games", cue="gemini", item=tag(GE))
            S.p("GPT stood alone with Texas.", S.ai(GP, "dazed", -side, T), allpicks(g), cue="alone", item=tag(GP))
            S.p("We asked again after round 1, and GPT switched to Wake Forest.", S.hc("Wake Forest", "Texas", "grin", side), flip, cue="switched")
            S.p("Too late. First picks count.", S.four({GP: "dazed"}, -side), "README-picks.md: only the official picks of cfp-picks-1 are scored", cue="late")
            margin_line(S, g)

    def peach(first, side):
        g, T = P, [P["winner"], P["loser"]]
        W, hi = who(g)
        opening(g, first, side)
        if ga_out:
            S.p("All 4 had Georgia. Nobody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="nobody")
            S.p("Gemini was 85 out of 100 sure. It said Georgia would \"easily handle BYU.\"", S.ai(GE, "dazed", side, T),
                "gemini try-1 QF-PEACH: confidence 85; why: 'Georgia's dominant offense and defense easily handle BYU'", cue="85", item=tag(GE))
            S.p("Claude never had BYU getting this far.", S.ai(CL, "dazed", -side, T), "claude try-1 R1-8v9: Indiana", cue="never", item=tag(CL))
            S.p("And 3 AI models just lost their champion.", S.four(dz([CL, GP, GE]), side), champ_claim, cue="champion")
        else:
            S.p("All 4 had Georgia, so everybody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="everybody")
            margin_line(S, g)

    def fiesta(first, side):
        g, T = F, [F["winner"], F["loser"]]
        W, hi = who(g)
        opening(g, first, side)
        if ut_out:
            S.p("All 4 had Utah. Nobody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="nobody")
            S.p("Grok was 85 out of 100 sure. Its whole reason: \"Utah undefeated 13-0.\"", S.ai(GK, "dazed", side, T), "grok try-1 QF-FIESTA: confidence 85; why: 'Utah undefeated 13-0'", cue="85", item=tag(GK))
            S.p("GPT was the least sure. It said Miami's win at Wake Forest made this one close.", S.ai(GP, "set", -side, T),
                "gpt try-1 QF-FIESTA: confidence 53, the lowest of the four; why: 'Miami's win at Wake Forest makes this close'", cue="least", item=tag(GP))
            S.p("Grok just lost its champion. Claude just lost its finalist.", S.four(dz([GK, CL]), side), champ_claim + "; claude FINAL: Georgia over Utah", cue="champion")
        else:
            S.p("All 4 had Utah, so everybody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="everybody")
            S.p("Grok was the surest, at 85 out of 100.", S.ai(GK, "grin", side, T), "confidence QF-FIESTA: " + ", ".join(f"{NAME[m]} {g['picks'][m]['confidence']}" for m in M), cue="85", item=tag(GK))
            margin_line(S, g)

    def cotton(first, side):
        g, T = C, [C["winner"], C["loser"]]
        W, hi = who(g)
        opening(g, first, side)
        if nd_out:
            S.p("All 4 had Notre Dame. Nobody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="nobody")
            S.p("No AI even had Iowa in this game. They all expected Tennessee.", S.hc("Iowa", "Notre Dame", "smile", side), "official picks R1-6v11: Tennessee in all four; Iowa won it 25-24", cue="iowa")
            S.p("GPT and Gemini just lost a finalist.", S.four(dz([GP, GE]), -side), "gpt and gemini FINAL: Georgia over Notre Dame", cue="finalist")
        else:
            S.p("All 4 had Notre Dame, so everybody gets the point.", S.bd(W, hi, -side, T), allpicks(g), cue="everybody")
            S.p("They all expected Tennessee here, not Iowa. But only the winner counts.", S.hc("Iowa", "Notre Dame", "dazed", side),
                "official picks QF-COTTON: Notre Dame over Tennessee in all four; README-picks.md: a later-round pick counts whoever the opponent was", cue="tennessee")

    fn = {"QF-ROSE": rose, "QF-PEACH": peach, "QF-FIESTA": fiesta, "QF-COTTON": cotton}
    order = [k for k, out in (("QF-PEACH", ga_out), ("QF-FIESTA", ut_out), ("QF-COTTON", nd_out)) if out] + ["QF-ROSE"]
    order += [k for k in ("QF-FIESTA", "QF-PEACH", "QF-COTTON") if k not in order]
    for i, k in enumerate(order):
        S.seg()
        fn[k](i == 0, 1 if i % 2 == 0 else -1)

    # the standings
    st = sorted(f["standings"], key=lambda s: (-s["right"], M.index(s["model"])))
    groups = [(n, [s["model"] for s in g]) for n, g in itertools.groupby(st, key=lambda s: s["right"])]
    stand_claim = "standings: " + "; ".join(f"{NAME[s['model']]} {s['right']} of {s['played']}" for s in st)
    STAND = S.board("stand", "AFTER 8 GAMES", [f"{NAME[s['model']].upper()}: {s['right']} OF 8" for s in st])
    assert all(s["played"] == 8 for s in st)
    S.seg()
    n0, lead = groups[0]
    assert len(lead) in (1, 2)
    S.p(f"So, 8 games in, {names(lead)} {'leads' if len(lead) == 1 else 'lead'} with {n0}.", S.bd(STAND, list(range(len(lead)))), stand_claim, cue=NAME[lead[0]])
    k = len(lead)
    rest = []
    for n, ms in groups[1:]:
        rest.append(f"{names(ms)} {'has' if len(ms) == 1 else 'have'} {n}")
    S.p(". ".join(rest) + ".", S.screen(STAND, list(range(k, 4))), stand_claim, cue=str(groups[1][0]))
    alive = [s["model"] for s in st if s["alive"]]
    CH = S.board("champs", "CHAMPION PICKS", [f"{NAME[m].upper()}: {champs[m].upper()}{'' if m in alive else ' (OUT)'}" for m in M])
    hi = [i for i, m in enumerate(M) if m in alive]
    if len(alive) == 4:
        S.p("And every champion pick is still alive: Georgia for 3 of them, Utah for Grok.", S.bd(CH, hi, -1), champ_claim, cue="alive")
    elif alive == [GK]:
        S.p("And Grok is the only one with a champion left: Utah.", S.bd(CH, hi, -1), champ_claim, cue="champion")
    elif alive:
        S.p(f"Only Grok has no champion left. The other 3 still have Georgia.", S.bd(CH, hi, -1), champ_claim, cue="champion")
    else:
        S.p("And not one of them has a champion left.", S.bd(CH, hi, -1), champ_claim, cue="champion")

    # the semifinals and who can still win
    S.seg()
    a, b, c, d = P["winner"], R["winner"], F["winner"], C["winner"]
    S.p(f"3 games left. The Orange Bowl is {a} against {b}.", S.two(a, b), "picks-2026.json SF-ORANGE, 2027-01-14", cue="orange")
    assert all(by[m]["SF-ORANGE"] == "Georgia" for m in M)
    S.p(f"The Sugar Bowl is {c} against {d}.", S.two(c, d, -1), "picks-2026.json SF-SUGAR, 2027-01-15", cue="sugar")
    sugar_claim = "official picks SF-SUGAR: Utah for Claude and Grok, Notre Dame for GPT and Gemini"
    assert [by[m]["SF-SUGAR"] for m in M] == ["Utah", "Notre Dame", "Utah", "Notre Dame"]
    if not ut_out and not nd_out:
        S.p("That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame.", S.four({GK: "grin", GP: "set"}), sugar_claim, cue="splits")
    elif not ut_out:
        S.p("Only Claude and Grok have a live pick there: Utah.", S.four(dz([GP, GE])), sugar_claim, cue="live")
    elif not nd_out:
        S.p("Only GPT and Gemini have a live pick there: Notre Dame.", S.four(dz([CL, GK])), sugar_claim, cue="live")
    else:
        S.p("Not one AI had either of those teams winning it.", S.four(dz(M)), sugar_claim, cue="either")
    out = [m for m in M if not can[m]["first"]]
    can_claim = "all 8 outcomes of the last 3 games tried (qfcard_video.py outlook): can finish first or tied for first: " + ", ".join(NAME[m] for m in M if can[m]["first"])
    if not out:
        S.p("And all 4 can still finish first, or tie for it.", S.bd(STAND, [0, 1, 2, 3], -1), can_claim, cue="first")
    else:
        live = [m for m in M if m not in out]
        if len(live) == 1:
            S.p(f"And the math is done: nobody can catch {names(live)}.", S.ai(live[0], "grin"), can_claim, cue="catch", item=tag(live[0]))
        else:
            S.p(f"And {names(out)} can't finish first anymore.", S.ai(out[0], "dazed") if len(out) == 1 else S.four(dz(out)), can_claim, cue="first", item=tag(out[0]) if len(out) == 1 else None)

    # the question, then the next experiment
    S.seg()
    S.p(f"So it's {a}, {b}, {c} or {d}. Who are you taking?", S.four({CL: "smile", GP: "grin", GK: "smile", GE: "grin"}, -1), "the four quarterfinal winners", cue="who")
    S.p("Next, we give Alabama Boise State's spot.", f'aside({S.hc("Alabama", "Boise State", "smile", 1)}, 0.3)', "episode planned for Jan 3 (run cfp-swapin-alabama-1); drop this line if that episode moves", cue="alabama")
    return S


# ---------------------------------------------------------------- the Short: the right pick, taken back
def short(f, results):
    G = {g["id"]: g for g in f["games"]}
    R = G["QF-ROSE"]
    if R["winner"] != "Texas":
        return None
    flip = rose_flip()
    S = Script("QfFlip", "qfflip", ["Texas", "Wake Forest"])
    T = ["Texas", "Wake Forest"]
    TWO = S.board("two", "GPT, ROSE BOWL", ["FIRST TIME:", "TEXAS, 3 OF 3", "ASKED AGAIN:", "WAKE FOREST, 3 OF 3"])
    WHY = S.board("why", "GPT, SECOND TIME", ["\"PROLIFIC OFFENSE\"", "\"ACC TITLE\"", "\"12-1 RECORD\""], "DARKB")
    S.seg()
    S.p("GPT had Texas winning the Rose Bowl. Then it talked itself out of it.", S.ai(GP, "set", 1, T), flip, cue="talked", item=tag(GP))
    S.p(f"Texas won, {R['score']}.", S.hc("Texas", "Wake Forest", "grin", -1), f"result QF-ROSE: Texas {R['score']}", cue="won", item=pill(R))
    S.seg()
    S.p("Before the playoff, we asked 3 times. GPT said Texas every time.", S.bd(TWO, [1], 1, T), flip, cue="texas")
    S.p("The other 3 AI models all had Wake Forest.", S.four({GP: "grin"}, -1), allpicks(R), cue="wake")
    S.seg()
    S.p("Then Texas beat Boise State by 26.", S.hc("Texas", "Boise State", "grin", 1), f"result R1-5v12: Texas {G['R1-5v12']['score']}", cue="26")
    assert G["R1-5v12"]["score"] == "44-18"
    S.p("We showed GPT that score and asked again. 3 out of 3 times, it switched to Wake Forest.", S.bd(TWO, [3], -1, T), flip + "; the prompt of cfp-repicks-1 showed the four first-round results", cue="switched")
    S.p("Its reasons: the offense, the ACC title, and the record.", S.bd(WHY, [0, 1, 2], 1, T),
        "gpt cfp-repicks-1 try-1 QF-ROSE why: 'Wake Forest's prolific offense, ACC title and 12-1 record give it a narrow edge over Texas.'", cue="offense")
    S.seg()
    S.p("Luckily for GPT, we only score the first picks. So it gets the point.", S.ai(GP, "grin", -1, T), "README-picks.md: only cfp-picks-1 is scored", cue="point", item=tag(GP))
    S.p("Do you stick with your first pick, or change it?", 'aside(' + S.four({CL: "smile", GP: "grin", GK: "smile", GE: "grin"}) + ', 0.3)', "question to viewers", cue="first")
    for ps in S.segs:
        for p in ps:
            p["say"] = p["say"].replace("ACC", "A-C-C")
    return S


# ---------------------------------------------------------------- the upload drafts (titles are a start: read them again)
def drafts(f, out):
    G = {g["id"]: g for g in f["games"]}
    P, F, C, R = (G[k] for k in QF)
    ga, ut, nd, tx = P["winner"] == "BYU", F["winner"] == "Miami", C["winner"] == "Iowa", R["winner"] == "Texas"
    title = ("Every AI's Champion Is Out of the Playoff" if ga and ut else "3 of 4 AIs Picked Georgia to Win It All. BYU Ended That" if ga else
             "All 4 AIs Picked Utah. Miami Won" if ut else "Iowa Fooled Every AI. Again" if nd else
             "Only 1 AI Picked Texas in the Rose Bowl. Texas Won" if tx else "Only 1 AI Picked Texas in the Rose Bowl. Texas Lost")
    def line(g):
        r = g["right"]
        who = "All four AIs had " + g["winner"] if len(r) == 4 else "All four AIs had " + g["loser"] if not r else f"{names(r)} had {g['winner']}. {names([m for m in M if m not in r])} had {g['loser']}"
        return f"{BOWL[g['id']]}: {g['winner']} {g['score']} over {g['loser']}{' in ' + g['ot'] if g.get('ot') else ''}. {who}."
    st = sorted(f["standings"], key=lambda s: (-s["right"], M.index(s["model"])))
    tags = ["ai", "shorts", "college football", "college football playoff", "cfp", "cfp quarterfinals", "playoff predictions", "rose bowl", "peach bowl", "fiesta bowl",
            "cotton bowl", "georgia", "byu", "utah", "miami", "notre dame", "iowa", "wake forest", "texas", "claude", "chatgpt", "gemini", "grok", "ai runs everything"]
    fine = ("The fine print:\n- The picks were made on December 10, before the first playoff game, and nothing was changed after. The scores are the real final scores.\n"
            "- One point per right winner, whoever the opponent was. Only each AI's first set of picks counts.\n"
            "- GPT's second Rose Bowl pick is from a separate test after round one. It is not scored.\n"
            "- Claude ran as its smallest model, Haiku 5.5. The others: GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen.\n\nThe scenes are an animation of the picks and the real results.\n\n"
            "#ai #collegefootball #cfp #claude #chatgpt #gemini #grok #shorts")
    base = {"release": "FILL", "channel": "ai", "channelId": "UCx1xmhy5MastJ1ug1-KqygA"}
    ep = {**base, "title": title + ". #ai #shorts", "description": "Before the College Football Playoff started, four AI models picked the winner of all 11 games: https://youtu.be/sKekbCgavf0\n"
          "The quarterfinals are done. Here is the score.\n\n" + "\n".join(line(G[k]) for k in ("QF-FIESTA", "QF-COTTON", "QF-PEACH", "QF-ROSE")) +
          "\n\nAfter 8 of 11 games: " + ", ".join(f"{NAME[s['model']]} {s['right']}" for s in st) + ".\nChampion picks: Georgia for Claude, GPT and Gemini, Utah for Grok.\n\n" + fine,
          "tags": tags, "publishAt": "2027-01-02T10:00:00-06:00", "thumbnail": "thumbs/covers/QfCard.jpg", "comment": "Did your bracket survive the quarterfinals better than theirs?"}
    sh = {**base, "title": "GPT Picked Texas. Then It Changed Its Mind. #ai #shorts", "description": "Before the playoff, GPT-6.1 Terra had Texas winning the Rose Bowl in 3 of 3 tries. After Texas beat Boise State 44-18 we asked "
          f"again, and it switched to Wake Forest, 3 of 3. Texas won {R['score']}.\n\nThe full scorecard: EPISODE-LINK\n\nThe first pick is the one we score. The second is from a separate test after round one.\n"
          "The scenes are an animation of the picks and the real result.\n\n#ai #collegefootball #texas #rosebowl #chatgpt #shorts",
          "tags": ["ai", "shorts", "texas", "texas longhorns", "wake forest", "rose bowl", "college football playoff", "chatgpt", "gpt", "ai runs everything"],
          "publishAt": "2027-01-02T16:00:00-06:00", "thumbnail": "thumbs/covers/QfFlip.jpg", "comment": "First pick or second guess: which one do you trust?"}
    os.makedirs(out, exist_ok=True)
    for n, d in [("QfCard", ep)] + ([("QfFlip", sh)] if tx else []):
        json.dump(d, open(os.path.join(out, f"upload-{n}.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
        print(n, "title:", d["title"], len(d["title"]))


def check(S):
    text = " ".join(p["show"] for ps in S.segs for p in ps)
    say = " ".join(p["say"] for ps in S.segs for p in ps)
    assert not re.search(r"\bAIs\b|\bAI\b", say) and not re.search(r"\d", say), say
    hook = len(" ".join(p["show"] for p in S.segs[0]).split())
    short_shots = [p["show"] for ps in S.segs for p in ps if len(re.split(r"[\s-]+", p["say"])) < 4]
    return len(text.split()), len(say), hook, short_shots


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--results")
    ap.add_argument("--out", default=os.path.join(ROOT, "src/videos"))
    ap.add_argument("--print", action="store_true", dest="show")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--drafts", help="also write the upload drafts into this folder")
    a = ap.parse_args()
    base = picks.BRACKET["results"]
    if a.all:
        for w in itertools.product(("Georgia", "BYU"), ("Utah", "Miami"), ("Notre Dame", "Iowa"), ("Wake Forest", "Texas")):
            for score in ("31-20", "24-23", "45-10", "34-20"):
                res = {k: v for k, v in base.items() if k.startswith("R1")}
                for gid, win, pair in zip(QF, w, (("Georgia", "BYU"), ("Utah", "Miami"), ("Notre Dame", "Iowa"), ("Wake Forest", "Texas"))):
                    res[gid] = {"winner": win, "loser": next(t for t in pair if t != win), "score": score}
                f = sc.facts(RUN, res)
                E = episode(f, res)
                render(E, "test")
                n, c, h, sh = check(E)
                X = short(f, res)
                x = check(X)[:3] if X else None
                if X:
                    render(X, "test")
                if score == "31-20" or h > 45:
                    print(f"{'/'.join(w):42} {n} words, {c} letters, hook {h}; short {x}; " + ", ".join(f"{NAME[s['model']]} {s['right']}" for s in f["standings"]), "| tiny:", sh)
        return
    res = json.load(open(a.results, encoding="utf-8")) if a.results else base
    if not all(k in res for k in QF):
        sys.exit("not all four quarterfinals have a result yet")
    note = f"TEST RESULTS from {os.path.basename(a.results)}, not real." if a.results else "Results: picks-2026.json."
    f = sc.facts(RUN, res)
    if a.drafts:
        drafts(f, a.drafts)
    for S in (episode(f, res), short(f, res)):
        if S is None:
            print("no Short: Texas did not win, so GPT's change of mind is not a missed right pick")
            continue
        n, c, h, sh = check(S)
        print(f"== {S.video}: {n} words, {c} letters to the voice, hook {h} words; very short shots: {sh}")
        if a.show:
            for i, ps in enumerate(S.segs):
                print(f"{i}: " + " ".join(p["show"] for p in ps))
            continue
        d = os.path.join(a.out, S.folder)
        os.makedirs(d, exist_ok=True)
        for name, text in zip(("timeline.ts", "story.ts", "claims.md"), render(S, note)):
            open(os.path.join(d, name), "w", encoding="utf-8").write(text)


if __name__ == "__main__":
    main()
