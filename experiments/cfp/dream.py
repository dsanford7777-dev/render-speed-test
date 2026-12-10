#!/usr/bin/env python3
"""The dream matchup for the AIRunsEverything channel: a college champion against the NFL's worst team of the same
season, played four times in the drive-by-drive simulator (experiments/football/sim.py) with four AIs as the head
coaches. Each AI coaches the college team once and the NFL team once.

Started by bracket.py ("format": "dream", folder dream-2026). See README-dream.md for the rules that were fixed before
the run. No workflow of its own: push bracket.json, for example
  {"name": "dream-1", "format": "dream", "season": "dream-2026", "tries": 1,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

  python3 experiments/cfp/dream.py experiments/cfp/dream-2026       (re)writes data-pack.md and baseline.json, no model call
  python3 experiments/cfp/dream.py --pin experiments/cfp/dream-2026  only before the run: names the engine and the two teams
  python3 experiments/cfp/bracket.py --format dream --season dream-2026 --tries 1 --dry-run --out /tmp/x \
      --models anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen       (no model call)
  python3 experiments/cfp/dream.py --check experiments/runs/<name>   replays a finished run from its saved decisions

The coaching calls, the prompts a coach sees and the cost and time limits are the football draft's own code (draft.py:
ModelCoach, game_prompt, Ctx, play), imported, not copied. The two teams come from experiments/football: the college
team from pool.py, the NFL team from nfl_build.py, put on the college scale by nfl_bridge.py's one stated assumption.
"""
import hashlib, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draft                # noqa: E402  (puts experiments/football on the path)
import nfl_bridge           # noqa: E402
from draft import FOOTBALL, poolmod, sim, sign     # noqa: E402

LABELS = ("game-1", "game-2", "game-3", "game-4")
BASELINE_GAMES = 2000


def load(folder):
    return json.load(open(os.path.join(folder, "dream.json"), encoding="utf-8"))


def build_teams(cfg):
    """The two teams as the simulator plays them, and the real numbers behind them. Reads files only."""
    c = poolmod.team(poolmod.standings(), int(cfg["college"]["season"]), int(cfg["college"]["espn_id"]), cfg["college"].get("head_coach"))
    n = json.load(open(os.path.join(FOOTBALL, "nfl_teams", cfg["nfl"] + ".json"), encoding="utf-8"))
    if n["problems"]:
        sys.exit(f"{cfg['nfl']}.json lists problems: run nfl_build.py")
    bridge = json.load(open(os.path.join(FOOTBALL, "data", "nfl-bridge.json"), encoding="utf-8"))
    if bridge["engine_params"] != json.loads(json.dumps(sim.P)):
        sys.exit("nfl-bridge.json was fitted on other engine numbers: run nfl_bridge.py")
    return [poolmod.sim_team(c), nfl_bridge.bridged(n["card_vs_avg_nfl_team"], bridge["constant"])], c, n, bridge


def baseline(teams):
    """Both teams coached by the engine's chart coach, seeds 1..BASELINE_GAMES. Free. The college team's view."""
    r = nfl_bridge.series(teams[1], teams[0], BASELINE_GAMES)
    return {"what": "Chart coaches on both sides, no AI. Built by dream.py.", "games": BASELINE_GAMES, "nfl_wins": round(r["nfl_win_pct"] * BASELINE_GAMES / 100),
            "college_wins_and_ties_after_overtime": BASELINE_GAMES - round(r["nfl_win_pct"] * BASELINE_GAMES / 100),
            "nfl_win_pct": r["nfl_win_pct"], "average_score": {"nfl": r["average_score"][0], "college": r["average_score"][1]}}


