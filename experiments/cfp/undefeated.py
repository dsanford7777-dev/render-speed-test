#!/usr/bin/env python3
"""Eight undefeated champions in a losers' bracket, for the AIRunsEverything channel (Sun Jan 17 2027, long video).
Four AIs first call the scores, then coach the games in the drive-by-drive simulator. Losers play on until one has lost
three times. See README-undefeated.md for the rules fixed before the run.

Started by bracket.py ("format": "undefeated", folder undefeated-8), in two parts because seven games do not fit in one
120-minute job. Part 1 (undefeated.json "first_round_run" is null): the calls and the four first-round games.
Part 2 ("first_round_run" names part 1's run): the two games between losers, then the last one.

  python3 experiments/cfp/undefeated.py experiments/cfp/undefeated-8        (re)writes data-pack.md, no model call
  python3 experiments/cfp/undefeated.py --pin experiments/cfp/undefeated-8  only before part 1
  python3 experiments/cfp/undefeated.py --check experiments/runs/<name>     replays a finished part from its saved decisions
  python3 experiments/cfp/undefeated.py --baseline [N]                      the bracket N times with no AI (chart coaches)
"""
import hashlib, json, os, random, sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draft                # noqa: E402  (puts experiments/football on the path)
from draft import FOOTBALL, sim, sign     # noqa: E402

DATA = os.path.join(FOOTBALL, "data", "undefeated-8.json")
PAIRS = ((0, 1), (2, 3), (4, 5), (6, 7))                 # teams in undefeated-8.json order: the source post's four games
FIRST = ("round-1-game-1", "round-1-game-2", "round-1-game-3", "round-1-game-4")
SECOND, LAST = ("round-2-game-1", "round-2-game-2"), "round-3-last-game"
GAMES = ("game_1", "game_2", "game_3", "game_4")
CALL_TRIES = 3
S = {"type": "string"}
GAME = {"type": "object", "additionalProperties": False, "required": ["winner", "winner_points", "loser_points", "why"],
        "properties": {"winner": S, "winner_points": {"type": "integer"}, "loser_points": {"type": "integer"}, "why": S}}
NAMED = {"type": "object", "additionalProperties": False, "required": ["team", "why"], "properties": {"team": S, "why": S}}
SCHEMA = {"type": "object", "additionalProperties": False, "required": [*GAMES, "weakest", "best", "hardest_call"],
          "properties": {**{g: GAME for g in GAMES}, "weakest": NAMED, "best": NAMED, "hardest_call": S}}


def load(folder):
    return json.load(open(os.path.join(folder, "undefeated.json"), encoding="utf-8"))


def teams():
    return json.load(open(DATA, encoding="utf-8"))["teams"]


def card(t):
    s, n = t["sim"], t["wins"]
    out = [f"{t['name']} ({n}-0, head coach {t['head_coach']})",
           f"Scored {t['points_for'] / n:.1f} points a game, allowed {t['points_against'] / n:.1f}. Its major-college opponents went {t['opponents_record']}.",
           f"Against its opponents: offense {sign(s['offense']['rating'])} (points a game more than those opponents allowed in their other games), "
           f"defense {sign(s['defense']['rating'])} (points a game fewer than they scored in their other games).",
           f"Run share {s['staff']['run_share']:.3f}. Third downs {t['third_down'][0]} of {t['third_down'][1]}.",
           "Games: " + "; ".join(f"{g['opponent']} ({g['record'] or 'lower-division team'}) {g['us']}-{g['them']}" for g in t["games"]) + "."]
    return "\n".join(out)


def build_pack():
    return "\n\n".join(card(t) for t in teams()) + "\n"


def write_pack(folder):
    text = build_pack()
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


def rules():
    """The draft's rules with the sentences changed that are not true here. Every replacement must be found."""
    t = open(os.path.join(HERE, "prompt-draft-rules.md"), encoding="utf-8").read()
    for a, b in (("Its random numbers come from a seed that was fixed before the draft.", "Its random numbers come from a seed that was fixed before the first game."),
                 ("compared with an average major-college (FBS) team of the unit's own season. 0 is average. The ratings were computed from each team's real season numbers and fixed before the draft.",
                  "compared with an average major-college (FBS) team of the unit's own season. 0 is average. The ratings were computed from each team's real season numbers and fixed before the first game."),
                 ("- Offense rating: points scored per game above its season's average.", "- Offense rating: points scored per game above what its real opponents allowed on average in their other games."),
                 ("- Defense rating: points allowed per game below its season's average.", "- Defense rating: points allowed per game below what its real opponents scored on average in their other games."),
                 (" In the final both coaches also see every drive of both semifinals.", "")):
        if t.count(a) != 1:
            sys.exit(f"prompt-draft-rules.md no longer holds: {a[:60]}")
        t = t.replace(a, b)
    if "draft" in t.lower():
        sys.exit("the rules still mention the draft")
    return t


