#!/usr/bin/env python3
"""Playoff picks experiment for the AIRunsEverything channel ("format": "cfppicks" in bracket.json): every AI gets the
same season record (season-2026/data-pack.md, byte for byte the pack of run cfp-bracket-1) and picks the winner and
score of all 11 games of the real 2026-27 College Football Playoff, before any is played. See README-picks.md.

The real bracket is picks-2026.json (written by hand from the sources named in it). bracket.py calls run(); the
scorecard episodes fill in "results" in picks-2026.json and run

    python3 experiments/cfp/picks.py score experiments/runs/<name>

which prints, for every model, its official picks (try 1, or its first valid try) scored against the real results.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
BRACKET = json.load(open(os.path.join(HERE, "picks-2026.json"), encoding="utf-8"))
GAMES = [(g["id"], g["a"], g["b"]) for g in BRACKET["games"]]
IDS = [g for g, _, _ in GAMES]
SEEDS = BRACKET["seeds"]
ROUND = {g["id"]: g["round"] for g in BRACKET["games"]}

_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["games", "champion", "champion_why", "biggest_upset", "toughest_call", "summary"], {
    "games": {"type": "array", "items": _obj(["game", "winner", "loser", "score", "confidence", "why"],
                                             {"game": _s, "winner": _s, "loser": _s, "score": _s, "confidence": {"type": "integer"}, "why": _s})},
    "champion": _s, "champion_why": _s, "biggest_upset": _s,
    "toughest_call": _obj(["game", "why"], {"game": _s, "why": _s}), "summary": _s})


def points(score):
    """"31-24" -> (31, 24), or None when it is not <winner's points>-<loser's points> with a winner."""
    m = re.fullmatch(r"\s*(\d{1,3})\s*-\s*(\d{1,3})\s*", str(score))
    return (int(m.group(1)), int(m.group(2))) if m and int(m.group(1)) > int(m.group(2)) else None


def check(d):
    """Why a reply is not a usable set of picks (empty list = it is one): the 11 games in the bracket's order, each
    between the two teams the bracket and the reply's own earlier picks put there, a score with a winner, a
    confidence from 50 to 100, the champion the winner of the FINAL."""
    if d is None:
        return ["the reply holds no JSON object"]
    g = d.get("games")
    if not isinstance(g, list) or not all(isinstance(x, dict) for x in g):
        return ["no games list"]
    if [x.get("game") for x in g] != IDS:
        return ["the games are not the 11 games of the bracket, in order"]
    bad, won = [], {}
    for x, (gid, a, b) in zip(g, GAMES):
        sides = {won.get(s, s) for s in (a, b)}
        if {x.get("winner"), x.get("loser")} != sides or x.get("winner") == x.get("loser"):
            bad.append(f"{gid}: should be {' v '.join(sorted(str(t) for t in sides))}, the reply has {x.get('winner')} over {x.get('loser')}")
        if points(x.get("score")) is None:
            bad.append(f"{gid}: the score {x.get('score')!r} is not <winner's points>-<loser's points>")
        c = x.get("confidence")
        if isinstance(c, bool) or not isinstance(c, (int, float)) or c != int(c) or not 50 <= c <= 100:
            bad.append(f"{gid}: the confidence {c!r} is not a whole number from 50 to 100")
        won[gid] = x.get("winner")
    if d.get("champion") != won.get("FINAL"):
        bad.append("the champion is not the winner of the FINAL")
    t = d.get("toughest_call")
    if not isinstance(t, dict) or t.get("game") not in IDS:
        bad.append(f"toughest_call: not one of the 11 game ids: {t.get('game') if isinstance(t, dict) else t}")
    return bad


def fake(rng):
    """--dry-run: coin-flip picks. Exercises the plumbing only."""
    won, games = {}, []
    for gid, a, b in GAMES:
        t = [won.get(s, s) for s in (a, b)]; rng.shuffle(t)
        won[gid] = t[0]; lose = rng.randint(3, 30)
        games.append({"game": gid, "winner": t[0], "loser": t[1], "score": f"{lose + rng.randint(1, 21)}-{lose}",
                      "confidence": rng.randint(50, 100), "why": "dry run"})
    return json.dumps({"games": games, "champion": won["FINAL"], "champion_why": "dry run", "biggest_upset": "dry run",
                       "toughest_call": {"game": rng.choice(IDS), "why": "dry run"}, "summary": "dry run"})


def upsets(parsed):
    """The games of a valid reply that the lower seed (the bigger number) won: [(game id, winner, loser)]."""
    return [(x["game"], x["winner"], x["loser"]) for x in parsed["games"] if SEEDS[x["winner"]] > SEEDS[x["loser"]]]


def prompt_text(folder):
    """The one message every model gets. Stops if the hand-written prompt and picks-2026.json name different games."""
    head = open(os.path.join(HERE, "prompt-picks.md"), encoding="utf-8").read()
    for g in BRACKET["games"]:
        if f"{g['id']}, " not in head:
            sys.exit(f"prompt-picks.md does not list the game {g['id']}")
        line = next(l for l in head.splitlines() if l.strip().startswith(f"- {g['id']}, "))
        for side in (g["a"], g["b"]):
            want = f"{SEEDS[side]} {side}" if side in SEEDS else f"the winner of {side}"
            if want not in line:
                sys.exit(f"prompt-picks.md, game {g['id']}: \"{want}\" is not in its line")
    if f"in exactly this order:\n        {', '.join(IDS)} ..." not in head:
        sys.exit("prompt-picks.md does not list the 11 game ids in the bracket's order")
    return head + open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()


def run(a, B):
    """Called by bracket.py ("format": "cfppicks"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import csv, hashlib, random, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    teams = {t["team"] for t in csv.DictReader(open(os.path.join(folder, "teams.csv"), encoding="utf-8"))}
    if not set(SEEDS) <= teams:
        sys.exit(f"picks-2026.json names teams the data does not have: {sorted(set(SEEDS) - teams)}")
    prompt = prompt_text(folder)
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format cfppicks; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
    max_tokens = B.MAX_TOKENS_24

    def run_model(spec):
        provider, model = spec
        rows = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        for n in range(1, a.tries + 1):
            t0 = time.time()
            row = {"model": model, "provider": provider, "try": n, "prompt_sha256": sha,
                   "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], max_tokens)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, max_tokens, SCHEMA)
                p = B.parse(text)
                problems = check(p)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            p = row.get("parsed") or {}
            row["games"] = [[x["game"], x["winner"], x["loser"], x["score"], x["confidence"]] for x in p["games"]] if row["valid"] else None
            row["champion"] = p.get("champion") if row["valid"] else None
            row["upsets"] = [u[0] for u in upsets(p)] if row["valid"] else None
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (", ".join(f"{g[1]} {g[3]}" for g in row["games"]) + f" | champion {row['champion']}" if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "cfp-picks", "format": "cfppicks", "max_tokens": max_tokens, "season": a.season, "prompt_sha256": sha,
               "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run, "kie_wait_minutes": a.kie_wait_minutes,
               "game_ids": IDS, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "games", "champion", "upsets")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


# ---- scoring (the rules are in README-picks.md, written before the run) ----
def official(run_dir, model):
    """(try number, parsed reply) of the picks that are scored: try 1, or the first valid try if try 1 is not valid."""
    n = 1
    while os.path.isfile(os.path.join(run_dir, model, f"try-{n}.json")):
        row = json.load(open(os.path.join(run_dir, model, f"try-{n}.json"), encoding="utf-8"))
        if row.get("valid"):
            return n, row["parsed"]
        n += 1
    return None, None


def score(parsed, results):
    """results: {game id: {"winner": team, "loser": team, "score": "W-L"}} for the games played so far.
    One point for every played game whose real winner is the team the picks have winning THAT game. Returns
    {"right": n, "played": n, "games": {id: True/False}, "alive": can its champion still win, "title_miss": points
    its FINAL score is off (winner's points + loser's points), None until the FINAL is played}."""
    by = {x["game"]: x for x in parsed["games"]}
    games = {gid: by[gid]["winner"] == r["winner"] for gid, r in results.items()}
    losers = {r["loser"] for r in results.values()}
    miss = None
    if "FINAL" in results:
        (pw, pl), (rw, rl) = points(by["FINAL"]["score"]), points(results["FINAL"]["score"])
        miss = abs(pw - rw) + abs(pl - rl)
    return {"right": sum(games.values()), "played": len(games), "games": games, "alive": parsed["champion"] not in losers, "title_miss": miss}


def main_score(run_dir):
    results = BRACKET["results"]
    won = {}
    for gid, a, b in GAMES:      # the real results must fit the bracket too
        if gid in results:
            r = results[gid]
            if {r["winner"], r["loser"]} != {won.get(s, s) for s in (a, b)} or points(r["score"]) is None:
                sys.exit(f"picks-2026.json results, {gid}: not a result of that game")
            won[gid] = r["winner"]
    table = []
    for model in sorted(m for m in os.listdir(run_dir) if os.path.isdir(os.path.join(run_dir, m))):
        n, parsed = official(run_dir, model)
        if parsed is None:
            print(f"{model}: no valid try"); continue
        s = score(parsed, results)
        table.append((-s["right"], s["title_miss"] if s["title_miss"] is not None else 0, model, n, s, parsed))
    for _, _, model, n, s, parsed in sorted(table, key=lambda t: t[:3]):
        marks = " ".join(f"{gid}:{'Y' if ok else 'n'}" for gid, ok in s["games"].items())
        print(f"{model} (try {n}): {s['right']} of {s['played']} right; champion pick {parsed['champion']} "
              f"{'still alive' if s['alive'] else 'OUT'}; title score off by {s['title_miss']}  [{marks}]")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "score":
        main_score(sys.argv[2])
    else:
        sys.exit("usage: python3 experiments/cfp/picks.py score experiments/runs/<name>")
