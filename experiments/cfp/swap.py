#!/usr/bin/env python3
"""The conference-swap experiment (AIRunsEverything): what if certain teams had played in a different conference?

Every AI gets the 2026 season with no rankings (the same pack as the no-rankings bracket run, byte for byte) plus one
more section that sets out a few "trades". In a trade two teams swap places for the regular season: each joins the
other's conference and plays the other's twelve regular-season games, same opponents, same dates, same sites. The AI
builds its bracket for the season as it was played, then replays each traded team's new schedule game by game and
builds the bracket again. Idea: Daniel, Dec 9 2026 ("certain teams playing in a different conferences and how the
rankings could have looked").

This file builds the pack and holds the answer shape and the check. The calls are made by bracket.py
("format": "swap" in bracket.json), so the existing workflow runs it unchanged.

By hand:  python3 experiments/cfp/build_pack.py experiments/cfp/swap-2026        (rebuilds the pack)
          python3 experiments/cfp/bracket.py --format swap --season swap-2026 --dry-run --out /tmp/x
"""
import csv, json, os, re, sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 32000   # four brackets and 72 game calls. Run conf-swap-1 had 16,000: Claude Haiku 5.5 thinks by default and its
                     # thinking counts toward the limit; it used about 14,000 on thinking and was cut off in all three tries.
                     # Only the Anthropic wire format sends the number (bracket.py's urllib timeout is 600 s).
TITLE_GAME = ("wins it", "loses it", "not in it")