def static_game(pair):
    ts = teams()
    return (open(os.path.join(HERE, "prompt-undefeated-game.md"), encoding="utf-8").read() + rules() +
            "\nTHE TWO TEAMS' REAL SEASONS\n\n" + "\n\n".join(card(ts[i]) for i in pair) + "\n\n")


def question():
    return open(os.path.join(HERE, "prompt-undefeated-calls.md"), encoding="utf-8").read() + build_pack()


def pin_sha(folder):
    h = hashlib.sha256()
    for p in (os.path.join(FOOTBALL, "sim.py"), DATA, os.path.join(folder, "data-pack.md"), *(os.path.join(HERE, f) for f in ("prompt-draft-rules.md", "prompt-undefeated-game.md", "prompt-undefeated-calls.md"))):
        h.update(open(p, "rb").read())
    return h.hexdigest()


def coaches(seed):
    """coach[i] = index of the AI that coaches team i in every game it plays. One team in each half of the bracket per AI,
    so two AIs always differ in rounds 1 and 2; only the last game can put one AI on both sides (separate calls)."""
    out = []
    for half in ("left", "right"):
        o = list(range(4))
        random.Random(f"undefeated-{half}-{seed}").shuffle(o)
        out += o
    return out


def check_calls(p):
    names, bad = [t["name"] for t in teams()], []
    if not isinstance(p, dict):
        return ["no JSON object"]
    for g, pair in zip(GAMES, PAIRS):
        x = p.get(g)
        if not isinstance(x, dict) or x.get("winner") not in [names[i] for i in pair]:
            bad.append(f"{g}: winner is not one of its two teams"); continue
        a, b = x.get("winner_points"), x.get("loser_points")
        if not (isinstance(a, int) and isinstance(b, int) and 0 <= b < a):
            bad.append(f"{g}: scores are not two whole numbers with the winner ahead")
    for k in ("weakest", "best"):
        if not isinstance(p.get(k), dict) or p[k].get("team") not in names:
            bad.append(f"{k}: not one of the eight teams")
    if not bad and p["weakest"]["team"] in [p[g]["winner"] for g in GAMES]:
        bad.append("weakest: a team it picked to win its first game cannot lose three times")
    return bad


def fake_calls(rng):
    n = [t["name"] for t in teams()]
    out = {g: {"winner": n[pair[rng.randrange(2)]], "winner_points": 30 + rng.randrange(20), "loser_points": rng.randrange(28), "why": "dry"} for g, pair in zip(GAMES, PAIRS)}
    lose = [n[i] for g, pair in zip(GAMES, PAIRS) for i in pair if n[i] != out[g]["winner"]]
    return json.dumps({**out, "weakest": {"team": rng.choice(lose), "why": "dry"}, "best": {"team": out["game_1"]["winner"], "why": "dry"}, "hardest_call": "dry"})


