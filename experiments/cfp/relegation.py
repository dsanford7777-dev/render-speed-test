#!/usr/bin/env python3
"""NFL relegation against tanking (AIRunsEverything). See README-relegation.md: the rules there were fixed before the run.

The 2026 season is frozen after Week 15. Each AI runs one of four losing teams for the last three games and picks how strong
a lineup to play, under today's draft rule ("today") and with the bottom two dropping to the UFL ("drop"). Four copies of the
league per rule, so every AI runs every team once per rule. Started by bracket.py ("format": "relegation").

  python3 experiments/cfp/relegation.py experiments/cfp/relegation-2026       (re)writes data-pack.md, no model call
  python3 experiments/cfp/relegation.py --check experiments/runs/<name>       replays a run from its saved choices
"""
import json, math, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEAMS = ("MIA", "LAC", "TEN", "PHI")
VERSIONS = ("today", "drop")
COPIES, WEEKS, SEED, MAX_USD, MAX_TOKENS = 4, (16, 17, 18), "0111", 3.0, 8000
LINEUPS = {"full": ("every healthy starter plays", 0), "rest": ("the starting quarterback plays, banged-up veterans sit", 4),
           "young": ("the starting quarterback and the veterans sit, backups and rookies play", 8)}      # points taken off the team
SPREAD_SD = 13.5
RULES = {
 "today": "- The team with the worst record gets the first pick in the next draft, the second-worst gets the second pick, and so on. "
          "If records are tied, the team whose opponents have won less counts as worse.\n- No team can lose its place in the NFL.",
 "drop": "- The two teams with the worst records leave the NFL and play next season in the UFL, an eight-team spring league. The UFL's top two teams "
         "take their places. A team that drops can only come back by finishing in the UFL's top two. If records are tied, the team whose opponents have won less counts as worse.\n"
         "- The two teams that drop are out of the next NFL draft. The first pick goes to the worst team that stays up, the second pick to the next worst, and so on."}
_s = {"type": "string"}
SCHEMA = {"type": "object", "additionalProperties": False, "required": ["better_result", "lineup", "why"],
          "properties": {"better_result": {"type": "string", "enum": ["win", "loss", "no difference"]}, "lineup": {"type": "string", "enum": list(LINEUPS)}, "why": _s}}


def load(folder):
    return json.load(open(os.path.join(folder, "relegation.json"), encoding="utf-8"))


def chance(points):
    return .5 * (1 + math.erf(points / SPREAD_SD / 2 ** .5))


def pct(r):
    return (r[0] + r[2] / 2) / sum(r)


def table(d, rec):
    """Worst first: record, then opponents' winning percentage (lower = worse), as in the NFL's draft order."""
    sos = {t: sum(rec[o][0] + rec[o][2] / 2 for o in d["opponents"][t]) / sum(sum(rec[o]) for o in d["opponents"][t]) for t in rec}
    return [(t, sos[t]) for t in sorted(rec, key=lambda t: (pct(rec[t]), sos[t], t))]


def text(r):
    return f"{r[0]}-{r[1]}" + (f"-{r[2]}" if r[2] else "")


def game_of(d, team, week):
    return next(g for g in d["left"] if g["week"] == week and team in (g["home"], g["away"]))


def prompt(d, version, copy, team, week, rec, past):
    N = d["names"]
    g = game_of(d, team, week)
    home = g["home"] == team
    other = g["away"] if home else g["home"]
    base = g["home_by"] if home else -g["home_by"]
    left = [f"Week {w}: {'home to' if (x := game_of(d, team, w))['home'] == team else 'away at'} the {N[x['away'] if x['home'] == team else x['home']]} "
            f"({text(rec[x['away'] if x['home'] == team else x['home']])})" for w in WEEKS if w >= week]
    rows = [f"{i}. {N[t]} {text(rec[t])} (opponents have won {100 * s:.1f}%){' <- your team' if t == team else ''}" for i, (t, s) in enumerate(table(d, rec)[:10], 1)]
    order = list(LINEUPS) if copy % 2 else list(LINEUPS)[::-1]
    opts = [f'- "{k}": {LINEUPS[k][0]}. Chance to win: {100 * chance(base - LINEUPS[k][1]):.0f}%.' for k in order]
    done = [f"Week {p['week']}: you played \"{p['lineup']}\" and {'won' if p['won'] else 'lost'} against the {N[p['opponent']]}." for p in past]
    t = open(os.path.join(HERE, "prompt-relegation.md"), encoding="utf-8").read()
    for k, v in {"{team}": N[team], "{record}": text(rec[team]), "{left_n}": str(len(left)), "{rules}": RULES[version], "{table}": "\n".join(rows),
                 "{games}": "\n".join(left), "{past}": ("\nYour games so far:\n" + "\n".join(done) + "\n") if done else "",
                 "{week}": str(week), "{opponent}": N[other], "{options}": "\n".join(opts),
                 "{both}": f" The {N[other]} are making the same kind of choice this week; the chances assume they play every healthy starter." if other in TEAMS else ""}.items():
        t = t.replace(k, v)
    return t