def build_pack(cfg, base):
    """What every coach is shown about the two teams: the real seasons, how the NFL team was put on the scale, the odds."""
    teams, c, n, bridge = build_teams(cfg)
    r, s, card, half = c["real"], n["season_totals_espn"], n["card_vs_avg_nfl_team"], bridge["constant"] / 2
    games = s["games"]
    out = ["THIS GAME: A COLLEGE CHAMPION AGAINST AN NFL TEAM", "",
           "There was no draft here. Each team is one real team from one real season, all four units its own. Where the rules above say "
           "\"the draft\", read \"before this game was set up\". There is no semifinal and no final: one game, and nothing from any other game is shown.", "",
           f"THE COLLEGE TEAM: {teams[0]['name']}",
           f"Its real season: {r['wins']}-{r['losses']}, head coach {cfg['college']['head_coach']}, {cfg['college']['note']}. It scored {r['points_per_game']} points a game and "
           f"allowed {r['points_allowed_per_game']}; the average major-college team that season scored {r['season_average']:.1f}. Field goals {r['fg_made']} of {r['fg_tried']}, "
           f"punting average {r['punt_avg']}, punt return average {r['punt_return_avg']}, third downs {r['third_down_made']} of {r['third_down_tries']}.", "",
           f"THE NFL TEAM: {teams[1]['name']}",
           f"Its real season: {n['record']}, head coach {n['head_coach']}, {cfg['nfl_note']}. It scored {n['points_for'] / games:.1f} points a game and allowed "
           f"{n['points_against'] / games:.1f}; the average NFL team that season scored {n['league_avg_points_per_team_game']:.1f}. Field goals {s['field_goals_made']} of "
           f"{s['field_goals_attempted']}, punting average {s['gross_punt_average']:.1f}, punt return average {s['punt_return_average']:.1f}, third-down rate {s['third_down_pct']:.1f}%.", "",
           "HOW THE NFL TEAM WAS PUT ON THE COLLEGE SCALE",
           f"Against the average NFL team of its season this team's offense is {sign(card['offense']['rating'])} and its defense {sign(card['defense']['rating'])}. No statistic "
           "says how much better an average NFL team is than an average major-college team, so one number was assumed, before this game was set up: "
           f"{bridge['constant']:.0f} points a game, half of it ({half:.1f}) added to the NFL offense and half to the NFL defense. It was chosen so that this simulation "
           "reproduces the one published line of this kind: in November 2016 a handicapper made that season's Cleveland Browns 27-point favourites over that season's Alabama "
           "on a neutral field. Special teams and staff ratings were computed the same way for both teams, with nothing added.", "",
           "WITH NO COACHING DIFFERENCE",
           f"With the simulation's standard chart making every call for both teams, the NFL team won {base['nfl_wins']:,} of {base['games']:,} test games, "
           f"by an average score of {base['average_score']['nfl']:.0f}-{base['average_score']['college']:.0f}."]
    return "\n".join(out) + "\n"


def write_pack(folder):
    cfg = load(folder)
    teams, _, _, _ = build_teams(cfg)
    base = baseline(teams)
    json.dump(base, open(os.path.join(folder, "baseline.json"), "w", encoding="utf-8"), indent=1)
    json.dump({"college": teams[0], "nfl": teams[1]}, open(os.path.join(folder, "teams.json"), "w", encoding="utf-8"), indent=1)
    text = build_pack(cfg, base)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters; {teams[1]['name']} won {base['nfl_wins']} of {base['games']} chart-coach games")


def teams_sha(folder):
    """A fingerprint of what the game is played with: the engine and the two teams exactly as saved in the folder."""
    h = hashlib.sha256()
    for p in (os.path.join(FOOTBALL, "sim.py"), os.path.join(folder, "teams.json"), os.path.join(folder, "data-pack.md")):
        h.update(open(p, "rb").read())
    return h.hexdigest()


def pairings(order):
    """order[k] = index into the models as listed. Game k+1: order[k] coaches the college team, order[k+1] the NFL team."""
    return [(order[k], order[(k + 1) % 4]) for k in range(4)]