def ask_calls(ctx, specs, tries, out):
    q = question()
    open(os.path.join(out, "prompt-calls.txt"), "w", encoding="utf-8").write(q)

    def one(spec):
        rows = []
        for n in range(1, tries + 1):
            rec = {"reply": fake_calls(random.Random(f"{spec[1]}{n}")), "usd": 0.0} if ctx.a.dry_run else ctx.call(spec, q, SCHEMA)
            p = ctx.B.parse(rec["reply"]); bad = check_calls(p)
            rec.update({"model": spec[1], "try": n, "valid": not bad, "problems": bad, "parsed": p})
            rows.append(rec)
            print(f"{spec[1]} calls, try {n}: " + ("NOT VALID: " + "; ".join(bad) if bad else "; ".join(f"{p[g]['winner']} {p[g]['winner_points']}-{p[g]['loser_points']}" for g in GAMES) + f"; weakest {p['weakest']['team']}, best {p['best']['team']}"), flush=True)
        return rows
    with ThreadPoolExecutor(max_workers=4) as ex:
        rows = [r for x in ex.map(one, specs) for r in x]
    json.dump(rows, open(os.path.join(out, "calls.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    return rows


def run(a, B):
    folder = os.path.join(HERE, a.season)
    cfg = load(folder)
    if a.tries != 1 and not a.dry_run:
        sys.exit('the games are played once: set "tries": 1 in bracket.json')
    if open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read() != build_pack():
        sys.exit("data-pack.md is not what undefeated-8.json gives")
    import importlib.util
    spec = importlib.util.spec_from_file_location("football_undefeated", os.path.join(FOOTBALL, "undefeated.py"))
    fu = importlib.util.module_from_spec(spec); spec.loader.exec_module(fu)
    if json.loads(json.dumps(fu.build())) != json.load(open(DATA, encoding="utf-8")):
        sys.exit("undefeated-8.json is not what experiments/football/undefeated.py builds from the sources")
    if cfg.get("rules_version") != sim.RULES_VERSION or cfg.get("sha256") != pin_sha(folder):
        sys.exit("undefeated.json does not name this engine, these teams and these prompts: something changed after the rules were fixed")
    specs = []
    for m in a.models:
        provider, _x, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}"')
        specs.append((provider, model))
    if len({m for _p, m in specs}) != 4 or len(specs) != 4:
        sys.exit("needs exactly four different models")
    seed = f"dry-{cfg['seed']}" if a.dry_run else cfg["seed"]
    ctx = draft.Ctx(a, B, seed, float(cfg["max_usd"]), float(cfg["max_minutes"]))
    for p, _m in specs:
        if not a.dry_run and not ctx.keys[p]:
            sys.exit("the API key is not set")
    os.makedirs(a.out, exist_ok=True)
    ts, coach = [t["sim"] for t in teams()], coaches(seed)
    names = [t["name"] for t in ts]
    prev = cfg.get("first_round_run")
    print(f"format undefeated, part {2 if prev else 1}; seed {seed}; coaches: " + ", ".join(f"{names[i]} = {specs[coach[i]][1]}" for i in range(8)), flush=True)
    summary = {"experiment": "undefeated-eight", "format": "undefeated", "season": a.season, "part": 2 if prev else 1, "first_round_run": prev, "seed": seed, "dry_run": a.dry_run,
               "max_usd": ctx.max_usd, "rules_version": sim.RULES_VERSION, "sha256": cfg["sha256"], "coaches": {names[i]: specs[coach[i]][1] for i in range(8)}, "completed": False}

    def save():
        summary.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)})
        json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    results = {}

    def play(label, i, j):
        past = []
        for r in results.values():
            for k in (0, 1):
                if r["slots"][k] in (i, j):
                    past.append(f"- {r['teams'][k]} lost to {r['teams'][1 - k]}, {r['score'][1 - k]}-{r['score'][k]}")
        extra = "EARLIER IN THIS BRACKET\n" + "\n".join(past) if past else ""
        r = draft.play(ctx, static_game((i, j)), label, ts, (i, j), specs, coach, a.out, extra)
        return r

    def loser(r):
        return r["slots"][1 - r["winner"]]

    try:
        if not prev:
            rows = ask_calls(ctx, specs, CALL_TRIES, a.out)
            summary["calls"] = [{"model": r["model"], "try": r["try"], "valid": r["valid"], "problems": r["problems"], **({"games": {g: f"{r['parsed'][g]['winner']} {r['parsed'][g]['winner_points']}-{r['parsed'][g]['loser_points']}" for g in GAMES},
                                 "weakest": r["parsed"]["weakest"]["team"], "best": r["parsed"]["best"]["team"]} if r["valid"] else {})} for r in rows]
            save()
            with ThreadPoolExecutor(max_workers=4) as ex:
                fs = [ex.submit(play, FIRST[k], *PAIRS[k]) for k in range(4)]
                got = [f.result() for f in fs]
            results.update({r["game"]: r for r in got})
        else:
            src = os.path.join(HERE, "..", "runs", prev)
            old = json.load(open(os.path.join(src, "summary.json"), encoding="utf-8"))
            if not old["completed"] or old["sha256"] != cfg["sha256"] or (not a.dry_run and (old["dry_run"] or old["seed"] != seed or old["coaches"] != summary["coaches"])):
                sys.exit(f"{prev} is not a finished part 1 of this experiment")
            first = {l: json.load(open(os.path.join(src, l + ".json"), encoding="utf-8")) for l in FIRST}
            results.update(first)
            lost = [loser(first[l]) for l in FIRST]
            with ThreadPoolExecutor(max_workers=2) as ex:
                f1, f2 = ex.submit(play, SECOND[0], lost[0], lost[1]), ex.submit(play, SECOND[1], lost[2], lost[3])
                r1, r2 = f1.result(), f2.result()
            results.update({SECOND[0]: r1, SECOND[1]: r2})
            r3 = play(LAST, loser(r1), loser(r2))
            results[LAST] = r3
            summary["weakest"] = names[loser(r3)]
            got = [r1, r2, r3]
    except (B.ProviderError, sim.StopGame) as e:
        summary["stopped"] = str(e)[:400]
        save()
        print(f"NOT COMPLETED: {e}. This part is not used.", flush=True)
        sys.exit(1)
    summary["games"] = {r["game"]: {"teams": r["teams"], "models": r["models"], "score": r["score"], "winner": r["winner_name"], "loser": r["teams"][1 - r["winner"]], "overtimes": r["overtimes"],
                                    "decisions": len(r["decisions"]), "chart_coach_calls": sum(d["fallback"] for d in r["decisions"])} for r in got}
    summary["completed"] = True
    save()
    bad = check(a.out)
    if a.dry_run and any(g["chart_coach_calls"] for g in summary["games"].values()):
        bad.append("a dry-run call was not usable")
    print(f"{'weakest: ' + summary['weakest'] + '; ' if prev else ''}{ctx.calls} model calls, ${ctx.usd:.2f}; unusable {dict(ctx.unusable)}" + (f"; SELF-CHECK FAILED {bad}" if bad else ""), flush=True)
    sys.exit(1 if bad else 0)


