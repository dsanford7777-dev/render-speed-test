#!/usr/bin/env python3
"""The football draft for the AIRunsEverything channel: four AIs snake-draft units (offense, defense, special teams,
coaching staff) from the 44 teams that played for the national title in the 2004 to 2025 seasons, then coach the
teams they built through two semifinals and a final in the drive-by-drive simulator (experiments/football/sim.py).

Started by bracket.py ("format": "draft", folder draft-2026). See README-draft.md for the rules that were fixed
before the run. No workflow of its own: push bracket.json, for example
  {"name": "draft-1", "format": "draft", "season": "draft-2026", "tries": 1,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

  python3 experiments/cfp/draft.py experiments/cfp/draft-2026       (re)writes data-pack.md from the pool, no model call
  python3 experiments/cfp/bracket.py --format draft --season draft-2026 --tries 1 --dry-run --out /tmp/x \
      --models anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen       (no model call)
  python3 experiments/cfp/draft.py --check experiments/runs/<name>   replays a finished run from its saved decisions

Every pick and every coaching decision is one fresh model call that sees the same rules as everyone else, both teams,
and everything that has happened so far. The models are never told which AI the other teams are.
"""
import hashlib, json, os, random, re, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
FOOTBALL = os.path.join(HERE, "..", "football")
sys.path.insert(0, FOOTBALL)
import pool as poolmod      # noqa: E402
import sim                  # noqa: E402

UNITS = ("offense", "defense", "special", "staff")
UNIT_WORDS = {"offense": "offense", "defense": "defense", "special": "special teams", "staff": "coaching staff"}
PICK_TRIES, CALL_TRIES = 3, 2
# Room for the whole answer. Only the direct Anthropic call uses the number, and there a model's thinking counts toward it:
# run draft-1 had 700 here and Claude Haiku's answers came back cut off or empty (see README-draft.md). 6000 is bracket.py's own.
MAX_TOKENS = 6000
_s = lambda enum: {"type": "string", "enum": list(enum)}
SCHEMAS = {
    "pick": {"type": "object", "additionalProperties": False, "required": ["unit", "team", "why"],
             "properties": {"unit": _s(UNITS), "team": {"type": "string"}, "why": {"type": "string"}}},
    "drive": {"type": "object", "additionalProperties": False, "required": ["approach", "tempo", "why"],
              "properties": {"approach": _s(sim.APPROACHES), "tempo": _s(sim.TEMPOS), "why": {"type": "string"}}},
    **{k: {"type": "object", "additionalProperties": False, "required": ["call", "why"],
           "properties": {"call": _s(sim.CALLS[k]), "why": {"type": "string"}}} for k in ("defense", "fourth_down", "after_td", "kickoff")}}


# ---------------------------------------------------------------- the pool as text

def load(folder):
    cfg = json.load(open(os.path.join(folder, "draft.json"), encoding="utf-8"))
    pool = json.load(open(os.path.join(FOOTBALL, "data", "pool.json"), encoding="utf-8"))
    return cfg, pool


def fresh_pool():
    """The pool as pool.py builds it from the source files now, in the form it has once saved as JSON."""
    return json.loads(json.dumps(poolmod.build()))


def sign(x):
    return f"{x:+.1f}"


def build_pack(pool):
    """The pool every AI is shown: one line a team, its real numbers and its four unit ratings."""
    out = ["THE POOL: 44 TEAMS, 176 UNITS",
           "",
           "One line per team: season and school | champion or runner-up of that season's title game | head coach | record | points scored "
           "per game - points allowed per game (that season's FBS average) | the four units.",
           "OFF = offense rating and run share. DEF = defense rating. ST = special teams rating (field goals made/tried, punting average, "
           "punt return average). STAFF = staff rating (third downs made/tried), with its run share and plays per game.",
           "To draft a unit, name the team exactly as written at the start of its line.",
           ""]
    for t in pool["teams"]:
        r, u = t["real"], t["units"]
        out.append(f"{t['key']} | {t['title_game']} | {t['head_coach']} | {r['wins']}-{r['losses']} | {r['points_per_game']} - "
                   f"{r['points_allowed_per_game']} ({r['season_average']:.1f}) | OFF {sign(u['offense']['rating'])}, run share "
                   f"{u['offense']['run_share']:.3f} | DEF {sign(u['defense']['rating'])} | ST {sign(u['special']['rating'])} (FG "
                   f"{r['fg_made']}/{r['fg_tried']}, punt {r['punt_avg']}, punt return {r['punt_return_avg']}) | STAFF "
                   f"{sign(u['staff']['rating'])} (third down {r['third_down_made']}/{r['third_down_tries']}), run share "
                   f"{u['staff']['run_share']:.3f}, {u['staff']['plays_per_game']} plays a game")
    return "\n".join(out) + "\n"