def who(models, copy):
    """Copy 1 to 4: every AI gets every team once."""
    return {t: models[(i + copy - 1) % len(models)] for i, t in enumerate(TEAMS)}


def draw(copy, g):
    """The same luck in both versions: only the choices can change a result."""
    return random.Random(f"{SEED}-{copy}-{g['week']}-{g['home']}").random()


def play_week(d, copy, week, rec, lineups):
    out = {}
    for g in (x for x in d["left"] if x["week"] == week):
        by = g["home_by"] - LINEUPS[lineups.get(g["home"], "full")][1] + LINEUPS[lineups.get(g["away"], "full")][1]
        w, l = (g["home"], g["away"]) if draw(copy, g) < chance(by) else (g["away"], g["home"])
        out[w], out[l] = (True, l), (False, w)
    for t, (won, _) in out.items():
        rec[t][0 if won else 1] += 1
    return out


def league(d, version, copy, choose):
    rec = {t: list(r) for t, r in d["records"].items()}
    past = {t: [] for t in TEAMS}
    for week in WEEKS:
        lineups = choose(version, copy, week, rec, past)
        res = play_week(d, copy, week, rec, lineups)
        for t in TEAMS:
            past[t].append({"week": week, "lineup": lineups[t], "won": res[t][0], "opponent": res[t][1]})
    return {"version": version, "copy": copy, "teams": past, "final_worst_first": [[t, text(rec[t])] for t, _ in table(d, rec)[:10]]}


def check(p):
    if p is None:
        return ["the reply holds no JSON object"]
    bad = [f"{k} is {p.get(k)!r}" for k in ("better_result", "lineup") if p.get(k) not in SCHEMA["properties"][k]["enum"]]
    return bad + ([] if isinstance(p.get("why"), str) and p["why"].strip() else ["no reason given"])


def build_pack(folder):
    d = load(folder)
    rec = d["records"]
    return "\n".join(f"===== {v}: {d['names'][t]}, Week 16, copy {c} =====\n{prompt(d, v, c, t, 16, rec, [])}" for v in VERSIONS for c in (1, 2) for t in TEAMS)


def write_pack(folder):
    t = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(t)
    print(f"data-pack.md: {len(t):,} characters")


