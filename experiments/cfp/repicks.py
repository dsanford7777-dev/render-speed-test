#!/usr/bin/env python3
"""Second-chance playoff picks for the AIRunsEverything channel ("format": "cfprepicks" in bracket.json): after the
real first round, every AI is shown the four real results and its OWN official picks from run cfp-picks-1, with the
same season record as then, and picks the seven games that are left again. See README-repicks.md.

Nothing here replaces the first picks: cfp-picks-1 stays the run the scorecard videos score (README-picks.md).

The four results are read from "results" in picks-2026.json (the file the scorecard episodes fill in from a named
source). The run refuses to start until all four first-round results are there. bracket.py calls run();

    python3 experiments/cfp/repicks.py compare experiments/runs/<name>

prints, for every model, its first picks next to its second-chance picks: what it kept, what it had to change
because its team is out, what it chose to change, and whether its champion changed.

    python3 experiments/cfp/repicks.py score experiments/runs/<name>

prints both sets scored on the seven games, once later results are in picks-2026.json.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import picks as P    # noqa: E402  (the bracket, the scores' shape, the first run's official picks)

FIRST_RUN = os.path.join(HERE, "..", "runs", "cfp-picks-1")     # the official picks every model is shown
R1 = [g for g, _, _ in P.GAMES if P.ROUND[g] == "first round"]
LEFT = [(g, a, b) for g, a, b in P.GAMES if g not in R1]        # the seven games asked again, in the order played
IDS = [g for g, _, _ in LEFT]
MONTHS = {"12": "December", "01": "January"}
BY_ID = {g["id"]: g for g in P.BRACKET["games"]}

_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["games", "champion", "champion_why", "first_round_lesson", "biggest_change", "toughest_call", "summary"], {
    "games": {"type": "array", "items": _obj(["game", "winner", "loser", "score", "confidence", "why"],
                                             {"game": _s, "winner": _s, "loser": _s, "score": _s, "confidence": {"type": "integer"}, "why": _s})},
    "champion": _s, "champion_why": _s, "first_round_lesson": _s, "biggest_change": _s,
    "toughest_call": _obj(["game", "why"], {"game": _s, "why": _s}), "summary": _s})


def day(gid):
    y, m, d = BY_ID[gid]["date"].split("-")
    return f"{MONTHS[m]} {int(d)}"


def seeded(team):
    return f"{P.SEEDS[team]} {team}"


def first_round(results=None):
    """{game id: result} for the four first-round games, or exits saying which are missing. A result must fit the
    bracket (the two teams of that game, a score with a winner)."""
    results = P.BRACKET["results"] if results is None else results
    missing = [g for g in R1 if g not in results]
    if missing:
        sys.exit("picks-2026.json has no result yet for: " + ", ".join(missing)
                 + ". The second-chance run needs all four first-round results (README-repicks.md).")
    out = {}
    for g in R1:
        r = results[g]
        if {r["winner"], r["loser"]} != {BY_ID[g]["a"], BY_ID[g]["b"]} or P.points(r["score"]) is None:
            sys.exit(f"picks-2026.json results, {g}: not a result of that game")
        out[g] = r
    return out


def sides(r1):
    """[(game id, side, side)] for the seven games, the first-round ids replaced by the teams that really won."""
    won = {g: r["winner"] for g, r in r1.items()}
    return [(g, won.get(a, a), won.get(b, b)) for g, a, b in LEFT]


def results_text(r1):
    lines = []
    for g in R1:
        r = r1[g]; w, l = P.points(r["score"])
        lines.append(f"- {g}, {day(g)}: {seeded(r['winner'])} {w}, {seeded(r['loser'])} {l} (at {BY_ID[g]['site']})")
    out = sorted(r["loser"] for r in r1.values())
    return "\n".join(lines) + "\n\nOut of the playoff: " + ", ".join(out) + "."


def games_text(r1):
    name = lambda s: seeded(s) if s in P.SEEDS else f"the winner of {s}"
    rounds = [("quarterfinal", "Quarterfinals, at bowl sites:"), ("semifinal", "Semifinals, at bowl sites:")]
    lines = []
    for key, title in rounds:
        lines.append(f"- {title}")
        lines += [f"  - {g}, {day(g)}: {name(a)} v {name(b)} ({BY_ID[g]['site']})" for g, a, b in sides(r1) if P.ROUND[g] == key]
    g, a, b = sides(r1)[-1]
    lines.append(f"- {g}, {day(g)}: {name(a)} v {name(b)} ({BY_ID[g]['site']})")
    return "\n".join(lines)


def own_text(parsed):
    """A model's own first picks, quoted back to it: all 11 games and its champion."""
    one = lambda s: " ".join(str(s).split())
    lines = [f"- {x['game']}: {x['winner']} over {x['loser']}, {one(x['score'])}, confidence {x['confidence']}. Why: {one(x['why'])}"
             for x in parsed["games"]]
    lines.append(f"- Champion: {parsed['champion']}. Why: {one(parsed['champion_why'])}")
    return "\n".join(lines)