def write_pack(folder):
    cfg, pool = load(folder)
    if pool != fresh_pool():
        sys.exit("experiments/football/data/pool.json is not what pool.py builds from the sources: run pool.py")
    text = build_pack(pool)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters, {text.count(chr(10)):,} lines")


# ---------------------------------------------------------------- text shown to the models

def unit_line(kind, u):
    if kind == "offense":
        return f"offense: {u['label']}, rating {sign(u['rating'])}, run share {u['run_share']:.3f}"
    if kind == "staff":
        return f"coaching staff: {u['label']}, rating {sign(u['rating'])}, run share {u['run_share']:.3f}, {u['plays_per_game']} plays a game"
    return f"{UNIT_WORDS[kind]}: {u['label']}, rating {sign(u['rating'])}"


def fit_line(t):
    f = sim.P["fit_points_per_share"]
    pen = {a: f * (abs(s - t["offense"]["run_share"]) + abs(s - t["staff"]["run_share"])) / 2 for a, s in sim.P["approach_run_share"].items()}
    return ", ".join(f"{a} {pen[a]:.1f}" for a in sim.APPROACHES)


def spot(y):
    return f"{y} yards from the end zone"


def drive_line(d, names):
    """One drive as a line of text (the same words for both coaches). A drive with no result yet is the one being played."""
    who, score = names[d["offense"]], lambda: f"Score {names[0]} {d['score'][0]}, {names[1]} {d['score'][1]}."
    t = d.get("try")
    res = str(d["result"]) + ("" if not t else f" ({'kick good' if t['good'] else 'kick missed'})" if t["call"] == "kick" else
                              f" (two-point try {'good' if t['good'] else 'failed'})")
    live = "score" not in d          # the drive being played now (fourth-down and after-touchdown questions)
    if not d["calls"]:               # a return touchdown, or a two-point play from the third overtime on
        return f"{who}: {res}." if live else f"{d['n']}. {d['clock']}: {who}: {res}. {score()}"
    c, bits = d["calls"], []
    for x in d["series"]:
        if x["type"] == "fourth down":
            how = {"go": "went for it and " + ("made it" if x.get("good") else "was stopped"), "punt": "punted",
                   "field_goal": f"tried a {x.get('distance')}-yard field goal, " + ("good" if x.get("good") else "missed")}[x["call"]]
            bits.append(f"fourth and {x['to_go']} at {x['from']}: {how}")
        elif x["type"] == "field goal on the last play":
            bits.append(f"{x['distance']}-yard field goal try on the last play, " + ("good" if x["good"] else "missed"))
        elif x["type"] == "heave to the end zone":
            bits.append("threw to the end zone on the last play, " + ("caught" if x["good"] else "incomplete"))
    start = f"{who} ball, {d['start']} yards out" + (f" after an {d['kick']}" if d.get("kick") else "")
    calls = f"Called {c['approach']}, tempo {c['tempo']}; defense keyed {c['defense']}. " + ("; ".join(bits) + ". " if bits else "")
    if live:
        return (f"Started at {d['clock']}: {start}. {calls}The offense's edge on this drive: {sign(d['edge'])}."
                + (f" Result: {res}." if d["result"] else ""))
    return f"{d['n']}. {d['clock']}: {start}. {calls}Result: {res}. {score()}"