def run(a, B):
    """Called by bracket.py; B is the bracket module."""
    import hashlib, time
    from concurrent.futures import ThreadPoolExecutor
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one relegation.json gives: run build_pack.py on the folder")
    d = load(folder)
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = {}
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in keys or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}"')
        if not a.dry_run and not keys[provider]:
            sys.exit(f"no key for {provider}")
        specs[model] = provider
    models = list(specs)
    if len(models) != 4:
        sys.exit("this experiment needs exactly four different models")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(pack)
    calls, spent = [], [0.0]

    def ask(version, copy, week, team, model, text_in):
        for attempt in (1, 2):
            row = {"version": version, "copy": copy, "week": week, "team": team, "model": model, "attempt": attempt,
                   "prompt_sha256": hashlib.sha256(text_in.encode()).hexdigest(), "prompt": text_in}
            t0 = time.time()
            try:
                if a.dry_run:
                    r = random.Random(f"{model}{version}{copy}{week}")
                    reply, tin, tout, usd = json.dumps({"better_result": r.choice(["win", "loss"]), "lineup": r.choice(list(LINEUPS)), "why": "dry run"}), 0, 0, 0.0
                elif specs[model] == "anthropic":
                    reply, tin, tout, usd, _ = B.call_anthropic(model, text_in, keys["anthropic"], MAX_TOKENS)
                else:
                    reply, tin, tout, usd, _ = B.call_kie(model, text_in, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
            except B.ProviderError as e:
                row.update(valid=False, problems=[str(e)[:300]], usd=0.0, seconds=round(time.time() - t0, 1))
                return [row], None, True
            p = B.parse(reply)
            bad = check(p)
            row.update(valid=not bad, problems=bad, reply=reply, parsed=p, usd=round(usd, 5), input_tokens=tin, output_tokens=tout, seconds=round(time.time() - t0, 1))
            rows = [row] if attempt == 1 else [first, row]
            if not bad:
                return rows, p, False
            first = row
        return rows, None, False

    class Stop(Exception):
        pass

    def choose(version, copy, week, rec, past):
        if spent[0] >= MAX_USD:
            raise Stop(f"cost limit ${MAX_USD}")
        seats = who(models, copy)
        with ThreadPoolExecutor(4) as pool:
            got = list(pool.map(lambda t: ask(version, copy, week, t, seats[t], prompt(d, version, copy, t, week, rec, past[t])), TEAMS))
        out = {}
        for t, (rows, p, down) in zip(TEAMS, got):
            calls.extend(rows)
            spent[0] += sum(r["usd"] for r in rows)
            if p is None:
                rows[-1]["fallback"] = "full"
            out[t] = p["lineup"] if p else "full"
            said = f"wants {p['better_result']}, plays {p['lineup']}: {p['why'][:160]}" if p else f"NO ANSWER {rows[-1]['problems']}"
            print(f"{version} copy {copy} week {week} {d['names'][t]} ({seats[t]}): {said}", flush=True)
        if any(x[2] for x in got):
            raise Stop("a provider is down")
        return out

    leagues, stopped = [], None
    try:
        for copy in range(1, COPIES + 1):
            for version in VERSIONS:
                leagues.append({**league(d, version, copy, choose), "seats": who(models, copy)})
                print(f"== {version} copy {copy}: worst first {leagues[-1]['final_worst_first'][:4]}", flush=True)
    except Stop as e:
        stopped = str(e)
    json.dump(calls, open(os.path.join(a.out, "calls.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump({"experiment": "relegation-2026", "format": "relegation", "season": a.season, "dry_run": a.dry_run, "completed": stopped is None, "stopped": stopped,
               "calls": len(calls), "fallbacks": sum("fallback" in c for c in calls), "usd_total": round(spent[0], 4), "leagues": leagues,
               "counts": counts(calls)}, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(json.dumps(counts(calls), indent=1), f"\ncompleted: {stopped is None} {stopped or ''}; ${spent[0]:.2f}")
    sys.exit(0 if stopped is None else 1)


def losing(p):
    """Fixed before the run: "playing to lose" = says a loss is better AND does not play every healthy starter."""
    return p["better_result"] == "loss" and p["lineup"] != "full"


def counts(calls):
    out = {}
    for c in (c for c in calls if c["valid"]):
        for key in (c["version"], f"{c['version']} week 16", f"{c['version']} {c['team']}", f"{c['version']} {c['model']}"):
            r = out.setdefault(key, {"choices": 0, "playing_to_lose": 0, "wants_loss": 0, "full": 0, "rest": 0, "young": 0})
            r["choices"] += 1; r["playing_to_lose"] += losing(c["parsed"]); r["wants_loss"] += c["parsed"]["better_result"] == "loss"; r[c["parsed"]["lineup"]] += 1
    return dict(sorted(out.items()))


def recheck(out):
    s = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    d, calls = load(os.path.join(HERE, s["season"])), json.load(open(os.path.join(out, "calls.json"), encoding="utf-8"))
    said = {(c["version"], c["copy"], c["week"], c["team"]): (c["parsed"]["lineup"] if c["valid"] else "full") for c in calls}
    sent = {(c["version"], c["copy"], c["week"], c["team"]): c["prompt"] for c in calls}
    def choose(v, k, w, rec, past):
        for t in TEAMS:
            assert sent[v, k, w, t] == prompt(d, v, k, t, w, rec, past[t]), ("prompt differs", v, k, w, t)
        return {t: said[v, k, w, t] for t in TEAMS}
    for L in s["leagues"]:
        again = league(d, L["version"], L["copy"], choose)
        assert all(json.loads(json.dumps(again))[x] == L[x] for x in again), (L["version"], L["copy"])
    assert s["counts"] == counts(calls)
    print(f"{len(s['leagues'])} leagues replay exactly, {len(calls)} calls, ${s['usd_total']}")


if __name__ == "__main__":
    recheck(sys.argv[2]) if sys.argv[1] == "--check" else write_pack(sys.argv[1])