OWN_MARK = "<the model's own first picks go here: the only part of the message that differs between models>"


def prompt_text(folder, r1, own):
    """The one message a model gets; `own` is its own-picks block (OWN_MARK gives the part all models share)."""
    head = open(os.path.join(HERE, "prompt-repicks.md"), encoding="utf-8").read()
    for mark in ("{{RESULTS}}", "{{YOUR_PICKS}}", "{{GAMES}}", "{{IDS}}"):
        if head.count(mark) != 1:
            sys.exit(f"prompt-repicks.md must hold {mark} exactly once")
    head = (head.replace("{{RESULTS}}", results_text(r1)).replace("{{GAMES}}", games_text(r1))
            .replace("{{IDS}}", ", ".join(IDS)).replace("{{YOUR_PICKS}}", own))
    return head + open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()


def check(d, r1):
    """Why a reply is not a usable set of second-chance picks (empty list = it is one): the seven games in order,
    each quarterfinal between the seeded team and the real first-round winner, later games between the teams the
    reply's own picks put there, a score with a winner, a confidence from 50 to 100, the champion the winner of
    the FINAL."""
    if d is None:
        return ["the reply holds no JSON object"]
    g = d.get("games")
    if not isinstance(g, list) or not all(isinstance(x, dict) for x in g):
        return ["no games list"]
    if [x.get("game") for x in g] != IDS:
        return ["the games are not the seven games left, in order"]
    bad, won = [], {}
    for x, (gid, a, b) in zip(g, sides(r1)):
        want = {won.get(s, s) for s in (a, b)}
        if {x.get("winner"), x.get("loser")} != want or x.get("winner") == x.get("loser"):
            bad.append(f"{gid}: should be {' v '.join(sorted(str(t) for t in want))}, the reply has {x.get('winner')} over {x.get('loser')}")
        if P.points(x.get("score")) is None:
            bad.append(f"{gid}: the score {x.get('score')!r} is not <winner's points>-<loser's points>")
        c = x.get("confidence")
        if isinstance(c, bool) or not isinstance(c, (int, float)) or c != int(c) or not 50 <= c <= 100:
            bad.append(f"{gid}: the confidence {c!r} is not a whole number from 50 to 100")
        won[gid] = x.get("winner")
    if d.get("champion") != won.get("FINAL"):
        bad.append("the champion is not the winner of the FINAL")
    t = d.get("toughest_call")
    if not isinstance(t, dict) or t.get("game") not in IDS:
        bad.append(f"toughest_call: not one of the seven game ids: {t.get('game') if isinstance(t, dict) else t}")
    return bad


def compare(first, second, r1):
    """First picks against second-chance picks, game by game (rules in README-repicks.md, written before the run).
    kind: "kept" (same winner), "forced" (the team it had winning this game lost in the first round), "chose"
    (its old winner was still in the playoff and it now has another team winning this game)."""
    out_r1 = {r["loser"] for r in r1.values()}
    old = {x["game"]: x for x in first["games"]}
    rows = []
    for x in second["games"]:
        o = old[x["game"]]
        kind = "kept" if o["winner"] == x["winner"] else "forced" if o["winner"] in out_r1 else "chose"
        rows.append({"game": x["game"], "before": o["winner"], "before_loser": o["loser"], "before_score": o["score"],
                     "before_confidence": o["confidence"], "now": x["winner"], "now_loser": x["loser"], "now_score": x["score"],
                     "now_confidence": x["confidence"], "kind": kind, "same_opponent": o["loser"] == x["loser"]})
    c0, c1 = first["champion"], second["champion"]
    return {"games": rows, "champion_before": c0, "champion_now": c1,
            "champion": "kept" if c0 == c1 else "forced" if c0 in out_r1 else "chose",
            "first_round_right": sum(old[g]["winner"] == r1[g]["winner"] for g in R1),
            "kept": sum(r["kind"] == "kept" for r in rows), "forced": [r["game"] for r in rows if r["kind"] == "forced"],
            "chose": [r["game"] for r in rows if r["kind"] == "chose"]}


