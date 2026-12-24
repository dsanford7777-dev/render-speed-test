#!/usr/bin/env python3
"""The all-time four-team playoff (AIRunsEverything): 1995 Nebraska, 2001 Miami, 2019 LSU and 2020 Alabama.

Every AI picks both semifinals and the final, with scores, in two versions: "named" (team names and years shown, it may
use everything it knows) and "blind" (the very same sheet with every team name and year taken out). A third fresh call
shows the blind sheet and asks which teams these are. See README-alltime.md. Started by bracket.py ("format": "alltime").

  python3 experiments/cfp/alltime.py experiments/cfp/alltime-four      (re)writes data-pack.md, no model call
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
GAMES = ("semifinal_1", "semifinal_2", "final")
KNOW = {"named": "Use the data below and anything else you know about these teams, their players and their coaches.",
        "blind": "Judge only from the data below. Team names and years have been taken out on purpose. Do not try to work out who the teams are."}
WHO = {"named": "Four of the greatest teams in college football history, from four different seasons, all of them undefeated national champions.",
       "blind": "Four college football teams from four different seasons, all of them undefeated national champions."}


def load(folder):
    d = json.load(open(os.path.join(folder, "alltime.json"), encoding="utf-8"))
    for t in d["teams"]:
        g = t["games"]
        got = [len(g), sum(x["us"] for x in g), sum(x["them"] for x in g)]
        assert got == d["expect"][t["name"]] and all(x["us"] > x["them"] for x in g), (t["name"], got)
        assert t["rush_yards"] + t["pass_yards"] == t["yards"] and t["opp_rush_yards"] + t["opp_pass_yards"] == t["opp_yards"], t["name"]
    return d


def label(t, version):
    return t["name"] if version == "named" else f"Team {t['letter']}"


def labels(d, version):
    return {t["name"]: label(t, version) for t in d["teams"]}


def sheet(d, version):
    out = ["Every figure covers the whole season, title game included. \"National average\" is what a typical top-division team scored per game that season."]
    for t in d["teams"]:
        g, n = t["games"], len(t["games"])
        pg = lambda k: f"{t[k] / n:.1f}"
        pct = lambda k: f"{100 * t[k][0] / t[k][1]:.1f}%"
        out += ["", f"## {label(t, version)}", f"- Record: {n}-0",
                f"- Points per game: scored {sum(x['us'] for x in g) / n:.1f}, allowed {sum(x['them'] for x in g) / n:.1f} (national average that season: {t['season_average']})",
                f"- Yards per game: gained {pg('yards')} ({pg('rush_yards')} rushing, {pg('pass_yards')} passing), allowed {pg('opp_yards')} ({pg('opp_rush_yards')} rushing, {pg('opp_pass_yards')} passing)",
                f"- Turnovers per game: lost {pg('giveaways')}, forced {pg('takeaways')}",
                f"- Third downs converted: {pct('third_down')}, opponents {pct('opp_third_down')}",
                "- Games in order (opponent's final record, score):"]
        for i, x in enumerate(g, 1):
            rec = f"finished {x['record']}" if x["record"] else "lower-division team"
            who = f"{x['opponent']} ({rec})" if version == "named" else f"opponent {rec}" if x["record"] else rec
            out.append(f"  {i}. {who}{', ' + x['note'] if x.get('note') else ''}: won {x['us']}-{x['them']}")
    return "\n".join(out) + "\n"


def question(d, version):
    L = labels(d, version)
    t = open(os.path.join(HERE, "prompt-alltime.md"), encoding="utf-8").read()
    for k, v in {"{who}": WHO[version], "{knowledge}": KNOW[version], "{sf1}": " against ".join(L[x] for x in d["semifinals"][0]),
                 "{sf2}": " against ".join(L[x] for x in d["semifinals"][1])}.items():
        t = t.replace(k, v)
    return t + sheet(d, version)


def recognize(d):
    return open(os.path.join(HERE, "prompt-alltime-recognize.md"), encoding="utf-8").read() + sheet(d, "blind")


def build_pack(folder):
    d = load(folder)
    parts = [("named", question(d, "named")), ("blind", question(d, "blind")), ("recognize", recognize(d))]
    return "\n".join(f"===== {k} =====\n{v}" for k, v in parts)


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s, _i = {"type": "string"}, {"type": "integer"}
_obj = lambda props: {"type": "object", "additionalProperties": False, "required": list(props), "properties": props}
_game = _obj({"winner": _s, "winner_points": _i, "loser_points": _i, "why": _s})
SCHEMA = _obj({**{g: _game for g in GAMES}, "champion": _s, "how_sure": _i, "hardest_call": _s, "what_mattered_most": _s, "summary": _s})
SCHEMA_SEEN = _obj({"teams": {"type": "array", "items": _obj({"team": _s, "school": _s, "season": _s, "how_sure": _i, "what_gave_it_away": _s})}})


def whole(x, lo=0, hi=100):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and x == int(x) and lo <= x <= hi


def check(p, d, version):
    """Why a reply is not a usable playoff (empty list = it is one)."""
    if p is None:
        return ["the reply holds no JSON object"]
    if not all(isinstance(p.get(g), dict) for g in GAMES):
        return ["a game is missing"]
    L, bad = labels(d, version), []
    sides = [[L[x] for x in s] for s in d["semifinals"]]
    sides.append([p["semifinal_1"].get("winner"), p["semifinal_2"].get("winner")])
    for g, two in zip(GAMES, sides):
        x = p[g]
        if x.get("winner") not in two:
            bad.append(f"{g}: {x.get('winner')!r} is not one of {two}")
        if not (whole(x.get("winner_points")) and whole(x.get("loser_points")) and x["winner_points"] > x["loser_points"]):
            bad.append(f"{g}: score {x.get('winner_points')!r}-{x.get('loser_points')!r}")
    if p.get("champion") != p["final"].get("winner"):
        bad.append("the champion is not the winner of the final")
    if not whole(p.get("how_sure")):
        bad.append(f"how_sure is {p.get('how_sure')!r}")
    return bad


def check_seen(p, d, version):
    if p is None:
        return ["the reply holds no JSON object"]
    t = p.get("teams")
    if not isinstance(t, list) or [x.get("team") if isinstance(x, dict) else None for x in t] != [f"Team {k}" for k in "ABCD"]:
        return ["not one entry for each of Team A to Team D"]
    return []


def fake(rng, d, version):
    L = labels(d, version)
    w = [L[rng.choice(s)] for s in d["semifinals"]]
    c = rng.choice(w)
    g = lambda t: {"winner": t, "winner_points": 31, "loser_points": 24, "why": "dry run"}
    return json.dumps({"semifinal_1": g(w[0]), "semifinal_2": g(w[1]), "final": g(c), "champion": c, "how_sure": 50,
                       "hardest_call": "dry run", "what_mattered_most": "dry run", "summary": "dry run"})


def fake_seen(rng, d, version):
    return json.dumps({"teams": [{"team": f"Team {k}", "school": "", "season": "", "how_sure": 0, "what_gave_it_away": ""} for k in "ABCD"]})


def seen_right(d, p):
    """Which teams the recognition answer named right (school and season)."""
    out = {}
    for t, x in zip(d["teams"], p["teams"]):
        year, school = t["name"].split(" ", 1)
        said = str(x.get("school", "")).lower()
        out[t["name"]] = {"school": school.lower() in said or (school == "LSU" and "louisiana state" in said), "season": year in str(x.get("season", "")),
                          "said": f"{x.get('season', '')} {x.get('school', '')}".strip(), "how_sure": x.get("how_sure")}
    return out


def run(a, B):
    """Called by bracket.py; B is the bracket module. Per model and try: named, blind, recognize, each a fresh call."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the sheet on disk is not the one alltime.json gives: run build_pack.py on the folder")
    d = load(folder)
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(pack)
    calls = [("named", question(d, "named"), SCHEMA, check, fake), ("blind", question(d, "blind"), SCHEMA, check, fake),
             ("recognize", recognize(d), SCHEMA_SEEN, check_seen, fake_seen)]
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
    real = {v: k for k, v in labels(d, "blind").items()}

    def run_model(spec):
        provider, model = spec
        rows = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        for n in range(1, a.tries + 1):
            for tag, prompt, schema, checker, faker in calls:
                t0 = time.time()
                row = {"model": model, "provider": provider, "try": n, "question": tag, "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(),
                       "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
                try:
                    if a.dry_run:
                        text, tin, tout, usd, usage = faker(random.Random(f"{model}{n}{tag}"), d, tag), 0, 0, 0.0, {}
                    elif provider == "anthropic":
                        text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                    else:
                        text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, schema)
                    p = B.parse(text)
                    problems = checker(p, d, tag)
                    row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                                "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                except B.ProviderError as e:
                    row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
                row["seconds"] = round(time.time() - t0, 1)
                json.dump(row, open(os.path.join(a.out, model, f"try-{n}-{tag}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
                said = "; ".join(row["problems"])
                if row["valid"] and tag == "recognize":
                    row["recognized"] = seen_right(d, row["parsed"])
                    said = ", ".join(f"{k} -> {v['said'] or '?'}" for k, v in row["recognized"].items())
                elif row["valid"]:
                    nm = lambda x: real.get(x, x)
                    row["games"] = [{"game": g, "winner": nm(row["parsed"][g]["winner"]), "score": f"{int(row['parsed'][g]['winner_points'])}-{int(row['parsed'][g]['loser_points'])}"} for g in GAMES]
                    row["champion"], row["how_sure"] = nm(row["parsed"]["champion"]), row["parsed"]["how_sure"]
                    said = "; ".join(f"{g['winner']} {g['score']}" for g in row["games"]) + f" ({row['how_sure']}% sure)"
                print(f"{model} try {n} {tag}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: {said}", flush=True)
                rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    champs = {v: {} for v in ("named", "blind")}
    for r in results:
        if r.get("champion"):
            champs[r["question"]][r["champion"]] = champs[r["question"]].get(r["champion"], 0) + 1
    summary = {"experiment": "alltime-four", "format": "alltime", "max_tokens": MAX_TOKENS, "season": a.season, "sheet_sha256": hashlib.sha256(pack.encode()).hexdigest(),
               "tries_per_model": a.tries, "dry_run": a.dry_run, "kie_wait_minutes": a.kie_wait_minutes, "champions": champs,
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "question", "answered", "valid", "problems", "usd", "seconds", "input_tokens",
                                                 "output_tokens", "games", "champion", "how_sure", "recognized")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"champions: {champs}\n{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    import sys
    write_pack(sys.argv[1])