def check(out):
    bad, ts = [], {t["name"]: t["sim"] for t in teams()}
    for label in json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))["games"]:
        r = json.load(open(os.path.join(out, label + ".json"), encoding="utf-8"))
        if r["team_files"] != [ts[n] for n in r["teams"]]:
            bad.append(f"{label}: teams differ from undefeated-8.json")
        again = sim.replay(*r["team_files"], r)
        if again["drives"] != r["drives"] or again["score"] != r["score"]:
            bad.append(f"{label} does not replay to the same game")
    return bad


def _bracket(i):
    ts = [t["sim"] for t in teams()]

    def g(x, y, n):
        s = sim.play_game(ts[x], ts[y], f"chart-{i}-{n}")["score"]
        return (y if s[0] > s[1] else x), abs(s[0] - s[1]), (x, y), s
    r = [g(*PAIRS[k], k) for k in range(4)]
    q = [g(r[0][0], r[1][0], 4), g(r[2][0], r[3][0], 5)]
    z = g(q[0][0], q[1][0], 6)
    return [(x[0], x[1], x[2], x[3]) for x in r], z[0]


def baseline(n=2000):
    """The whole bracket n times with the engine's chart coach on every sideline. Free."""
    ts = [t["name"] for t in teams()]
    with ProcessPoolExecutor() as ex:
        rs = list(ex.map(_bracket, range(n), chunksize=50))
    last = Counter(ts[z] for _, z in rs)
    out = {"what": "The losers' bracket with chart coaches, no AI. Built by undefeated.py --baseline.", "brackets": n, "first_round": [], "weakest": {k: last.get(k, 0) for k in ts}}
    for k, (i, j) in enumerate(PAIRS):
        g = [r[0][k] for r in rs]
        out["first_round"].append({"teams": [ts[i], ts[j]], "wins": [sum(x[0] == j for x in g), sum(x[0] == i for x in g)],
                                   "average_score": [round(sum(x[3][0] for x in g) / n, 1), round(sum(x[3][1] for x in g) / n, 1)], "by_21_or_more": sum(x[1] >= 21 for x in g)})
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--check":
        problems = check(sys.argv[2]); print("\n".join(problems) or "every game replays exactly"); sys.exit(1 if problems else 0)
    if sys.argv[1] == "--baseline":
        b = baseline(int(sys.argv[2]) if len(sys.argv) > 2 else 2000)
        json.dump(b, open(os.path.join(HERE, "undefeated-8", "baseline.json"), "w", encoding="utf-8"), indent=1); print(json.dumps(b, indent=1)); sys.exit(0)
    if sys.argv[1] == "--pin":
        cfg = load(sys.argv[2]); cfg.update({"rules_version": sim.RULES_VERSION, "sha256": pin_sha(sys.argv[2])})
        json.dump(cfg, open(os.path.join(sys.argv[2], "undefeated.json"), "w", encoding="utf-8"), indent=1); print("pinned", cfg["sha256"][:16]); sys.exit(0)
    write_pack(sys.argv[1])
