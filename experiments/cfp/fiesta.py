#!/usr/bin/env python3
"""The Fiesta Bowl coached by four AIs, for the AIRunsEverything channel: the two real teams of the Dec 30 2026 playoff
quarterfinal, played four times in the drive-by-drive simulator (experiments/football/sim.py) before the real game.
Each AI coaches each team once.

Started by bracket.py ("format": "fiesta", folder fiesta-2026). See README-fiesta.md for the rules that were fixed
before the run. No workflow of its own: push bracket.json, for example
  {"name": "fiesta-1", "format": "fiesta", "season": "fiesta-2026", "tries": 1, "kie_wait_minutes": 5,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

  python3 experiments/cfp/fiesta.py experiments/cfp/fiesta-2026        (re)writes the folder's files, no model call:
        before the opponent is set, preview.json (Utah against each candidate); after, teams.json, baseline.json, data-pack.md
  python3 experiments/cfp/fiesta.py --pin experiments/cfp/fiesta-2026  only before the run: names the engine and the two teams
  python3 experiments/cfp/bracket.py --format fiesta --season fiesta-2026 --tries 1 --dry-run --out /tmp/x \
      --models anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen       (no model call)
  python3 experiments/cfp/fiesta.py --check experiments/runs/<name>    replays a finished run from its saved decisions

The coaching calls, the prompts a coach sees and the cost and time limits are the football draft's own code (draft.py:
ModelCoach, game_prompt, Ctx, play), imported, not copied. The teams come from experiments/football/season2026.py, which
rates 2026 teams with the pool's formulas.
"""
import hashlib, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draft                # noqa: E402  (puts experiments/football on the path)
import season2026           # noqa: E402
from draft import FOOTBALL, poolmod, sim     # noqa: E402

LABELS = ("game-1", "game-2", "game-3", "game-4")
BASELINE_GAMES = 2000


def load(folder):
    return json.load(open(os.path.join(folder, "fiesta.json"), encoding="utf-8"))


def side(cfg, espn_id):
    """One team as the simulator plays it, with the real numbers behind it and its line of facts from fiesta.json."""
    t = season2026.load(espn_id)
    return poolmod.sim_team(t), t, cfg["notes"][str(espn_id)]


def build_teams(cfg):
    """[first team, opponent] for the simulator, and their real numbers. Reads files only."""
    if not cfg.get("opponent"):
        sys.exit('fiesta.json "opponent" is not set: the first-round game decides it (set the ESPN team id and "opponent_reached")')
    if int(cfg["opponent"]) not in [int(c) for c in cfg["candidates"]]:
        sys.exit('fiesta.json "opponent" must be one of "candidates"')
    a, b = side(cfg, cfg["team"]), side(cfg, cfg["opponent"])
    return [a[0], b[0]], [a[1], b[1]], [a[2], b[2]]


def series(first, second, games=BASELINE_GAMES):
    """Both teams coached by the engine's chart coach, seeds 1..games. Free."""
    wins = [0, 0]; pts = [0, 0]
    for seed in range(1, games + 1):
        a, b = sim.play_game(first, second, seed)["score"]
        pts[0] += a; pts[1] += b; wins[0] += a > b; wins[1] += b > a
    return {"what": "Chart coaches on both sides, no AI. Built by fiesta.py.", "games": games, "teams": [first["name"], second["name"]],
            "wins": wins, "average_score": [round(pts[0] / games, 1), round(pts[1] / games, 1)]}


def team_lines(sim_team, t, note):
    r = t["real"]
    return [f"{sim_team['name'].upper()}",
            f"Its real season up to the cut-off: {r['wins']}-{r['losses']}, head coach {t['head_coach']}, {note}. It scored {r['points_per_game']} points a game and "
            f"allowed {r['points_allowed_per_game']}. Field goals {r['fg_made']} of {r['fg_tried']}, punting average {r['punt_avg']}, punt return average "
            f"{r['punt_return_avg']}, third downs {r['third_down_made']} of {r['third_down_tries']}.", ""]


def build_pack(cfg, base):
    """What every coach is shown about the two teams: the real seasons, the cut-off, the odds with no coaching difference."""
    teams, real, notes = build_teams(cfg)
    avg = real[0]["real"]["season_average"]
    out = ["THIS GAME: A REAL PLAYOFF QUARTERFINAL, SIMULATED BEFORE IT IS PLAYED", "",
           "There was no draft here. Each team is one real team of the 2026 season, all four units its own. Where the rules above say "
           "\"the draft\", read \"before this game was set up\". There is no semifinal and no final: one game, and nothing from any other game is shown.", "",
           f"The real teams meet in the Fiesta Bowl, a College Football Playoff quarterfinal, on December 30 2026 in Glendale, Arizona. {cfg['opponent_reached']}", "",
           "THE TWO TEAMS"]
    for k in (0, 1):
        out += team_lines(teams[k], real[k], notes[k])
    out += ["WHAT THE RATINGS COUNT",
            f"Both teams are rated on the same games: {season2026.CUTOFF['text']}. Thirteen games each. "
            f"The average major-college team scored {avg:.1f} points a game over those games. The ratings are not adjusted for the strength of the opponents.", "",
            "WITH NO COACHING DIFFERENCE",
            f"With the simulation's standard chart making every call for both teams, {base['teams'][0]} won {base['wins'][0]:,} of {base['games']:,} test games and "
            f"{base['teams'][1]} won {base['wins'][1]:,}, by an average score of {base['average_score'][0]:.0f}-{base['average_score'][1]:.0f}."]
    return "\n".join(out) + "\n"