def run(a, B):
    """Called by bracket.py ("format": "dream"); B is the bracket module (its callers, prices and limits)."""
    folder = os.path.join(HERE, a.season)
    cfg = load(folder)
    if a.tries != 1 and not a.dry_run:      # (the workflow's free dry run passes no --tries)
        sys.exit('the four games are played once: set "tries": 1 in bracket.json')
    teams, _, _, _ = build_teams(cfg)
    saved = json.load(open(os.path.join(folder, "teams.json"), encoding="utf-8"))
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    base = json.load(open(os.path.join(folder, "baseline.json"), encoding="utf-8"))
    if [saved["college"], saved["nfl"]] != json.loads(json.dumps(teams)) or pack != build_pack(cfg, base):
        sys.exit("teams.json or data-pack.md is not what the source files give: run dream.py on the folder")
    if cfg.get("rules_version") != sim.RULES_VERSION or cfg.get("teams_sha256") != teams_sha(folder):
        sys.exit("dream.json does not name this engine and these teams (rules_version, teams_sha256): something changed after the rules were fixed")
    rules = open(os.path.join(HERE, "prompt-draft-rules.md"), encoding="utf-8").read()
    static = open(os.path.join(HERE, "prompt-dream-game.md"), encoding="utf-8").read() + rules + "\n" + pack + "\n"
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
        sys.exit("the dream matchup needs exactly four different models")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt-game.txt"), "w", encoding="utf-8").write(static)
    json.dump({"college": teams[0], "nfl": teams[1]}, open(os.path.join(a.out, "teams.json"), "w", encoding="utf-8"), indent=1)
    print(f"format dream; seed {seed}; game prompt {len(static):,} characters, sha256 {sha[:16]}", flush=True)
    order = list(range(4))
    random.Random(f"dream-order-{seed}").shuffle(order)
    pairs = pairings(order)
    print("coaches: " + "; ".join(f"{LABELS[k]}: {specs[c][1]} has {teams[0]['name']}, {specs[n][1]} has {teams[1]['name']}" for k, (c, n) in enumerate(pairs)), flush=True)
    summary = {"experiment": "dream-matchup", "format": "dream", "season": a.season, "seed": seed, "max_usd": ctx.max_usd, "dry_run": a.dry_run,
               "rules_version": sim.RULES_VERSION, "engine_sha256": draft.engine_sha(), "teams_sha256": teams_sha(folder), "prompt_sha256": sha,
               "kie_wait_minutes": a.kie_wait_minutes, "college": teams[0]["name"], "nfl": teams[1]["name"], "baseline_chart_coaches": base,
               "coaches": {LABELS[k]: {"college": specs[c][1], "nfl": specs[n][1]} for k, (c, n) in enumerate(pairs)}, "completed": False}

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
    games, by_model = {}, {m: {"as_college": None, "as_nfl": None} for _, m in specs}
    for k in range(4):
        r = results[k]
        games[r["game"]] = {"college_coach": r["models"][0], "nfl_coach": r["models"][1], "score": {"college": r["score"][0], "nfl": r["score"][1]},
                            "winner": r["winner_name"], "winner_coach": r["models"][r["winner"]], "overtimes": r["overtimes"],
                            "decisions": len(r["decisions"]), "chart_coach_calls": sum(d["fallback"] for d in r["decisions"])}
        by_model[r["models"][0]]["as_college"] = f"{r['score'][0]}-{r['score'][1]} ({'won' if r['winner'] == 0 else 'lost'})"
        by_model[r["models"][1]]["as_nfl"] = f"{r['score'][1]}-{r['score'][0]} ({'won' if r['winner'] == 1 else 'lost'})"
    summary.update({"games": games, "by_model": by_model, "college_wins": sum(results[k]["winner"] == 0 for k in range(4)), "completed": True})
    save()
    bad = check(a.out)
    if a.dry_run and any(g["chart_coach_calls"] for g in games.values()):
        bad.append("a dry-run call was not usable: the runner is building a bad prompt or reply")
    print("answers that could not be used, by model: " + (", ".join(f"{m} {n}" for m, n in sorted(ctx.unusable.items())) or "none"), flush=True)
    print(f"{teams[0]['name']} won {summary['college_wins']} of 4; {ctx.calls} model calls, ${ctx.usd:.2f}"
          + ("" if not bad else "; SELF-CHECK FAILED: " + "; ".join(bad)), flush=True)
    sys.exit(1 if bad else 0)


def check(out):
    """Re-derive a finished run from its own files: every game replays to the same drives and score from its seed and
    saved decisions, was played by the run's two teams, and each model coached each side exactly once. Returns problems."""
    bad = []
    t = json.load(open(os.path.join(out, "teams.json"), encoding="utf-8"))
    summ = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    college, nfl = [], []
    for label in LABELS:
        r = json.load(open(os.path.join(out, f"{label}.json"), encoding="utf-8"))
        if r["team_files"] != [t["college"], t["nfl"]]:
            bad.append(f"{label} was not played by the run's two teams")
        again = sim.replay(t["college"], t["nfl"], r)
        if again["drives"] != r["drives"] or again["score"] != r["score"]:
            bad.append(f"{label} does not replay to the same game")
        if summ["coaches"][label] != {"college": r["models"][0], "nfl": r["models"][1]}:
            bad.append(f"{label} was not coached by the models the summary names")
        college.append(r["models"][0]); nfl.append(r["models"][1])
    if len(set(college)) != 4 or sorted(college) != sorted(nfl) or any(c == n for c, n in zip(college, nfl)):
        bad.append("not every model coached each side exactly once against another model")
    return bad


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--check":
        problems = check(sys.argv[2])
        print("the run replays exactly from its saved decisions; every model coached each side once" if not problems else "\n".join(problems))
        sys.exit(1 if problems else 0)
    if len(sys.argv) == 3 and sys.argv[1] == "--pin":      # only before the run: name the engine and teams the rules are fixed on
        f = os.path.join(sys.argv[2], "dream.json")
        cfg = load(sys.argv[2])
        cfg.update({"rules_version": sim.RULES_VERSION, "teams_sha256": teams_sha(sys.argv[2])})
        json.dump(cfg, open(f, "w", encoding="utf-8"), indent=1)
        print(f"{f}: engine and teams {cfg['teams_sha256'][:16]}, rules version {cfg['rules_version']}")
        sys.exit(0)
    write_pack(sys.argv[1])