ASK = {
    "drive": lambda s: (f"Your offense has the ball, {spot(s['yards_to_goal'])}. Call the approach and the tempo for this drive.",
                        '{"approach": "run" | "balanced" | "pass", "tempo": "hurry" | "normal" | "slow", "why": "<one sentence>"}'),
    "defense": lambda s: (f"The other team's offense has the ball, {spot(s['yards_to_goal'])}. Choose what your defense keys on for this drive. "
                          "You do not know their call.", '{"call": "run" | "balanced" | "pass", "why": "<one sentence>"}'),
    "fourth_down": lambda s: (f"It is fourth down and {s['to_go']} for your offense, {spot(s['yards_to_goal'])}. A field goal from here is "
                              f"{s['field_goal_distance']} yards.", '{"call": "go" | "punt" | "field_goal", "why": "<one sentence>"}'),
    "after_td": lambda s: ("Your team has just scored a touchdown (the score above includes its 6 points). "
                           + ("In this overtime you must go for two." if s["must_go_for_two"] else "Kick the extra point or go for two?"),
                           '{"call": "kick" | "two", "why": "<one sentence>"}'),
    "kickoff": lambda s: ("You are behind and about to kick off. Kick deep or try an onside kick?", '{"call": "deep" | "onside", "why": "<one sentence>"}'),
}


def game_prompt(static, label, kind, s, me_i, extra="", problem=None):
    names = [t["name"] for t in ((s["my_team"], s["opp_team"]) if me_i == 0 else (s["opp_team"], s["my_team"]))]
    me, opp = s["my_team"], s["opp_team"]
    out = [static, f"THIS GAME: {label}. You coach {me['name']}. The other team is {opp['name']}.", "",
           f"YOUR TEAM ({me['name']})"] + ["- " + unit_line(k, me[k]) for k in UNITS] + [
           f"- your fit penalty by approach: {fit_line(me)}",
           f"- your offense rating minus their defense rating: {sign(me['offense']['rating'] - opp['defense']['rating'])}", "",
           f"THE OTHER TEAM ({opp['name']})"] + ["- " + unit_line(k, opp[k]) for k in UNITS] + [
           f"- their fit penalty by approach: {fit_line(opp)}",
           f"- their offense rating minus your defense rating: {sign(opp['offense']['rating'] - me['defense']['rating'])}", ""]
    if extra:
        out += [extra, ""]
    out += ["EVERY DRIVE OF THIS GAME SO FAR"]
    out += [drive_line(d, names) for d in s["drives"] if "score" in d] or ["(none yet)"]
    now = [drive_line(d, names) for d in s["drives"] if "score" not in d and (d["calls"] or d["result"])] if kind in ("fourth_down", "after_td") else []
    if now:
        out += ["", "THIS DRIVE"] + now
    if s["overtime"]:
        when = f"Overtime {s['overtime']}, no clock."
        if s.get("overtime_need") is not None:
            when += f" The other team has already had its turn in this overtime and scored {s['overtime_need']}."
        else:
            when += " Your team has the first turn in this overtime." if kind in ("drive", "fourth_down", "after_td") else ""
    else:
        when = f"{s['clock']} ({s['seconds_left_in_half']} seconds left in the half, {s['seconds_left_in_game']} in the game)."
    q, shape = ASK[kind](s)
    out += ["", "NOW", f"Score: you {s['score']['me']}, them {s['score']['opp']}. {when}", q]
    if problem:
        out += ["", f"Your last answer could not be used: {problem} Answer again."]
    out += ["", "Reply with one JSON object and nothing else:", shape]
    return "\n".join(out) + "\n"