def write_pack(folder):
    cfg = load(folder)
    if not cfg.get("opponent"):                 # before the first-round game: the first team against each candidate, for planning only
        a = side(cfg, cfg["team"])
        prev = {"what": "Before the opponent is known: chart coaches on both sides, no AI. Built by fiesta.py. Not used by any run.", "matchups": []}
        for c in cfg["candidates"]:
            b = side(cfg, c)
            prev["matchups"].append({"teams": [a[0], b[0]], "baseline": series(a[0], b[0])})
            m = prev["matchups"][-1]["baseline"]
            print(f"{m['teams'][0]} v {m['teams'][1]}: wins {m['wins'][0]}-{m['wins'][1]} of {m['games']}, average {m['average_score'][0]}-{m['average_score'][1]}")
        json.dump(prev, open(os.path.join(folder, "preview.json"), "w", encoding="utf-8"), indent=1)
        return
    teams, _, _ = build_teams(cfg)
    base = series(teams[0], teams[1])
    json.dump(base, open(os.path.join(folder, "baseline.json"), "w", encoding="utf-8"), indent=1)
    json.dump({"teams": teams}, open(os.path.join(folder, "teams.json"), "w", encoding="utf-8"), indent=1)
    text = build_pack(cfg, base)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters; chart-coach games {base['teams'][0]} {base['wins'][0]}, {base['teams'][1]} {base['wins'][1]} of {base['games']}")


def teams_sha(folder):
    """A fingerprint of what the game is played with: the engine and the two teams exactly as saved in the folder."""
    h = hashlib.sha256()
    for p in (os.path.join(FOOTBALL, "sim.py"), os.path.join(folder, "teams.json"), os.path.join(folder, "data-pack.md")):
        h.update(open(p, "rb").read())
    return h.hexdigest()


def pairings(order):
    """order[k] = index into the models as listed. Game k+1: order[k] coaches the first team, order[k+1] the opponent."""
    return [(order[k], order[(k + 1) % 4]) for k in range(4)]