def fake(rng, r1):
    """--dry-run: coin-flip picks. Exercises the plumbing only."""
    won, games = {}, []
    for gid, a, b in sides(r1):
        t = [won.get(s, s) for s in (a, b)]; rng.shuffle(t)
        won[gid] = t[0]; lose = rng.randint(3, 30)
        games.append({"game": gid, "winner": t[0], "loser": t[1], "score": f"{lose + rng.randint(1, 21)}-{lose}",
                      "confidence": rng.randint(50, 100), "why": "dry run"})
    return json.dumps({"games": games, "champion": won["FINAL"], "champion_why": "dry run", "first_round_lesson": "dry run",
                       "biggest_change": "dry run", "toughest_call": {"game": rng.choice(IDS), "why": "dry run"}, "summary": "dry run"})


def firsts(models, first_run=None):
    """{model: (try number, parsed)}: every model's official first picks, or exits if one has none."""
    first_run = first_run or FIRST_RUN
    out = {}
    for m in models:
        n, parsed = P.official(first_run, m)
        if parsed is None:
            sys.exit(f"{m} has no valid picks in {os.path.normpath(first_run)}: it has no first picks to be shown")
        out[m] = (n, parsed)
    return out


def run(a, B):
    """Called by bracket.py ("format": "cfprepicks"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    r1 = first_round()
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        if not a.dry_run and not keys[provider]:
            sys.exit(f"Set {'ANTHROPIC_API_KEY' if provider == 'anthropic' else 'KIE_API_KEY'} first.")
        specs.append((provider, model))
    if len({m for _, m in specs}) != len(specs):
        sys.exit("the same model is listed twice")
    first = firsts([m for _, m in specs])
    sha_of = lambda t: hashlib.sha256(t.encode()).hexdigest()
    common = prompt_text(folder, r1, OWN_MARK)
    prompts = {m: prompt_text(folder, r1, own_text(first[m][1])) for _, m in specs}
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt-common.txt"), "w", encoding="utf-8").write(common)
    print(f"format cfprepicks; shared part of the prompt: {len(common):,} characters, sha256 {sha_of(common)[:16]}", flush=True)
    max_tokens = B.MAX_TOKENS_24

    def run_model(spec):
        provider, model = spec
        prompt, sha = prompts[model], sha_of(prompts[model])
        rows = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        open(os.path.join(a.out, model, "prompt.txt"), "w", encoding="utf-8").write(prompt)
        for n in range(1, a.tries + 1):
            t0 = time.time()
            row = {"model": model, "provider": provider, "try": n, "prompt_sha256": sha, "prompt_common_sha256": sha_of(common),
                   "first_picks_try": first[model][0], "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{n}"), r1), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], max_tokens)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, max_tokens, SCHEMA)
                p = B.parse(text)
                problems = check(p, r1)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            p = row.get("parsed") or {}
            row["games"] = [[x["game"], x["winner"], x["loser"], x["score"], x["confidence"]] for x in p["games"]] if row["valid"] else None
            row["champion"] = p.get("champion") if row["valid"] else None
            row["compare"] = compare(first[model][1], p, r1) if row["valid"] else None
            c = row["compare"]
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (", ".join(f"{g[1]} {g[3]}" for g in row["games"]) + f" | champion {c['champion_before']} -> {c['champion_now']} ({c['champion']})"
                     f" | chose to change {c['chose'] or 'nothing'}" if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "cfp-repicks", "format": "cfprepicks", "max_tokens": max_tokens, "season": a.season,
               "first_run": "cfp-picks-1", "first_round": r1, "prompt_common_sha256": sha_of(common),
               "prompt_sha256": {m: sha_of(t) for m, t in prompts.items()}, "prompt_characters": {m: len(t) for m, t in prompts.items()},
               "tries_per_model": a.tries, "dry_run": a.dry_run, "kie_wait_minutes": a.kie_wait_minutes,
               "game_ids": IDS, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "games", "champion", "compare")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


# ---- reading a finished run (the rules are in README-repicks.md, written before the run) ----
def tries(run_dir, model):
    n, out = 1, []
    while os.path.isfile(os.path.join(run_dir, model, f"try-{n}.json")):
        out.append(json.load(open(os.path.join(run_dir, model, f"try-{n}.json"), encoding="utf-8"))); n += 1
    return out


def models_of(run_dir):
    return sorted(m for m in os.listdir(run_dir) if os.path.isdir(os.path.join(run_dir, m)))


def main_compare(run_dir):
    r1 = first_round(json.load(open(os.path.join(run_dir, "summary.json"), encoding="utf-8"))["first_round"])
    print("First round as shown to the models: " + "; ".join(f"{g} {r['winner']} {r['score']} {r['loser']}" for g, r in r1.items()))
    for model in models_of(run_dir):
        rows = tries(run_dir, model)
        n0, first = P.official(FIRST_RUN, model)
        valid = [r for r in rows if r.get("valid")]
        print(f"\n{model}: {len(valid)} of {len(rows)} tries valid; first picks = try {n0} of cfp-picks-1")
        if not valid:
            continue
        champs = [r["parsed"]["champion"] for r in valid]
        print(f"  champion before {first['champion']}; now, try by try: " + ", ".join(f"try {r['try']} {r['parsed']['champion']}" for r in valid)
              + f" ({sum(c != first['champion'] for c in champs)} of {len(champs)} valid tries changed it)")
        off = valid[0]
        c = compare(first, off["parsed"], r1)
        print(f"  SECOND-CHANCE PICKS (try {off['try']}): first round right {c['first_round_right']} of 4; kept {c['kept']} of 7; "
              f"forced {c['forced'] or 'none'}; chose to change {c['chose'] or 'none'}; champion {c['champion']}")
        why = {x["game"]: x["why"] for x in off["parsed"]["games"]}
        for r in c["games"]:
            print(f"    {r['game']:10} {r['kind']:6} before {r['before']} over {r['before_loser']} {r['before_score']} ({r['before_confidence']})"
                  f"  now {r['now']} over {r['now_loser']} {r['now_score']} ({r['now_confidence']})  | {why[r['game']]}")
        p = off["parsed"]
        for k in ("champion_why", "first_round_lesson", "biggest_change", "summary"):
            print(f"    {k}: {p.get(k)}")
        print(f"    toughest_call: {p['toughest_call']}")
        for r in valid[1:]:
            cc = compare(first, r["parsed"], r1)
            print(f"  try {r['try']}: " + ", ".join(x["winner"] for x in r["parsed"]["games"]) + f" | chose {cc['chose'] or 'none'}; forced {cc['forced'] or 'none'}")


def score7(parsed, results):
    """Points on the seven games left: one for every played game whose real winner the picks have winning it."""
    by = {x["game"]: x for x in parsed["games"]}
    played = [g for g in IDS if g in results]
    return sum(by[g]["winner"] == results[g]["winner"] for g in played), len(played)


def main_score(run_dir):
    results = P.BRACKET["results"]
    for model in models_of(run_dir):
        valid = [r for r in tries(run_dir, model) if r.get("valid")]
        _, first = P.official(FIRST_RUN, model)
        if not valid:
            print(f"{model}: no valid second-chance try"); continue
        (a, n), (b, _) = score7(first, results), score7(valid[0]["parsed"], results)
        print(f"{model}: of the {n} later games played, first picks {a} right, second-chance picks (try {valid[0]['try']}) {b} right")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "compare":
        main_compare(sys.argv[2])
    elif len(sys.argv) == 3 and sys.argv[1] == "score":
        main_score(sys.argv[2])
    else:
        sys.exit("usage: python3 experiments/cfp/repicks.py compare|score experiments/runs/<name>")