def draft_prompt(static, pool_keys, order_n, picks, slot, problem):
    taken = {(p["unit"], p["team"]) for p in picks}
    mine = {p["unit"]: p["team"] for p in picks if p["slot"] == slot}
    need = [u for u in UNITS if u not in mine]
    n = len(picks) + 1
    out = [static, "THE DRAFT SO FAR"]
    out += [f"Pick {p['pick']} (round {p['round']}), Team {p['slot'] + 1}: {p['team']} {UNIT_WORDS[p['unit']]}" for p in picks] or ["(no picks yet)"]
    rest = [f"Team {order_n[k] + 1}" for k in range(n, 16)]
    out += ["", f"YOU ARE TEAM {slot + 1}. It is pick {n} of 16 (round {(n - 1) // 4 + 1}) and it is your pick.",
            "Your units so far: " + (", ".join(f"{mine[u]} {UNIT_WORDS[u]}" for u in UNITS if u in mine) or "none") + ".",
            "You still need: " + ", ".join(f"{u} ({UNIT_WORDS[u]})" if u in ("special", "staff") else u for u in need) + ".",
            "The picks after this one, in order: " + (", ".join(rest) if rest else "none, this is the last pick") + "."]
    if problem:
        out += ["", f"Your last answer could not be used: {problem} Answer again."]
    out += ["", "Reply with one JSON object and nothing else:",
            '{"unit": "offense" | "defense" | "special" | "staff", "team": "<season and school exactly as in the pool, for example 2019 LSU>", "why": "<two sentences at most>"}']
    return "\n".join(out) + "\n", need, taken


# ---------------------------------------------------------------- the run

EFFORT = None                                  # a format can set this to "low", the level the other three makers' models are asked at