def load(folder):
    """swap.json names the no-rankings folder the pack starts from and the trades. Games and teams come from the
    folder that one names as its source. rankings.json is never opened."""
    cfg = json.load(open(os.path.join(folder, "swap.json"), encoding="utf-8"))
    base = os.path.join(HERE, cfg["pack_from"])
    src = os.path.join(HERE, json.load(open(os.path.join(base, "norank.json"), encoding="utf-8"))["source"])
    games = list(csv.DictReader(open(os.path.join(src, "games.csv"), encoding="utf-8")))
    teams = {t["team"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    trades = [tuple(t) for t in cfg["trades"]]
    seen = [n for t in trades for n in t]
    if any(len(t) != 2 for t in trades) or len(set(seen)) != len(seen) or any(n not in teams for n in seen):
        sys.exit("swap.json: every trade is two team names from teams.csv, and no team is traded twice")
    sched = {n: schedule(n, games, teams) for n in seen}
    if any(len(s) != 12 for s in sched.values()):
        sys.exit("swap.json: a traded team did not play twelve regular-season games (the prompt and the pack say twelve)")
    for a, b in trades:
        if teams[a]["conference"] == teams[b]["conference"]:
            sys.exit(f"swap.json: {a} and {b} are in the same conference")
        if a in [g["opponent"] for g in sched[b]]:
            sys.exit(f"swap.json: {a} and {b} played each other, so neither can take the other's schedule")
    return {"cfg": cfg, "base": base, "games": games, "teams": teams, "short": short, "trades": trades, "sched": sched}


def schedule(name, games, teams):
    """The team's regular-season games in the order they were played (title games left out)."""
    out = []
    for g in games:
        if name not in (g["home"], g["away"]) or g["title_game"]:
            continue
        home = g["home"] == name
        ms, os_ = (int(g["home_score"]), int(g["away_score"])) if home else (int(g["away_score"]), int(g["home_score"]))
        opp = g["away"] if home else g["home"]
        d = date.fromisoformat(g["date"])
        out.append({"day": d.strftime("%b ") + str(d.day), "where": "neutral" if g["neutral_site"] == "1" else "home" if home else "away",
                    "opponent": opp, "record": f"{teams[opp]['wins']}-{teams[opp]['losses']}" if opp in teams else "FCS",
                    "won": ms > os_, "score": f"{ms}-{os_}", "ot": f" ({g['overtime']})" if g["overtime"] else ""})
    return out


def section(d):
    """Section 5 of the pack: the trades, with each traded team's new schedule written out. Facts only."""
    teams, short, sched = d["teams"], d["short"], d["sched"]
    out = ["", f"## 5. The {len(d['trades'])} trades (a what-if)",
           "In a trade, two teams swap places for the regular season: each joins the other's conference and plays the other's twelve "
           "regular-season games, with the same opponents, on the same dates, at the same sites (the other team's home games become its "
           "home games). Conference championship games are not part of a trade. Each trade is its own what-if: only that pair swaps, and "
           "everything else is the season as it was played. These trades did not happen; the lines below only set out which games each "
           "team would have played, and how the team that really played them did.",
           "Each line: the game's number, date, where the traded team would play it, the opponent with its real final record, and the "
           "real result of the team that played it."]
    for i, (a, b) in enumerate(d["trades"], 1):
        out += ["", f"### Trade {i}: {a} ({short[teams[a]['conference']]}) and {b} ({short[teams[b]['conference']]})"]
        for me, other in ((a, b), (b, a)):
            s = sched[other]
            w = sum(g["won"] for g in s)
            out += ["", f"{me} in the {short[teams[other]['conference']]}: the {len(s)} regular-season games {other} played "
                        f"({other} went {w}-{len(s) - w} in them; {me}'s own regular season was "
                        f"{sum(g['won'] for g in sched[me])}-{len(sched[me]) - sum(g['won'] for g in sched[me])})"]
            for n, g in enumerate(s, 1):
                tag = f"{g['opponent']} ({g['record']})"
                out.append(f"{n:>2}. {g['day']:<6} {g['where']:<7} {tag}: {other} {'won' if g['won'] else 'lost'} {g['score']}{g['ot']}")
    return "\n".join(out) + "\n"


def build_pack(folder):
    d = load(folder)
    sys.path.insert(0, HERE)
    import build_pack_norank
    base = open(os.path.join(d["base"], "data-pack.md"), encoding="utf-8").read()
    if base != build_pack_norank.build(d["base"]):
        sys.exit("the no-rankings pack on disk is not the one its season files give")
    text = base + section(d)
    leak = re.search(r"No\. ?\d|\bAP\b|top 25|ranked No|unranked|\bpoll\b(?! or)|committee No", text.replace("any poll, or the field", ""))
    if leak:
        sys.exit(f"a ranking word got into the pack: {leak.group(0)!r}")
    return text


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md (no rankings + trades): {len(text):,} characters, {text.count(chr(10)):,} lines")


# ---- the answer ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
_names = {"type": "array", "items": _s}
_side = _obj(["team", "games", "title_game", "why"], {
    "team": _s, "games": {"type": "array", "items": _obj(["opponent", "result"], {"opponent": _s, "result": {"type": "string", "enum": ["W", "L"]}})},
    "title_game": {"type": "string", "enum": list(TITLE_GAME)}, "why": _s})
SCHEMA = _obj(["bracket_as_played", "trades", "own_trade", "helped_most", "hurt_most", "what_it_shows", "summary"], {
    "bracket_as_played": _names,
    "trades": {"type": "array", "items": _obj(["trade", "teams", "bracket_after", "what_changed"], {
        "trade": {"type": "integer"}, "teams": {"type": "array", "items": _side}, "bracket_after": _names, "what_changed": _s})},
    "own_trade": _obj(["team_a", "team_b", "why"], {"team_a": _s, "team_b": _s, "why": _s}),
    "helped_most": _obj(["team", "why"], {"team": _s, "why": _s}),
    "hurt_most": _obj(["team", "why"], {"team": _s, "why": _s}),
    "what_it_shows": _s, "summary": _s})


def _opp(q):
    """The opponent a game entry names; a record or "(FCS)" a model adds after the name is dropped."""
    return re.sub(r"\s*\((?:FCS|\d+-\d+)\)\s*$", "", q["opponent"]).strip() if isinstance(q.get("opponent"), str) else None


def _bracket(x, teams, label):
    if not isinstance(x, list) or len(x) != 12 or not all(isinstance(n, str) for n in x):
        return [f"{label}: not a list of 12 team names"]
    bad = [f"{label}: unknown team: {n}" for n in x if n not in teams]
    if len(set(x)) != 12:
        bad.append(f"{label}: a team is in it twice")
    return bad


def check(p, d):
    """Why a reply is not usable (empty list = it is). Every traded team's games must be its new schedule, in order,
    each called W or L; its record is counted from those calls, never read from the reply."""
    if p is None:
        return ["the reply holds no JSON object"]
    teams, trades, sched = d["teams"], d["trades"], d["sched"]
    bad = _bracket(p.get("bracket_as_played"), teams, "bracket_as_played")
    tr = p.get("trades")
    if not isinstance(tr, list) or len(tr) != len(trades) or not all(isinstance(x, dict) for x in tr):
        return bad + [f"no list of {len(trades)} trades"]
    for i, (x, (a, b)) in enumerate(zip(tr, trades), 1):
        sides = x.get("teams")
        if x.get("trade") != i or not isinstance(sides, list) or len(sides) != 2 or not all(isinstance(s, dict) for s in sides) \
                or [s.get("team") for s in sides] != [a, b]:
            bad.append(f"trade {i}: should be {a} then {b}")
            continue
        for s, other in zip(sides, (b, a)):
            g = s.get("games")
            want = [q["opponent"] for q in sched[other]]
            if not isinstance(g, list) or not all(isinstance(q, dict) for q in g) or [_opp(q) for q in g] != want:
                bad.append(f"trade {i}, {s['team']}: the games are not {other}'s {len(want)} regular-season opponents in order")
            elif any(q.get("result") not in ("W", "L") for q in g):
                bad.append(f"trade {i}, {s['team']}: a game is not called W or L")
            if s.get("title_game") not in TITLE_GAME:
                bad.append(f"trade {i}, {s['team']}: title_game is not one of {', '.join(TITLE_GAME)}")
        bad += _bracket(x.get("bracket_after"), teams, f"trade {i} bracket_after")
    o = p.get("own_trade")
    pair = {o.get("team_a"), o.get("team_b")} if isinstance(o, dict) else set()
    if len(pair) != 2 or not pair <= set(teams):
        bad.append(f"own_trade: not two teams in the data: {sorted(map(str, pair))}")
    elif teams[o["team_a"]]["conference"] == teams[o["team_b"]]["conference"]:
        bad.append("own_trade: the two teams are in the same conference")
    elif any(pair == set(t) for t in trades):
        bad.append("own_trade: it is one of the trades already given")
    six = {n for t in trades for n in t}
    for k in ("helped_most", "hurt_most"):
        if not isinstance(p.get(k), dict) or p[k].get("team") not in six:
            bad.append(f"{k}: not one of the traded teams")
    return bad


def digest(p, d):
    """The numbers the video needs from a valid reply: each traded team's counted record and its seed before and after."""
    seed = lambda lst, n: lst.index(n) + 1 if n in lst else None
    out = {"as_played": p["bracket_as_played"], "trades": [], "own_trade": [p["own_trade"]["team_a"], p["own_trade"]["team_b"]],
           "helped_most": p["helped_most"]["team"], "hurt_most": p["hurt_most"]["team"]}
    for x in p["trades"]:
        row = {"after": x["bracket_after"], "teams": {}}
        for s in x["teams"]:
            w = sum(q["result"] == "W" for q in s["games"])
            row["teams"][s["team"]] = {"record": f"{w}-{len(s['games']) - w}", "lost_to": [_opp(q) for q in s["games"] if q["result"] == "L"],
                                       "title_game": s["title_game"], "seed_as_played": seed(p["bracket_as_played"], s["team"]),
                                       "seed_after": seed(x["bracket_after"], s["team"])}
        out["trades"].append(row)
    return out


def fake(d, rng):
    """--dry-run: a made-up reply that passes the check. Exercises the plumbing only."""
    order = sorted(d["teams"], key=lambda n: (-int(d["teams"][n]["wins"]), int(d["teams"][n]["losses"]), n))[:16]
    def twelve():
        x = list(order); rng.shuffle(x); return x[:12]
    side = lambda me, other: {"team": me, "games": [{"opponent": g["opponent"], "result": rng.choice("WWWL")} for g in d["sched"][other]],
                              "title_game": rng.choice(TITLE_GAME), "why": "dry run"}
    six = [n for t in d["trades"] for n in t]
    free = [n for n in order if n not in six]
    a = free[0]
    b = next(n for n in free if d["teams"][n]["conference"] != d["teams"][a]["conference"])
    return json.dumps({"bracket_as_played": twelve(),
                       "trades": [{"trade": i, "teams": [side(x, y), side(y, x)], "bracket_after": twelve(), "what_changed": "dry run"}
                                  for i, (x, y) in enumerate(d["trades"], 1)],
                       "own_trade": {"team_a": a, "team_b": b, "why": "dry run"},
                       "helped_most": {"team": rng.choice(six), "why": "dry run"}, "hurt_most": {"team": rng.choice(six), "why": "dry run"},
                       "what_it_shows": "dry run", "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "swap"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    d = load(folder)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one the season files give: run build_pack.py on the folder")
    prompt = open(os.path.join(HERE, "prompt-swap.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format swap; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
                    text, tin, tout, usd, usage = fake(d, random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p, d)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            row["digest"] = digest(row["parsed"], d) if row["valid"] else None
            said = "; ".join(f"{t} {v['record']} (seed {v['seed_as_played'] or 'out'} to {v['seed_after'] or 'out'})"
                             for x in row["digest"]["trades"] for t, v in x["teams"].items()) if row["valid"] else "; ".join(row["problems"])
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: {said}", flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "conference-swap", "format": "swap", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "trades": [list(t) for t in d["trades"]],
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "digest")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)