def run(a, B):
    """Called by bracket.py ("format": "fiesta"); B is the bracket module (its callers, prices and limits)."""
    folder = os.path.join(HERE, a.season)
    cfg = load(folder)
    if a.tries != 1 and not a.dry_run:      # (the workflow's free dry run passes no --tries)
        sys.exit('the four games are played once: set "tries": 1 in bracket.json')
    teams, _, _ = build_teams(cfg)
    saved = json.load(open(os.path.join(folder, "teams.json"), encoding="utf-8"))
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    base = json.load(open(os.path.join(folder, "baseline.json"), encoding="utf-8"))
    if saved["teams"] != json.loads(json.dumps(teams)) or pack != build_pack(cfg, base):
        sys.exit("teams.json or data-pack.md is not what the source files give: run fiesta.py on the folder")
    if cfg.get("rules_version") != sim.RULES_VERSION or cfg.get("teams_sha256") != teams_sha(folder):
        sys.exit("fiesta.json does not name this engine and these teams (rules_version, teams_sha256): something changed after the rules were fixed")
    rules = open(os.path.join(HERE, "prompt-draft-rules.md"), encoding="utf-8").read()
    static = open(os.path.join(HERE, "prompt-fiesta-game.md"), encoding="utf-8").read() + rules + "\n" + pack + "\n"
    sha = hashlib.sha256(static.encode()).hexdigest()
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        specs.append((provider, model))
    seed = f"dry-{cfg['seed']}" if a.dry_run else cfg["seed"]      # a dry run never plays the real seed
    ctx = draft.Ctx(a, B, seed, float(cfg["max_usd"]), float(cfg["max_minutes"]))
    for provider, _ in specs:
        if not a.dry_run and not ctx.keys[provider]:
            sys.exit(f"Set {'ANTHROPIC_API_KEY' if provider == 'anthropic' else 'KIE_API_KEY'} first.")
    if len(specs) != 4 or len({m for _, m in specs}) != 4:
        sys.exit("the four games need exactly four different models")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt-game.txt"), "w", encoding="utf-8").write(static)
    json.dump({"teams": teams}, open(os.path.join(a.out, "teams.json"), "w", encoding="utf-8"), indent=1)
    names = [t["name"] for t in teams]
    print(f"format fiesta; seed {seed}; game prompt {len(static):,} characters, sha256 {sha[:16]}", flush=True)
    order = list(range(4))
    random.Random(f"fiesta-order-{seed}").shuffle(order)
    pairs = pairings(order)
    print("coaches: " + "; ".join(f"{LABELS[k]}: {specs[x][1]} has {names[0]}, {specs[y][1]} has {names[1]}" for k, (x, y) in enumerate(pairs)), flush=True)
    summary = {"experiment": "fiesta-bowl", "format": "fiesta", "season": a.season, "seed": seed, "max_usd": ctx.max_usd, "dry_run": a.dry_run,
               "rules_version": sim.RULES_VERSION, "engine_sha256": draft.engine_sha(), "teams_sha256": teams_sha(folder), "prompt_sha256": sha,
               "kie_wait_minutes": a.kie_wait_minutes, "teams": names, "ratings_cutoff": season2026.CUTOFF, "baseline_chart_coaches": base,
               "coaches": {LABELS[k]: {names[0]: specs[x][1], names[1]: specs[y][1]} for k, (x, y) in enumerate(pairs)}, "completed": False}

    def save():
        summary.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "max_tokens": draft.MAX_TOKENS, "unusable_answers": dict(ctx.unusable)})
        json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    save()
    results = {}
    try:
        # Two games at a time, and the two never share a model: games 1 and 3, then games 2 and 4. No coach sees another game.
        for batch in ((0, 2), (1, 3)):
            with ThreadPoolExecutor(max_workers=2) as ex:
                fs = {k: ex.submit(draft.play, ctx, static, LABELS[k], teams, (0, 1), specs, list(pairs[k]), a.out) for k in batch}
                for k in batch:
                    results[k] = fs[k].result()
    except (B.ProviderError, sim.StopGame) as e:
        summary["stopped"] = str(e)[:400]
        save()
        print(f"NOT COMPLETED: {e}. This run is not used; the next one plays all four games again under a new name.", flush=True)
        sys.exit(1)
    games, by_model = {}, {m: {} for _, m in specs}
    for k in range(4):
        r = results[k]
        w = r["winner"]
        games[r["game"]] = {"coaches": {names[0]: r["models"][0], names[1]: r["models"][1]}, "score": {names[0]: r["score"][0], names[1]: r["score"][1]},
                            "winner": r["winner_name"], "winner_coach": r["models"][w], "overtimes": r["overtimes"],
                            "decisions": len(r["decisions"]), "chart_coach_calls": sum(d["fallback"] for d in r["decisions"])}
        for i in (0, 1):
            by_model[r["models"][i]][names[i]] = f"{r['score'][i]}-{r['score'][1 - i]} ({'won' if w == i else 'lost'})"
    summary.update({"games": games, "by_model": by_model, "wins": {names[i]: sum(results[k]["winner"] == i for k in range(4)) for i in (0, 1)}, "completed": True})
    save()
    bad = check(a.out)
    if a.dry_run and any(g["chart_coach_calls"] for g in games.values()):
        bad.append("a dry-run call was not usable: the runner is building a bad prompt or reply")
    print("answers that could not be used, by model: " + (", ".join(f"{m} {n}" for m, n in sorted(ctx.unusable.items())) or "none"), flush=True)
    print(f"{names[0]} won {summary['wins'][names[0]]} of 4, {names[1]} won {summary['wins'][names[1]]}; {ctx.calls} model calls, ${ctx.usd:.2f}"
          + ("" if not bad else "; SELF-CHECK FAILED: " + "; ".join(bad)), flush=True)
    sys.exit(1 if bad else 0)


def check(out):
    """Re-derive a finished run from its own files: every game replays to the same drives and score from its seed and
    saved decisions, was played by the run's two teams, and each model coached each team exactly once. Returns problems."""
    bad = []
    t = json.load(open(os.path.join(out, "teams.json"), encoding="utf-8"))["teams"]
    summ = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    first, second = [], []
    for label in LABELS:
        r = json.load(open(os.path.join(out, f"{label}.json"), encoding="utf-8"))
        if r["team_files"] != t:
            bad.append(f"{label} was not played by the run's two teams")
        again = sim.replay(t[0], t[1], r)
        if again["drives"] != r["drives"] or again["score"] != r["score"]:
            bad.append(f"{label} does not replay to the same game")
        if summ["coaches"][label] != {t[0]["name"]: r["models"][0], t[1]["name"]: r["models"][1]}:
            bad.append(f"{label} was not coached by the models the summary names")
        first.append(r["models"][0]); second.append(r["models"][1])
    if len(set(first)) != 4 or sorted(first) != sorted(second) or any(x == y for x, y in zip(first, second)):
        bad.append("not every model coached each team exactly once against another model")
    return bad


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--check":
        problems = check(sys.argv[2])
        print("the run replays exactly from its saved decisions; every model coached each team once" if not problems else "\n".join(problems))
        sys.exit(1 if problems else 0)
    if len(sys.argv) == 3 and sys.argv[1] == "--pin":      # only before the run: name the engine and teams the rules are fixed on
        f = os.path.join(sys.argv[2], "fiesta.json")
        cfg = load(sys.argv[2])
        cfg.update({"rules_version": sim.RULES_VERSION, "teams_sha256": teams_sha(sys.argv[2])})
        json.dump(cfg, open(f, "w", encoding="utf-8"), indent=1)
        print(f"{f}: engine and teams {cfg['teams_sha256'][:16]}, rules version {cfg['rules_version']}")
        sys.exit(0)
    write_pack(sys.argv[1])