class Ctx:
    """Everything a model call needs: the bracket module's callers, keys, the dry-run switch and the running bill."""

    def __init__(self, a, B, seed, max_usd, max_minutes):
        self.a, self.B, self.seed, self.lock, self.usd, self.calls = a, B, seed, threading.Lock(), 0.0, 0
        self.max_usd, self.stopped, self.give_up = max_usd, None, time.time() + 60 * max_minutes
        self.unusable = {}                      # model -> answers that could not be used (shown in summary.json)
        self.keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}

    def bad(self, model):
        with self.lock:
            self.unusable[model] = self.unusable.get(model, 0) + 1

    def call(self, spec, prompt, schema):
        """One fresh call. Returns a record with the reply text; raises B.ProviderError if the provider stays down."""
        provider, model = spec
        t0 = time.time()
        if self.stopped:                      # the other semifinal has already failed: ask (and pay for) nothing more
            raise self.B.ProviderError(self.stopped)
        if self.usd >= self.max_usd:
            raise self.B.ProviderError(f"the run reached its cost limit of ${self.max_usd:.2f} (draft.json max_usd)")
        if time.time() > self.give_up:          # stop cleanly before the workflow's own 120-minute limit cuts the run off
            raise self.B.ProviderError("the run reached its time limit (draft.json max_minutes)")
        if provider == "anthropic":
            text, tin, tout, usd, _ = self.B.call_anthropic(model, prompt, self.keys["anthropic"], MAX_TOKENS, **({"effort": EFFORT} if EFFORT else {}))
        else:
            text, tin, tout, usd, _ = self.B.call_kie(model, prompt, self.keys["kie"], self.a.kie_wait_minutes, MAX_TOKENS, schema)
        with self.lock:
            self.usd += usd; self.calls += 1
        return {"reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "seconds": round(time.time() - t0, 1),
                "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}


def match_team(text, keys):
    """The pool key a model's "team" names, or None. Forgiving about case, spaces and a trailing unit word."""
    t = re.sub(r"\s+", " ", str(text)).strip().lower()
    t = re.sub(r"\s+(offense|defense|special teams|special|coaching staff|staff)$", "", t)
    low = {k.lower(): k for k in keys}
    if t in low:
        return low[t]
    m = re.fullmatch(r"(.+?) (\d{4})", t)            # "LSU 2019"
    return low.get(f"{m.group(2)} {m.group(1)}") if m else None


def fake_pick(rng, need, taken, pool):
    u = rng.choice(need)
    best = sorted((t for t in pool["teams"] if (u, t["key"]) not in taken), key=lambda t: -t["units"][u]["rating"])[:6]
    return json.dumps({"unit": u, "team": rng.choice(best)["key"], "why": "dry run"})


def run_draft(ctx, static, pool, specs, order, log):
    keys = [t["key"] for t in pool["teams"]]
    by_key = {t["key"]: t for t in pool["teams"]}
    order_n = [(k % 4) if (k // 4) % 2 == 0 else 3 - (k % 4) for k in range(16)]      # slot on the clock for picks 1..16
    picks = []
    for n in range(16):
        slot, spec, problem, done = order_n[n], specs[order[order_n[n]]], None, None
        for attempt in range(1, PICK_TRIES + 1):
            prompt, need, taken = draft_prompt(static, keys, order_n, picks, slot, problem)
            if ctx.a.dry_run:
                rec = {"reply": fake_pick(random.Random(f"{ctx.seed}-pick-{n}-{attempt}"), need, taken, pool), "usd": 0.0}
            else:
                rec = ctx.call(spec, prompt, SCHEMAS["pick"])
            d = ctx.B.parse(rec["reply"])
            team = match_team(d.get("team"), keys) if isinstance(d, dict) else None
            unit = d.get("unit") if isinstance(d, dict) else None
            if not isinstance(d, dict):
                problem = "it held no JSON object."
            elif unit not in UNITS:
                problem = f'"unit" must be one of offense, defense, special, staff; you wrote {json.dumps(unit)}.'
            elif unit not in need:
                problem = f"you already have a {UNIT_WORDS[unit]} unit."
            elif not team:
                problem = f'{json.dumps(d.get("team"))} is not a team in the pool; write the season and school as at the start of a pool line.'
            elif (unit, team) in taken:
                problem = f"the {team} {UNIT_WORDS[unit]} is already taken."
            else:
                problem = None
            rec.update({"pick": n + 1, "slot": slot, "model": spec[1], "attempt": attempt, "parsed": d, "valid": problem is None,
                        "problem": problem, "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "prompt_tail": prompt[len(static):]})
            log.append(rec)
            if problem is not None:
                ctx.bad(spec[1])
            if problem is None:
                done = {"unit": unit, "team": team, "why": str(d.get("why", ""))[:600], "auto": False}
                break
        if not done:      # three unusable answers: the best-rated unit left, of the first kind it still needs
            unit = need[0]
            team = max((k for k in keys if (unit, k) not in taken), key=lambda k: by_key[k]["units"][unit]["rating"])
            done = {"unit": unit, "team": team, "why": "", "auto": True}
        done.update({"pick": n + 1, "round": n // 4 + 1, "slot": slot, "model": spec[1]})
        picks.append(done)
        print(f"pick {n + 1:>2} Team {slot + 1} ({spec[1]}): {done['team']} {UNIT_WORDS[done['unit']]}" + (" [AUTO after 3 unusable answers]" if done["auto"] else ""), flush=True)
    teams = []
    for slot in range(4):
        mine = {p["unit"]: by_key[p["team"]]["units"][p["unit"]] for p in picks if p["slot"] == slot}
        teams.append({"name": f"Team {slot + 1}", **{u: mine[u] for u in UNITS}})
    return picks, teams


class ModelCoach:
    """Asks one model for every decision of one team in one game. In a dry run the reply is the chart coach's call with
    some dice, so every kind of prompt is still built and every kind of call still reaches the engine, at no cost."""

    def __init__(self, ctx, spec, static, label, me_i, log, extra=""):
        self.ctx, self.spec, self.static, self.label, self.me_i, self.log, self.extra = ctx, spec, static, label, me_i, log, extra
        self.rng = random.Random(f"{ctx.seed}-{label}-{me_i}-dry")

    def fake(self, kind, s):
        c = sim.ChartCoach().decide(kind, s)
        if kind == "drive" and self.rng.random() < 0.4:
            c["approach"] = self.rng.choice(sim.APPROACHES)
        if kind == "defense":
            c["call"] = self.rng.choice(sim.FOCUS)
        if kind == "fourth_down" and self.rng.random() < 0.1:
            c["call"] = "go"
        return json.dumps({**c, "why": "dry run"})

    def decide(self, kind, s):
        if kind == "after_td" and s["must_go_for_two"]:       # no choice to make, so no call to pay for
            return {"call": "two", "why": "(the overtime rule: a two-point try is required)"}
        last, problem = None, None
        for attempt in range(1, CALL_TRIES + 1):
            try:
                prompt = game_prompt(self.static, self.label, kind, s, self.me_i, self.extra, problem)
                rec = {"reply": self.fake(kind, s), "usd": 0.0} if self.ctx.a.dry_run else self.ctx.call(self.spec, prompt, SCHEMAS[kind])
                d = self.ctx.B.parse(rec["reply"])
            except Exception as e:      # a provider that stays down, or a fault in this runner: the game stops and the run is not used
                self.ctx.stopped = self.ctx.stopped or f"stopped in {self.label}: {self.spec[1]}: {e!r}"[:400]
                raise sim.StopGame(self.ctx.stopped)
            ok = sim.valid_call(kind, d)
            problem = None if ok else "it was not the JSON object asked for, with one of the listed values."
            rec.update({"game": self.label, "team": s["me"], "model": self.spec[1], "kind": kind, "attempt": attempt, "parsed": d, "valid": ok,
                        "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "prompt_tail": prompt[len(self.static):]})
            self.log.append(rec)
            last = d
            if ok:
                return d
            self.ctx.bad(self.spec[1])
        return last if isinstance(last, dict) else {}       # the engine logs it and lets its chart coach make this call


def play(ctx, static, label, teams, slots, specs, order, out, extra=""):
    """One game between the teams in two draft slots; saves <label>.json and <label>-calls.json. Returns the result."""
    log, t = [], [teams[slots[0]], teams[slots[1]]]
    coaches = [ModelCoach(ctx, specs[order[slots[i]]], static, label, i, log, extra) for i in (0, 1)]
    try:
        res = sim.play_game(t[0], t[1], f"{ctx.seed}-{label}", coaches[0], coaches[1])
    finally:
        json.dump(log, open(os.path.join(out, f"{label}-calls.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    res.update({"game": label, "slots": list(slots), "models": [specs[order[s]][1] for s in slots], "team_files": t})
    json.dump(res, open(os.path.join(out, f"{label}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    fb = sum(d["fallback"] for d in res["decisions"])
    print(f"{label}: {res['teams'][0]} ({res['models'][0]}) {res['score'][0]}, {res['teams'][1]} ({res['models'][1]}) {res['score'][1]}"
          + (f", {res['overtimes']} overtime(s)" if res["overtimes"] else "") + f"; {len(res['decisions'])} decisions, {fb} made by the chart coach", flush=True)
    return res


def run(a, B):
    """Called by bracket.py ("format": "draft"); B is the bracket module (its callers, prices and limits)."""
    folder = os.path.join(HERE, a.season)
    cfg, pool = load(folder)
    if a.tries != 1 and not a.dry_run:      # (the workflow's free dry run passes no --tries)
        sys.exit('the draft is played once: set "tries": 1 in bracket.json')
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pool != fresh_pool() or pack != build_pack(pool):
        sys.exit("the pool or its pack on disk is not what the sources give: run pool.py, then build_pack.py on the folder")
    if cfg.get("rules_version") != sim.RULES_VERSION or cfg.get("engine_sha256") != engine_sha():
        sys.exit("draft.json does not name this engine (rules_version, engine_sha256): the engine changed after the rules were fixed")
    rules = open(os.path.join(HERE, "prompt-draft-rules.md"), encoding="utf-8").read()
    static_draft = open(os.path.join(HERE, "prompt-draft.md"), encoding="utf-8").read() + rules + "\n" + pack + "\n"
    static_game = open(os.path.join(HERE, "prompt-draft-game.md"), encoding="utf-8").read() + rules + "\n"
    sha = {"draft": hashlib.sha256(static_draft.encode()).hexdigest(), "game": hashlib.sha256(static_game.encode()).hexdigest()}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        specs.append((provider, model))
    # A dry run never plays the real seed: the run's own draft order and dice are first used in the run itself.
    seed = f"dry-{cfg['seed']}" if a.dry_run else cfg["seed"]
    ctx = Ctx(a, B, seed, float(cfg["max_usd"]), float(cfg["max_minutes"]))
    for provider, _ in specs:
        if not a.dry_run and not ctx.keys[provider]:
            sys.exit(f"Set {'ANTHROPIC_API_KEY' if provider == 'anthropic' else 'KIE_API_KEY'} first.")
    if len(specs) != 4 or len({m for _, m in specs}) != 4:
        sys.exit("the draft needs exactly four different models")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt-draft.txt"), "w", encoding="utf-8").write(static_draft)
    open(os.path.join(a.out, "prompt-game.txt"), "w", encoding="utf-8").write(static_game)
    print(f"format draft; seed {seed}; draft prompt {len(static_draft):,} characters, sha256 {sha['draft'][:16]}; "
          f"game prompt {len(static_game):,} characters, sha256 {sha['game'][:16]}", flush=True)
    order = list(range(4))
    random.Random(f"draft-order-{seed}").shuffle(order)          # order[slot] = index into the models as listed
    print("draft order: " + ", ".join(f"Team {s + 1} = {specs[order[s]][1]}" for s in range(4)), flush=True)
    summary = {"experiment": "football-draft", "format": "draft", "season": a.season, "seed": seed, "max_usd": ctx.max_usd, "dry_run": a.dry_run,
               "rules_version": sim.RULES_VERSION, "engine_sha256": engine_sha(), "prompt_sha256": sha, "kie_wait_minutes": a.kie_wait_minutes,
               "teams_models": {f"Team {s + 1}": specs[order[s]][1] for s in range(4)}, "completed": False}

    def save():
        summary.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "max_tokens": MAX_TOKENS, "unusable_answers": dict(ctx.unusable)})
        json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    dlog = []
    try:
        try:
            picks, teams = run_draft(ctx, static_draft, pool, specs, order, dlog)
        finally:
            json.dump(dlog, open(os.path.join(a.out, "draft-calls.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        json.dump({"order": summary["teams_models"], "picks": picks, "teams": teams}, open(os.path.join(a.out, "draft.json"), "w", encoding="utf-8"),
                  indent=1, ensure_ascii=False)
        summary.update({"picks": picks, "teams": teams, "auto_picks": sum(p["auto"] for p in picks)})
        save()
        with ThreadPoolExecutor(max_workers=2) as ex:
            f1 = ex.submit(play, ctx, static_game, "semifinal-1", teams, (0, 3), specs, order, a.out)
            f2 = ex.submit(play, ctx, static_game, "semifinal-2", teams, (1, 2), specs, order, a.out)
            s1, s2 = f1.result(), f2.result()
        scout = ["BOTH SEMIFINALS, EVERY DRIVE (the same for both coaches)"]
        for r in (s1, s2):
            scout += [f"{r['game']}: {r['teams'][0]} {r['score'][0]}, {r['teams'][1]} {r['score'][1]}"
                      + (f" after {r['overtimes']} overtime(s)" if r["overtimes"] else "")] + [drive_line(d, r["teams"]) for d in r["drives"]]
        fin = play(ctx, static_game, "final", teams, (s1["slots"][s1["winner"]], s2["slots"][s2["winner"]]), specs, order, a.out, "\n".join(scout))
    except (B.ProviderError, sim.StopGame) as e:
        summary["stopped"] = str(e)[:400]
        save()
        print(f"NOT COMPLETED: {e}. This run is not used; the next one starts from the draft again under a new name.", flush=True)
        sys.exit(1)
    games = {}
    for r in (s1, s2, fin):
        games[r["game"]] = {"teams": r["teams"], "models": r["models"], "score": r["score"], "winner": r["winner_name"],
                            "winner_model": r["models"][r["winner"]], "overtimes": r["overtimes"], "decisions": len(r["decisions"]),
                            "chart_coach_calls": sum(d["fallback"] for d in r["decisions"])}
    summary.update({"games": games, "champion": fin["winner_name"], "champion_model": fin["models"][fin["winner"]], "completed": True})
    save()
    bad = check(a.out)
    if a.dry_run and any(g["chart_coach_calls"] for g in games.values()):
        bad.append("a dry-run call was not usable: the runner is building a bad prompt or reply")
    print("answers that could not be used, by model: " + (", ".join(f"{m} {n}" for m, n in sorted(ctx.unusable.items())) or "none"), flush=True)
    print(f"champion: {summary['champion']} ({summary['champion_model']}); {ctx.calls} model calls, ${ctx.usd:.2f}"
          + ("" if not bad else "; SELF-CHECK FAILED: " + "; ".join(bad)), flush=True)
    sys.exit(1 if bad else 0)


def engine_sha():
    """A fingerprint of the engine's code and numbers and of the pool, so draft.json can pin what the rules were fixed on."""
    h = hashlib.sha256()
    for p in (os.path.join(FOOTBALL, "sim.py"), os.path.join(FOOTBALL, "data", "pool.json")):
        h.update(open(p, "rb").read())
    return h.hexdigest()


def check(out):
    """Re-derive a finished run from its own files: the draft is legal, every game replays to the same drives and score
    from its seed and saved decisions, and the final was played by the two semifinal winners. Returns problems."""
    bad = []
    d = json.load(open(os.path.join(out, "draft.json"), encoding="utf-8"))
    pool = {t["key"]: t for t in json.load(open(os.path.join(FOOTBALL, "data", "pool.json"), encoding="utf-8"))["teams"]}
    seen = set()
    for n, p in enumerate(d["picks"]):
        want = (n % 4) if (n // 4) % 2 == 0 else 3 - (n % 4)
        if p["slot"] != want or p["pick"] != n + 1:
            bad.append(f"pick {n + 1} is out of snake order")
        if (p["unit"], p["team"]) in seen or p["team"] not in pool:
            bad.append(f"pick {n + 1} is not a free unit of the pool")
        seen.add((p["unit"], p["team"]))
    for slot, t in enumerate(d["teams"]):
        mine = {p["unit"]: p["team"] for p in d["picks"] if p["slot"] == slot}
        if sorted(mine) != sorted(UNITS) or any(t[u] != pool[mine[u]]["units"][u] for u in UNITS if u in mine):
            bad.append(f"Team {slot + 1} is not the four units it drafted, with the pool's ratings")
    res = {}
    for label in ("semifinal-1", "semifinal-2", "final"):
        r = res[label] = json.load(open(os.path.join(out, f"{label}.json"), encoding="utf-8"))
        t = [d["teams"][s] for s in r["slots"]]
        again = sim.replay(t[0], t[1], r)
        if again["drives"] != r["drives"] or again["score"] != r["score"]:
            bad.append(f"{label} does not replay to the same game")
    if (res["semifinal-1"]["slots"], res["semifinal-2"]["slots"]) != ([0, 3], [1, 2]):
        bad.append("the semifinals are not Team 1 v Team 4 and Team 2 v Team 3")
    if res["final"]["slots"] != [res[g]["slots"][res[g]["winner"]] for g in ("semifinal-1", "semifinal-2")]:
        bad.append("the final was not played by the two semifinal winners")
    return bad


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--check":
        problems = check(sys.argv[2])
        print("the run replays exactly from its saved decisions; the draft is legal" if not problems else "\n".join(problems))
        sys.exit(1 if problems else 0)
    if len(sys.argv) == 3 and sys.argv[1] == "--pin":      # only before the run: name the engine the rules are fixed on
        f = os.path.join(sys.argv[2], "draft.json")
        cfg = json.load(open(f, encoding="utf-8"))
        cfg.update({"rules_version": sim.RULES_VERSION, "engine_sha256": engine_sha()})
        json.dump(cfg, open(f, "w", encoding="utf-8"), indent=1)
        print(f"{f}: engine {cfg['engine_sha256'][:16]}, rules version {cfg['rules_version']}")
        sys.exit(0)
    write_pack(sys.argv[1])
