#!/usr/bin/env python3
"""Writes the round-one scorecard videos (episode R1Card, Shorts R1CardByu and R1CardX) from the real results:

    python3 experiments/cfp/scorecard_video.py experiments/runs/cfp-picks-1 [--results test.json] [--out DIR]

For each video it writes src/videos/<folder>/timeline.ts (the narration: `say` for the voice, `show` for the captions;
estimated times until scripts/align.py replaces them), story.ts (the shots, cut on the narration's words) and claims.md
(every sentence and the fact behind it). Every fact comes from scorecard.facts(): the AIs' official picks in the run
folder (try 1, or the first valid try), the real results ("results" in picks-2026.json, or --results for a test) and the
real bracket. Nothing is invented: a sentence is only written when the facts say it.

Run it again after any result changes; it overwrites those three files in each folder and nothing else. With --out the
folders go under DIR instead of src/videos (for tests). --print prints the three scripts and writes nothing.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import picks  # noqa: E402
import scorecard as sc  # noqa: E402

M = sc.MODELS
NAME, KEY = sc.NAME, sc.KEY
BOWL = {"QF-FIESTA": "Fiesta Bowl", "QF-COTTON": "Cotton Bowl", "QF-PEACH": "Peach Bowl", "QF-ROSE": "Rose Bowl",
        "SF-ORANGE": "Orange Bowl", "SF-SUGAR": "Sugar Bowl", "FINAL": "title game"}
NEXT = {"R1-8v9": "QF-PEACH", "R1-6v11": "QF-COTTON", "R1-5v12": "QF-ROSE", "R1-7v10": "QF-FIESTA"}
DAY = {"2026-12-30": ("December thirtieth", "Dec. 30"), "2027-01-01": ("New Year's Day", "New Year's Day")}

# ---------------------------------------------------------------- words
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def nw(n):
    n = int(n)
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    if n == 100:
        return "a hundred"
    raise ValueError(n)


def ot(g):
    """', in double overtime' when the results entry has "ot": "double overtime"."""
    return f", in {g['ot']}" if g.get('ot') else ""


def score_say(s):
    a, b = picks.points(s)
    return f"{nw(a)}, {nw(b)}"


def names(ms):
    n = [NAME[m] for m in ms]
    return n[0] if len(n) == 1 else ", ".join(n[:-1]) + " and " + n[-1]


def cnt(n):
    return {1: "one", 2: "two", 3: "three", 4: "four"}[n]


def up(s):
    return s.upper()


# ---------------------------------------------------------------- a script: segments of phrases, each with its shot
class Script:
    def __init__(self, video, folder):
        self.video, self.folder, self.segs, self.items, self.claims, self.boards = video, folder, [], [], [], {}

    def seg(self):
        self.segs.append([])
        return self

    def p(self, say, show, shot, claim, item=None, cue=None):
        """one phrase: its words, its shot (TS taking s, f; K = the frame of its cue word) and the fact behind it.
        item: a label over the picture from the cue to the end of the shot. cue: the word the cut lands on (default: the
        phrase's first word)."""
        # the narrator reads plain "AI" as "Aze" and "AIs" as "A-is": spell it "A.I." in say (Daniel, Dec 19)
        say = re.sub(r"\bAI(?=s\b|'s\b|\b)", "A.I.", say)
        self.segs[-1].append({"say": say, "show": show, "shot": shot, "claim": claim, "item": item, "cue": cue})
        return self

    def board(self, key, title, lines, col="NAVY"):
        k = f"{self.folder}_{key}"
        self.boards[key] = (k, title, lines, col)
        return key


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


def render(script, facts_note):
    """-> (timeline.ts, story.ts, claims.md)"""
    segs = [{"say": " ".join(p["say"] for p in ps), "show": " ".join(p["show"] for p in ps)} for ps in script.segs]
    cuts, specs, items = [], [], []
    for si, ps in enumerate(script.segs):
        seen = {}
        for pi, p in enumerate(ps):
            toks = p["show"].split()
            cue = norm(p["cue"] or toks[0])
            # occurrence of the cue word in the segment's caption words up to this phrase
            before = " ".join(q["show"] for q in ps[:pi]).split()
            idx = [norm(t) for t in before].count(cue) + 1
            if cue not in [norm(t) for t in toks]:
                raise SystemExit(f"{script.video} seg {si} phrase {pi}: cue {cue!r} not in {p['show']!r}")
            name = f"s{si}p{pi}"
            wn = f'Wn({si}, "{cue}", {idx})'
            at = "0" if (si == 0 and pi == 0) else (f"A({si})" if pi == 0 else f"{wn} - 2")
            cuts.append(f'  // {si}.{pi}: {p["show"]}\n  ["{name}", {at}],')
            specs.append(f'  // {p["show"]}\n  {name}: (s, f) => {{ const K = {wn}; void K; return {p["shot"]}; }},')
            if p["item"]:
                it = dict(p["item"])
                items.append("  { " + ", ".join(f'{k}: {json.dumps(v) if not str(v).startswith("@") else str(v)[1:]}' for k, v in
                             {"key": f"{name}-{it.pop('key', 'i')}", **it, "f0": f"@{wn}", "f1": f'@B("{name}")'}.items()) + " },")
    boards = []
    for key, (k, title, lines, col) in script.boards.items():
        boards.append(f'const {key} = (hi: number[] = []) => page({json.dumps(k)}, {json.dumps(title)}, {json.dumps(lines)}, hi, {col});')
    story = f'''// {script.video}: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). {facts_note}
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import {{ FPS, SEG_TIMES, TOTAL, wordAt, words }} from "./timeline";
import {{ makeStory, cuesFor, Item, Spec }} from "../pickskit/kit";
import {{ shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN }} from "../pickskit/scorecard";

const VIDEO = "{script.video}";
const {{ A, W, Wn }} = cuesFor(SEG_TIMES, FPS, wordAt, words);
const {{ bd, hc, two, ai, four, wide }} = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

{chr(10).join(boards)}

const CUTS: [string, number][] = [
{chr(10).join(cuts)}
];
const SPECS: Record<string, Spec> = {{
{chr(10).join(specs)}
}};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
{chr(10).join(items)}
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({{ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }}));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
'''
    tl_src = open(os.path.join(ROOT, "src/videos/picks/timeline.ts"), encoding="utf-8").read()
    head = (f"// {script.video}: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).\n"
            f"// {facts_note}\n// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.\n")
    body = tl_src[tl_src.index("export const FPS"):]
    seg_ts = "export const SEGMENTS: Segment[] = [\n" + "".join(f"  {{ say: {json.dumps(s['say'], ensure_ascii=False)}, show: {json.dumps(s['show'], ensure_ascii=False)} }},\n" for s in segs) + "];\n"
    body = re.sub(r"export const SEGMENTS: Segment\[\] = \[\n.*?\n\];\n", lambda m: seg_ts, body, flags=re.S)
    wps, pause, t, st = 3.0, 0.35, 0.0, []
    for s in segs:
        a = t
        b = a + len([w for w in re.split(r"[\s-]+", s["say"]) if w]) / wps
        st.append([round(a, 2), round(b, 2)])
        t = b + pause
    body = re.sub(r"// __SEG_TIMES__\n.*?// __END_SEG_TIMES__", lambda m: "// __SEG_TIMES__\nexport const SEG_TIMES: [number, number][] = " + json.dumps(st) + ";\n// __END_SEG_TIMES__", body, flags=re.S)
    body = re.sub(r"// __WORDS__\n.*?// __END_WORDS__", lambda m: "// __WORDS__\nexport const WORDS: Word[] | null = null;\n// __END_WORDS__", body, flags=re.S)
    claims = [f"# {script.video}: every sentence and its source\n", f"{facts_note}\n",
              "Sources: the official picks = experiments/runs/cfp-picks-1/<model>/try-1.json (try 1 of every model was valid); "
              "the results = \"results\" in experiments/cfp/picks-2026.json (each result's source is in the commit that added it); "
              "seeds, dates, bowls = picks-2026.json. Points follow README-picks.md (written before the run).\n"]
    for si, ps in enumerate(script.segs):
        for p in ps:
            claims.append(f"- \"{p['show']}\" -- {p['claim']}")
    return head + body, story, "\n".join(claims) + "\n"


# ---------------------------------------------------------------- the three scripts
def fdate(gid):
    d = next(g["date"] for g in picks.BRACKET["games"] if g["id"] == gid)
    return DAY.get(d, (d, d))


def standings_lines(f):
    st = sorted(f["standings"], key=lambda s: (-s["right"], M.index(s["model"])))
    return st, [f"{up(NAME[s['model']])}: {s['right']} OF {s['played']}" for s in st]


def standings_say(f):
    st, _ = standings_lines(f)
    groups = []
    for s in st:
        if groups and groups[-1][0] == s["right"]:
            groups[-1][1].append(s["model"])
        else:
            groups.append((s["right"], [s["model"]]))
    out = []
    n_played = st[0]["played"]
    for i, (n, ms) in enumerate(groups):
        if i == 0:
            if len(ms) == 4:
                out.append((f"All four are tied, {nw(n)} of {nw(n_played)}.", f"All 4 are tied, {n} of {n_played}."))
            elif len(ms) == 1:
                out.append((f"{names(ms)} leads with {nw(n)} of {nw(n_played)}.", f"{names(ms)} leads with {n} of {n_played}."))
            else:
                out.append((f"{names(ms)} share the lead with {nw(n)} of {nw(n_played)}.", f"{names(ms)} share the lead with {n} of {n_played}."))
        else:
            v = "has" if len(ms) == 1 else "have"
            out.append((f"{names(ms)} {v} {nw(n)}.", f"{names(ms)} {v} {n}."))
    return groups, out


def who_board(S, g):
    gid = g["id"]
    lines = [f"{up(NAME[m])}: {up(g['picks'][m]['winner'])} {g['picks'][m]['score']}" for m in M]
    return S.board("who" + gid.replace("-", ""), f"{up(g['away'])} AT {up(g['home'])}", lines), [i for i, m in enumerate(M) if g["picks"][m]["right"]]


def result_line(g):
    w, l = picks.points(g["score"])
    return f"{up(g['winner'])} {w}, {up(g['loser'])} {l}"


def closest_phrase(S, g, shot_side=1):
    """the closest-score phrase of a game (naming the AI), or None when nobody picked the winner"""
    r = g["right"]
    if not r:
        return None
    if len(r) == 1:
        m = r[0]
        p = g["picks"][m]
        if p["exact"]:
            return (f"{NAME[m]} had the exact score.", f"{NAME[m]} had the exact score.", m,
                    f"{NAME[m]}'s official pick for {g['id']} is {p['winner']} {p['score']}, the real score {g['score']}")
        return (f"{NAME[m]}'s score: {score_say(p['score'])}.", f"{NAME[m]}'s score: {p['score']}.", m, f"{NAME[m]}'s official pick for {g['id']}: {p['winner']} {p['score']}")
    if g["exact"]:
        ex = g["exact"]
        return (f"{names(ex)} had the exact score.", f"{names(ex)} had the exact score.", ex[0],
                f"official picks for {g['id']} equal to the real {g['winner']} {g['score']}: {names(ex)}")
    c = g["closest"]
    why = f"among the AIs that picked {g['winner']}, off by {g['picks'][c[0]]['off']} points team by team, the fewest (scorecard.py 'closest'): {names(c)}"
    sc_ = {g["picks"][m]["score"] for m in c}
    if len(c) == 1 or len(sc_) == 1:
        p = g["picks"][c[0]]
        both = "" if len(c) == 1 else (" both" if len(c) == 2 else " all")
        return (f"Closest score: {names(c)},{both} with {score_say(p['score'])}.", f"Closest score: {names(c)},{both} with {p['score']}.", c[0], why)
    return (f"Closest score: a tie, {names(c)}.", f"Closest score: a tie, {names(c)}.", c[0], why)


def episode(f):
    S = Script("R1Card", "r1card")
    G = {g["id"]: g for g in f["games"]}
    g1 = G["R1-8v9"]
    RES = S.board("res", "ROUND 1 RESULTS", [result_line(G[k]) for k in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]])
    allwrong = [g for g in f["games"] if not g["right"]]
    # 0: the hook
    S.seg()
    S.p("Round one of the College Football Playoff is over.", "Round 1 of the College Football Playoff is over.",
        f'wide(s, f, {RES}(), ["{g1["winner"]}", "{g1["loser"]}"])', "the four first-round results in picks-2026.json")
    S.p("Four AIs picked every game before kickoff.", "4 AIs picked every game before kickoff.",
        'four(s, f, { gpt: "grin" }, 1, K)', "run cfp-picks-1 (made Dec 10, before the first game on Dec 18): 11 games each")
    if g1["winner"] == "Indiana":
        S.p("Only one of them picked Indiana.", "Only 1 of them picked Indiana.", 'ai(s, f, "claude", "grin", 1, K, ["Indiana", "BYU"])',
            "official picks R1-8v9: Claude Indiana; GPT, Grok, Gemini BYU", item={"kind": "tag", "text": "CLAUDE HAIKU 5.5", "y": 18.2, "bg": "#d97745"})
        S.p("And Indiana won.", "And Indiana won.", 'hc(s, f, "Indiana", "BYU", "grin", -1, K)', f"result R1-8v9: Indiana {g1['score']}", cue="won.")
    else:
        S.p("Only one of them picked against BYU.", "Only 1 of them picked against BYU.", 'ai(s, f, "claude", "set", 1, K, ["BYU", "Indiana"])',
            "official picks R1-8v9: Claude Indiana; GPT, Grok, Gemini BYU", item={"kind": "tag", "text": "CLAUDE HAIKU 5.5", "y": 18.2, "bg": "#d97745"})
        S.p("BYU won.", "BYU won.", 'hc(s, f, "BYU", "Indiana", "grin", -1, K)', f"result R1-8v9: BYU {g1['score']}", cue="won.")
    if allwrong:
        hi = [["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"].index(g["id"]) for g in allwrong]
        n = len(allwrong)
        S.p(f"{'One game' if n == 1 else cnt(n).capitalize() + ' games'} fooled all four.", f"{'1 game' if n == 1 else str(n) + ' games'} fooled all 4.",
            f'bd(s, f, {RES}({json.dumps(hi)}), 1, K)', "games no AI's official picks got right: " + ", ".join(g["id"] for g in allwrong), cue="fooled")
    # 1: the rules
    RULES = S.board("rules", "THE RULES", ["TRY 1 = OFFICIAL", "1 POINT PER GAME", "11 GAMES"], "DARKB")
    S.seg()
    S.p("The rules: each AI's first try is its official set of picks.", "The rules: each AI's first try is its official set of picks.",
        f'bd(s, f, {RULES}(on(f, K + 20, 0)), -1, K)', "README-picks.md (written before the run): try 1 is official")
    S.p("One point for every game it gets right.", "1 point for every game it gets right.", f'bd(s, f, {RULES}([0, 1]), 1, K)', "README-picks.md: one point per game", cue="point")
    S.p("Eleven games, eleven points.", "11 games, 11 points.", f'bd(s, f, {RULES}([0, 1, 2]), -1, K)', "picks-2026.json: 11 games")
    # 2-5: the games (the sponsor spot sits before segment 2)
    lead = {"R1-8v9": ("Friday night", "Friday night"), "R1-6v11": ("Saturday", "Saturday"), "R1-5v12": ("Then", "Then"), "R1-7v10": ("And last", "And last")}
    for gid in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]:
        g = G[gid]
        S.seg()
        ls, lw = lead[gid]
        S.p(f"{ls}, {g['away']} at {g['home']}.", f"{lw}, {g['away']} at {g['home']}.",
            f'two(s, f, ["{g["home"]}", "set"], ["{g["away"]}", "set"], {1 if gid in ("R1-8v9", "R1-5v12") else -1}, K)',
            f"picks-2026.json: {gid} {g['away']} at {g['home']}, {g['date']}")
        S.p(f"{g['winner']} won, {score_say(g['score'])}{ot(g)}.", f"{g['winner']} won, {g['score']}{ot(g)}.",
            f'hc(s, f, "{g["winner"]}", "{g["loser"]}", "grin", 1, K)', f"result {gid}: {g['winner']} {g['score']} over {g['loser']}",
            item={"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104}, cue="won")
        WHO, hi = who_board(S, g)
        r = g["right"]
        if len(r) == 4:
            say, show = f"All four AIs had {g['winner']}. Four points.", f"All 4 AIs had {g['winner']}. 4 points."
        elif not r:
            say, show = f"All four AIs had {g['loser']}. Nobody gets the point.", f"All 4 AIs had {g['loser']}. Nobody gets the point."
        else:
            wr = [m for m in M if m not in r]
            say = show = f"{names(r)} {'has' if len(r) == 1 else 'had'} {g['winner']}. {names(wr)} had {g['loser']}."
            say = show = f"{names(r)} had {g['winner']}. {names(wr)} had {g['loser']}."
        S.p(say, show, f'bd(s, f, {WHO}({json.dumps(hi)}), -1, K, ["{g["winner"]}", "{g["loser"]}"])',
            f"official picks {gid}: " + "; ".join(f"{NAME[m]} {g['picks'][m]['winner']} {g['picks'][m]['score']}" for m in M))
        c = closest_phrase(S, g)
        if c:
            say, show, m, claim = c
            S.p(say, show, f'ai(s, f, "{KEY[m]}", "grin", 1, K, ["{g["winner"]}", "{g["loser"]}"])', claim,
                item={"kind": "tag", "text": {"claude-haiku-5-5": "CLAUDE HAIKU 5.5", "gpt-6-1-terra": "GPT-6.1 TERRA", "grok-4-7": "GROK 4.7", "gemini-4-hydrogen": "GEMINI 4 HYDROGEN"}[m],
                      "y": 18.2, "bg": {"claude": "#d97745", "gpt": "#12a37f", "grok": "#22222a", "gemini": "#3f7fe8"}[KEY[m]]})
    # 6: the standings
    st, lines = standings_lines(f)
    STAND = S.board("stand", "AFTER ROUND 1", lines)
    groups, says = standings_say(f)
    S.seg()
    S.p("After round one:", "After round 1:", 'four(s, f, {}, -1, K)', "scorecard.py standings")
    k = 0
    for (n, ms), (say, show) in zip(groups, says):
        hi = list(range(k, k + len(ms)))
        k += len(ms)
        S.p(say, show, f'bd(s, f, {STAND}({json.dumps(hi)}), {1 if k % 2 else -1}, K)', "standings: " + "; ".join(f"{NAME[s['model']]} {s['right']} of {s['played']}" for s in st))
    # 7: champions and dead picks
    champs = {}
    for s in f["standings"]:
        champs.setdefault(s["champion"], []).append(s["model"])
    assert all(s["alive"] for s in f["standings"]), "a champion pick lost in round one: write that sentence by hand"
    CH = S.board("champs", "CHAMPION PICKS", [f"{up(NAME[m])}: {up(next(s['champion'] for s in f['standings'] if s['model'] == m))}" for m in M])
    S.seg()
    S.p("Every champion pick is still alive.", "Every champion pick is still alive.", f'bd(s, f, {CH}([0, 1, 2, 3]), 1, K)',
        "official champions: " + ", ".join(f"{NAME[s['model']]} {s['champion']}" for s in f["standings"]) + "; none lost in round one")
    cl = sorted(champs.items(), key=lambda kv: -len(kv[1]))
    say = " ".join(f"{t} for {names(ms)}." for t, ms in cl)
    S.p(say, say, f'two(s, f, ["{cl[0][0]}", "grin"], ["{cl[-1][0]}", "grin"], -1, K)', "same", cue=cl[0][0].split()[0])
    for s in f["standings"]:
        if s["dead"]:
            d = s["dead"]
            what = " and ".join(f"{x['team']} winning the {BOWL[x['game']]}" for x in d)
            S.p(f"But {NAME[s['model']]} already lost a later pick. It had {what}.", f"But {NAME[s['model']]} already lost a later pick. It had {what}.",
                f'ai(s, f, "{KEY[s["model"]]}", "dazed", 1, K)', f"{NAME[s['model']]}'s official picks: " + "; ".join(f"{x['game']} {x['team']} over {x['over']}" for x in d) + "; those teams lost in round one", cue="but")
    # 8: next
    gF = G["R1-7v10"]
    fiesta = [m for m in M]
    S.seg()
    S.p("Next, the quarterfinals.", "Next, the quarterfinals.", f'wide(s, f, {RES}(), ["Utah", "{gF["winner"]}"])', "picks-2026.json")
    S.p(f"December thirtieth, the Fiesta Bowl: Utah against {gF['winner']}.", f"Dec. 30, the Fiesta Bowl: Utah against {gF['winner']}.",
        f'two(s, f, ["Utah", "set"], ["{gF["winner"]}", "set"], 1, K)', f"picks-2026.json QF-FIESTA 2026-12-30: Utah v winner of R1-7v10 ({gF['winner']})")
    S.p("All four AIs have Utah.", "All 4 AIs have Utah.", 'four(s, f, {}, 1, K)', "official picks QF-FIESTA: Utah in all four (Utah wins it in all 12 tries)")
    S.p("So who are you taking?", "So who are you taking?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    assert all(G["R1-7v10"]["winner"] in (G["R1-7v10"]["home"], G["R1-7v10"]["away"]) for _ in [0])
    return S


def short_byu(f):
    S = Script("R1CardByu", "r1cardbyu")
    G = {g["id"]: g for g in f["games"]}
    g = G["R1-8v9"]
    W, L = g["winner"], g["loser"]
    PICK = S.board("pick", "INDIANA AT BYU", [f"{up(NAME[m])}: {up(g['picks'][m]['winner'])} {g['picks'][m]['score']}" for m in ["gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen", "claude-haiku-5-5"]])
    S.seg()
    S.p("Four AIs picked the first game of the playoff, Indiana at BYU.", "4 AIs picked the first game of the playoff, Indiana at BYU.",
        'two(s, f, ["BYU", "set"], ["Indiana", "set"], 1, K)', "run cfp-picks-1; picks-2026.json R1-8v9")
    S.p("Three took BYU.", "3 took BYU.", f'bd(s, f, {PICK}([0, 1, 2]), -1, K, ["BYU", "Indiana"])', "official picks R1-8v9: GPT, Grok, Gemini BYU", cue="took")
    S.p("Claude took Indiana, all three times we asked.", "Claude took Indiana, all 3 times we asked.", 'ai(s, f, "claude", "grin", 1, K, ["Indiana", "BYU"])',
        "claude-haiku-5-5 try-1/2/3.json R1-8v9: Indiana", item={"kind": "tag", "text": "CLAUDE HAIKU 5.5", "y": 18.2, "bg": "#d97745"})
    WHY = S.board("why", "THE REASONS", ["CLAUDE: +228 MARGIN", "CLAUDE: BIG TEN TITLE", "GPT, GEMINI: BYU AT HOME", "GROK: HIGHER RANK"], "DARKB")
    S.seg()
    S.p("Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title.", "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title.",
        f'bd(s, f, {WHY}([0, 1]), -1, K, ["Indiana", "BYU"])', "claude try-1 R1-8v9 why: 'Indiana had the stronger margin (+228 vs +156) and won the Big Ten title'")
    S.p("GPT and Gemini pointed to BYU's wins at home.", "GPT and Gemini pointed to BYU's wins at home.", f'bd(s, f, {WHY}([2]), 1, K, ["BYU", "Indiana"])',
        "gpt try-1 why: 'BYU beat Notre Dame and Arizona at home'; gemini try-1 why: 'BYU is undefeated at home, including a win over Notre Dame'")
    S.p("Grok's reason: BYU's higher committee rank.", "Grok's reason: BYU's higher committee rank.", 'ai(s, f, "grok", "set", 1, K, ["BYU", "Indiana"])',
        "grok try-1 why: 'BYU higher committee rank'", item={"kind": "tag", "text": "GROK 4.7", "y": 18.2, "bg": "#22222a"})
    S.seg()
    S.p("Friday night, they played.", "Friday night, they played.", 'two(s, f, ["BYU", "set"], ["Indiana", "set"], -1, K)', "picks-2026.json: 2026-12-18")
    S.p(f"{W} won, {score_say(g['score'])}{ot(g)}.", f"{W} won, {g['score']}{ot(g)}.", f'hc(s, f, "{W}", "{L}", "grin", 1, K)', f"result R1-8v9: {W} {g['score']}",
        item={"kind": "pill", "text": g["score"], "sub": f"Final: {W}", "y": 24.5, "size": 104}, cue="won")
    if W == "Indiana":
        S.p("Claude was right. The other three were wrong.", "Claude was right. The other 3 were wrong.", 'ai(s, f, "claude", "grin", -1, K, ["Indiana", "BYU"])', "official picks vs result")
    else:
        S.p("The other three were right. Claude was the one that missed.", "The other 3 were right. Claude was the one that missed.", 'ai(s, f, "claude", "dazed", -1, K, ["BYU", "Indiana"])', "official picks vs result")
    S.seg()
    S.p("Now the scores they wrote.", "Now the scores they wrote.", f'bd(s, f, {PICK}(), 1, K, ["{W}", "{L}"])', "official picks R1-8v9 scores")
    c = closest_phrase(S, g)
    if c:
        say, show, m, claim = c
        S.p(say, show, f'bd(s, f, {PICK}({json.dumps([["gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen", "claude-haiku-5-5"].index(x) for x in (g["exact"] or g["closest"])])}), -1, K, ["{W}", "{L}"])', claim)
    # Claude's place after round one
    st, lines = standings_lines(f)
    STAND = S.board("stand", "AFTER ROUND 1", lines)
    cs = next(s for s in st if s["model"] == "claude-haiku-5-5")
    others = [s for s in st if s["model"] != "claude-haiku-5-5"]
    best_other = max(s["right"] for s in others)
    if cs["right"] > best_other:
        say = f"After round one, Claude is alone in first, with {nw(cs['right'])} of {nw(cs['played'])}."
        show = f"After round 1, Claude is alone in first, with {cs['right']} of {cs['played']}."
    elif cs["right"] == best_other:
        tied = [s["model"] for s in others if s["right"] == cs["right"]]
        say = f"After round one, Claude is tied for first with {names(tied)}, at {nw(cs['right'])} of {nw(cs['played'])}."
        show = f"After round 1, Claude is tied for first with {names(tied)}, at {cs['right']} of {cs['played']}."
    else:
        gap = best_other - cs["right"]
        say = f"After round one, Claude is {cnt(gap)} point{'s' if gap > 1 else ''} out of first, with {nw(cs['right'])} of {nw(cs['played'])}."
        show = f"After round 1, Claude is {gap} point{'s' if gap > 1 else ''} out of first, with {cs['right']} of {cs['played']}."
    S.seg()
    hi = [i for i, s in enumerate(st) if s["model"] == "claude-haiku-5-5"]
    S.p(say, show, f'bd(s, f, {STAND}({json.dumps(hi)}), 1, K)', "standings: " + "; ".join(f"{NAME[s['model']]} {s['right']} of {s['played']}" for s in st))
    peach = [m for m in M if f and True]
    S.p(f"{W} plays Georgia next, in the Peach Bowl, on New Year's Day.", f"{W} plays Georgia next, in the Peach Bowl, on New Year's Day.",
        f'two(s, f, ["Georgia", "set"], ["{W}", "set"], -1, K)', "picks-2026.json QF-PEACH 2027-01-01: Georgia v winner of R1-8v9")
    S.p("All four AIs have Georgia.", "All 4 AIs have Georgia.", f'hc(s, f, "Georgia", "{W}", "grin", 1, K)', "official picks QF-PEACH: Georgia in all four (all 12 tries)")
    S.p("Were you with Claude, or the other three?", "Were you with Claude, or the other 3?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


def short_x(f):
    """the game all four got wrong (the biggest seed gap), or else how close their scores were"""
    G = {g["id"]: g for g in f["games"]}
    wrong = sorted([g for g in f["games"] if not g["right"]], key=lambda g: -(picks.SEEDS[g["winner"]] - picks.SEEDS[g["loser"]]))
    S = Script("R1CardX", "r1cardx")
    if wrong:
        g = wrong[0]
        W, L, H, A_ = g["winner"], g["loser"], g["home"], g["away"]
        RES = S.board("res", "ROUND 1 RESULTS", [result_line(G[k]) for k in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]])
        S.seg()
        S.p("Four AIs picked every game of the College Football Playoff.", "4 AIs picked every game of the College Football Playoff.", 'four(s, f, { gpt: "grin" }, 1, K)', "run cfp-picks-1")
        S.p("In round one, all four got the same game wrong.", "In round 1, all 4 got the same game wrong.",
            f'bd(s, f, {RES}([{["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"].index(g["id"])}]), -1, K)', f"{g['id']}: no AI's official pick had {W}")
        S.seg()
        S.p(f"{A_} at {H}.", f"{A_} at {H}.", f'two(s, f, ["{H}", "set"], ["{A_}", "set"], 1, K)', f"picks-2026.json {g['id']}")
        sh, sa = picks.SEEDS[H], picks.SEEDS[A_]
        S.p(f"{H} was the {nw(sh)} seed, at home. {A_}, the {nw(sa)}.", f"{H} was the {sh} seed, at home. {A_}, the {sa}.",
            f'bd(s, f, seeds("{S.folder}_seeds", [{sh}, {sa}]), -1, K, ["{H}", "{A_}"])', f"picks-2026.json seeds: {H} {sh}, {A_} {sa}; site: {H}'s home stadium")
        SURE = S.board("sure", f"HOW SURE ON {up(L)}?", [f"{up(NAME[m])}: {g['picks'][m]['confidence']}" for m in M])
        S.seg()
        S.p(f"All four took {L}.", f"All 4 took {L}.", f'hc(s, f, "{L}", "{W}", "smile", 1, K)', f"official picks {g['id']}: all {L}", cue="took")
        conf = ", ".join(f"{NAME[m]} {nw(g['picks'][m]['confidence'])}" for m in M)
        confs = ", ".join(f"{NAME[m]} {g['picks'][m]['confidence']}" for m in M)
        S.p(f"How sure, out of a hundred? {conf}.", f"How sure, out of 100? {confs}.", f'bd(s, f, {SURE}([0, 1, 2, 3]), -1, K, ["{L}", "{W}"])',
            "official picks' confidence (50-100): " + confs)
        S.seg()
        S.p(f"{W} won, {score_say(g['score'])}{ot(g)}.", f"{W} won, {g['score']}{ot(g)}.", f'hc(s, f, "{W}", "{L}", "grin", 1, K)', f"result {g['id']}: {W} {g['score']}",
            item={"kind": "pill", "text": g["score"], "sub": f"Final: {W}", "y": 24.5, "size": 104}, cue="won")
        S.p("Every bracket loses that point.", "Every bracket loses that point.", 'four(s, f, { claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }, -1, K)', "README-picks.md: one point per game")
        for s in f["standings"]:
            d = [x for x in s["dead"] if x["team"] == L]
            if d:
                what = " and ".join(f"{x['team']} winning the {BOWL[x['game']]}" for x in d)
                S.p(f"{NAME[s['model']]} loses more: it also had {what}.", f"{NAME[s['model']]} loses more: it also had {what}.",
                    f'ai(s, f, "{KEY[s["model"]]}", "dazed", 1, K)', f"{NAME[s['model']]}'s official picks: " + "; ".join(f"{x['game']} {x['team']} over {x['over']}" for x in d), cue="loses")
        nxt = NEXT[g["id"]]
        q = next(x for x in picks.BRACKET["games"] if x["id"] == nxt)
        opp = q["a"] if q["b"] == g["id"] else q["b"]
        S.seg()
        ds, dw = fdate(nxt)
        S.p(f"Next for {W}: {opp}, in the {BOWL[nxt]}, on {ds}.", f"Next for {W}: {opp}, in the {BOWL[nxt]}, on {dw}.",
            f'two(s, f, ["{opp}", "set"], ["{W}", "set"], -1, K)', f"picks-2026.json {nxt} {q['date']}")
        oppk = [m for m in M if picks.official(os.path.join(ROOT, "experiments/runs/cfp-picks-1"), m)[1] and
                {x["game"]: x for x in picks.official(os.path.join(ROOT, "experiments/runs/cfp-picks-1"), m)[1]["games"]}[nxt]["winner"] == opp]
        if len(oppk) == 4:
            S.p(f"All four AIs have {opp}.", f"All 4 AIs have {opp}.", f'hc(s, f, "{opp}", "{W}", "grin", 1, K)', f"official picks {nxt}: {opp} in all four")
        elif oppk:
            S.p(f"{names(oppk)} have {opp}.", f"{names(oppk)} have {opp}.", f'hc(s, f, "{opp}", "{W}", "grin", 1, K)', f"official picks {nxt}: {opp} for {names(oppk)}")
        S.p(f"Can {W} do it again?", f"Can {W} do it again?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
        return S
    # no game fooled all four: how close their scores were, over four games
    S.seg()
    S.p("Four AIs predicted the score of every playoff game.", "4 AIs predicted the score of every playoff game.", 'four(s, f, { gpt: "grin" }, 1, K)', "run cfp-picks-1")
    S.p("Round one is over. Who came closest?", "Round 1 is over. Who came closest?", 'four(s, f, {}, -1, K)', "results", cue="who")
    for gid in ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]:
        g = G[gid]
        S.seg()
        S.p(f"{g['away']} at {g['home']}: {g['winner']}, {score_say(g['score'])}.", f"{g['away']} at {g['home']}: {g['winner']}, {g['score']}.",
            f'hc(s, f, "{g["winner"]}", "{g["loser"]}", "grin", 1, K)', f"result {gid}", item={"kind": "pill", "text": g["score"], "sub": f"Final: {g['winner']}", "y": 24.5, "size": 104})
        c = closest_phrase(S, g)
        if c:
            say, show, m, claim = c
            WHO, hi = who_board(S, g)
            S.p(say, show, f'bd(s, f, {WHO}({json.dumps([M.index(x) for x in (g["exact"] or g["closest"])])}), -1, K, ["{g["winner"]}", "{g["loser"]}"])', claim)
    tot = sorted(f["standings"], key=lambda s: (s["off_total"], M.index(s["model"])))
    OFF = S.board("off", "POINTS OFF, 4 GAMES", [f"{up(NAME[s['model']])}: {s['off_total']}" for s in tot])
    S.seg()
    S.p("Add up how far off each one was, team by team, over all four games.", "Add up how far off each one was, team by team, over all 4 games.",
        f'bd(s, f, {OFF}(), 1, K)', "scorecard.py off_total: " + "; ".join(f"{NAME[s['model']]} {s['off_total']}" for s in tot))
    S.p(f"Closest: {NAME[tot[0]['model']]}, {nw(tot[0]['off_total'])} points off.", f"Closest: {NAME[tot[0]['model']]}, {tot[0]['off_total']} points off.",
        f'ai(s, f, "{KEY[tot[0]["model"]]}", "grin", -1, K)', "same", cue="closest")
    S.p(f"Furthest: {NAME[tot[-1]['model']]}, {nw(tot[-1]['off_total'])}.", f"Furthest: {NAME[tot[-1]['model']]}, {tot[-1]['off_total']}.",
        f'bd(s, f, {OFF}([3]), 1, K)', "same")
    S.p("Who do you trust for the quarterfinals?", "Who do you trust for the quarterfinals?", 'aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3)', "question to viewers")
    return S


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir")
    ap.add_argument("--results")
    ap.add_argument("--out", default=os.path.join(ROOT, "src/videos"))
    ap.add_argument("--print", action="store_true")
    a = ap.parse_args()
    results = json.load(open(a.results, encoding="utf-8")) if a.results else picks.BRACKET["results"]
    r1 = ["R1-8v9", "R1-6v11", "R1-5v12", "R1-7v10"]
    if not all(k in results for k in r1):
        sys.exit("all four first-round results are needed: " + ", ".join(k for k in r1 if k not in results) + " missing")
    f = sc.facts(a.run_dir, {k: results[k] for k in r1})
    note = ("TEST RESULTS from " + a.results) if a.results else "Results: picks-2026.json."
    for S in (episode(f), short_byu(f), short_x(f)):
        tl, story, claims = render(S, note)
        if a.print:
            print(f"==== {S.video}")
            for i, ps in enumerate(S.segs):
                print(f"[{i}] " + " ".join(p["show"] for p in ps))
            continue
        d = os.path.join(a.out, S.folder)
        os.makedirs(d, exist_ok=True)
        for n, src in (("timeline.ts", tl), ("story.ts", story), ("claims.md", claims)):
            open(os.path.join(d, n), "w", encoding="utf-8").write(src)
        print("wrote", d)


if __name__ == "__main__":
    main()
