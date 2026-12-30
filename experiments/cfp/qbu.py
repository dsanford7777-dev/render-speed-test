#!/usr/bin/env python3
"""Which school is Quarterback U? For the AIRunsEverything channel. See README-qbu.md.

Four AIs rank the same six schools by their quarterbacks, four times. Every answer is a fresh call:
  college   college careers only, at that school
  nfl       NFL careers only
  all       everything counts, a transfer belongs to the LAST college he played for
  home      everything counts, a transfer belongs to the FIRST four-year college he joined
Started by bracket.py ("format": "qbu").

  python3 experiments/cfp/qbu.py experiments/cfp/qbu-6 [draft_picks.csv]
      checks the table and (re)writes data-pack.md, no model call. With nflverse's draft_picks.csv it first refreshes nfl.csv.
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 6000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("college", "nfl", "all", "home")
SCHOOLS = ("Oklahoma", "Michigan", "Alabama", "Ohio State", "LSU", "USC")
LAST = "A quarterback who transferred is listed only under the last college he played for."
RULE = {
    "college": "Only what they did in college, at the school they are listed under, counts. Ignore everything they did in the NFL. " + LAST,
    "nfl": "Only what they did in the NFL counts. Ignore everything they did in college. " + LAST,
    "all": "Everything counts, college and NFL. " + LAST,
    "home": "Everything counts, college and NFL. A quarterback who transferred is listed only under the first four-year college he joined, "
            "and that school gets credit for his whole career, wherever he played it."}
PROMPT = """Which school is Quarterback U? Below are six college football programs and their quarterbacks. Rank the six schools from best to worst by their quarterbacks.

{rule}

Judge only the quarterbacks listed. How you weigh stars against depth is your call.

Reply with ONE JSON object and nothing else, in this shape:
{{"how_you_judged": "<one sentence>",
 "ranking": [{{"school": "<school as written below>", "why": "<at most 20 words>"}}, ... all 6, best first],
 "deciding_quarterback": {{"name": "<the one quarterback who mattered most to your No. 1 pick>", "why": "<one sentence>"}},
 "closest_call": "<one sentence>"}}

THE QUARTERBACKS
"""
NOTES = """
Notes
- Who is listed: every quarterback drafted by the NFL since 1998, plus four college quarterbacks who were undrafted or changed position: Jason White, J.T. Barrett, Braxton Miller and Denard Robinson. Nobody who has not been drafted yet is listed.
"""
NOTE_COLLEGE = "- College numbers are passing only. For seasons before 2002 some sources leave out bowl games, so those can be slightly low.\n- National titles are named only for the quarterback who played for them.\n"
NOTE_NFL = "- NFL numbers are regular season, through the {season} season. \"Seasons as starter\" is Pro Football Reference's count.\n"


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def rating(c, a, y, t, i):
    return (8.4 * y + 330 * t - 200 * i + 100 * c) / a


def load(folder):
    with open(os.path.join(folder, "quarterbacks.csv"), encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="|"))
    with open(os.path.join(folder, "nfl.csv"), encoding="utf-8", newline="") as f:
        nfl = {r["name"]: r for r in csv.DictReader(f)}
    for r in rows:
        if None in r or None in r.values():
            sys.exit(f"{r['name']}: wrong number of columns")
        if r["rating"]:              # the rating follows from the other numbers, so a typo in any of them shows here
            got = rating(*(int(r[k]) for k in ("comp", "att", "yards", "td", "int")))
            if abs(got - float(r["rating"])) > 0.11:
                sys.exit(f"{r['name']}: the table says rating {r['rating']}, the numbers give {got:.1f}")
        if r["last"] != r["first"] and r["last"] in SCHOOLS and not r["at_school"] and r["name"] not in ("Josh Heupel", "Zach Mettenberger"):
            sys.exit(f"{r['name']}: no numbers for his last school alone")
        r["nfl"] = nfl.get(r["name"])
        if not r["undrafted"] and not r["nfl"]:
            sys.exit(f"{r['name']}: no NFL row")
    return rows


def refresh(folder, picks):
    """nfl.csv from nflverse's draft_picks.csv (career totals), for the names in quarterbacks.csv."""
    with open(picks, encoding="utf-8", newline="") as f:
        by = {r["pfr_player_name"]: r for r in csv.DictReader(f) if int(r["season"]) >= 1998}
    with open(os.path.join(folder, "quarterbacks.csv"), encoding="utf-8", newline="") as f:
        rows = [r for r in csv.DictReader(f, delimiter="|") if not r["undrafted"]]
    cols = {"year": "season", "pick": "pick", "games": "games", "starter": "seasons_started", "yards": "pass_yards", "td": "pass_tds", "int": "pass_ints", "pro_bowls": "probowls"}
    with open(os.path.join(folder, "nfl.csv"), "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["name", *cols])
        for r in rows:
            d = by.get(r["nfl_name"] or r["name"]) or sys.exit(f"{r['name']}: not in {picks}")
            w.writerow([r["name"], *(d[c] or "0" for c in cols.values())])


def college(r, here):
    if here and r["at_school"]:
        _, _, y, t, i = r["at_school"].split(",")
    else:
        y, t, i = r["yards"], r["td"], r["int"]
    n = f"{int(y):,} passing yards" + (f", {t} touchdowns" if t else "") + (f", {i} interceptions" if i else "")
    extra = [r["honors"]] + ([] if here else [r["honors_before"]])
    return "; ".join([n] + [x for x in extra if x])


def pro(r):
    d = r["nfl"]
    if not d:
        return "undrafted, no NFL regular season games"
    out = [f"No. {d['pick']} pick in {d['year']}"]
    if int(d["games"]) == 0:
        out.append("no NFL games yet" if int(d["year"]) >= 2025 else "no NFL games")
    elif "played running back" in r["nfl_honors"] or "played wide receiver" in r["nfl_honors"]:
        out.append(f"{d['games']} games")
    else:
        out.append(f"{d['games']} games, {d['starter']} season{'s' * (d['starter'] != '1')} as starter, {int(d['yards']):,} passing yards, {d['td']} touchdowns, {d['int']} interceptions")
        if int(d["pro_bowls"]):
            out.append(f"{d['pro_bowls']} Pro Bowl{'s' * (int(d['pro_bowls']) > 1)}")
    return "; ".join(out + ([r["nfl_honors"]] if r["nfl_honors"] else []))


def table(rows, kind, n=1, season=2026):
    """Try 1 has the schools in alphabetical order; later tries are shuffled, the same shuffle for every AI and every round."""
    order = sorted(SCHOOLS)
    if n > 1:
        random.Random(f"qbu order {n}").shuffle(order)
    side = "first" if kind == "home" else "last"
    out = []
    for s in order:
        out.append(f"## {s}")
        for r in rows:
            if r[side] != s:
                continue
            bits = []
            if kind != "nfl":
                bits.append("College: " + college(r, kind == "college"))
            if kind != "college":
                bits.append("NFL: " + pro(r))
            moved = f" ({'later played for ' + r['last'] if kind == 'home' else 'came from ' + r['first']})" if r["first"] != r["last"] and kind in ("home", "all") else ""
            out.append(f"- {r['name']}{moved}. " + ". ".join(bits) + ".")
        out.append("")
    notes = NOTES + (NOTE_COLLEGE if kind != "nfl" else "") + (NOTE_NFL.format(season=season) if kind != "college" else "")
    return "\n".join(out) + notes


def message(rows, kind, n):
    return PROMPT.format(rule=RULE[kind]) + table(rows, kind, n)


def write_pack(folder):
    rows = load(folder)
    text = "\n\n".join(f"===== {k} =====\n\n{message(rows, k, 1)}" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")
    for side in ("last", "first"):
        print(side, {s: sum(r[side] == s for r in rows) for s in SCHOOLS})


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMA = _obj({"how_you_judged": _s, "ranking": {"type": "array", "items": _obj({"school": _s, "why": _s})},
               "deciding_quarterback": _obj({"name": _s, "why": _s}), "closest_call": _s})


def check(d):
    """Why a reply cannot be used (empty list = it can)."""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"]
    rank = d.get("ranking")
    if not isinstance(rank, list) or not all(isinstance(x, dict) for x in rank):
        return ["no ranking"]
    bad = []
    if sorted(norm(x.get("school")) for x in rank) != sorted(map(norm, SCHOOLS)):
        bad.append("the ranking is not the six schools once each")
    q = d.get("deciding_quarterback")
    if not (isinstance(q, dict) and norm(q.get("name"))):
        bad.append("no deciding quarterback")
    if not norm(d.get("how_you_judged")):
        bad.append("no how_you_judged")
    return bad


def fake(rng):
    return json.dumps({"how_you_judged": "dry run", "ranking": [{"school": s, "why": "dry run"} for s in rng.sample(SCHOOLS, 6)],
                       "deciding_quarterback": {"name": "Dry Run", "why": "dry run"}, "closest_call": "dry run"})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    rows = load(os.path.join(HERE, a.season))
    names = {norm(s): s for s in SCHOOLS}
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f"unknown model {m}")
        if not a.dry_run and not keys[provider]:
            sys.exit(f"no API key for {provider}")
        specs.append((provider, model))
    os.makedirs(a.out, exist_ok=True)
    spent, lock = [0.0], threading.Lock()

    def ask(job):
        (provider, model), kind, n = job
        prompt = message(rows, kind, n)
        row = {"round": kind, "model": model, "provider": provider, "try": n, "prompt": prompt,
               "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "asks": []}
        for _ in range(ASKS):
            t0 = time.time()
            one = {"asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            with lock:
                over = spent[0] >= MAX_USD
            if over:
                row["asks"].append({**one, "problems": [f"not asked: ${MAX_USD:.2f} is spent"]})
                break
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                one.update({"problems": check(parsed), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row["parsed"] = parsed
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            row["ranking"] = [names[norm(x["school"])] for x in row["parsed"]["ranking"]]
            said = " > ".join(row["ranking"]) + f" ({row['parsed']['deciding_quarterback']['name']})"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "qbu", "format": "qbu", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "first_places": {k: {s: sum(r["valid"] and r["round"] == k and r["ranking"][0] == s for r in results) for s in SCHOOLS} for k in ROUNDS},
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "ranking": r.get("ranking"), "deciding_quarterback": r["parsed"]["deciding_quarterback"]["name"] if r["valid"] else None} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        refresh(sys.argv[1], sys.argv[2])
    write_pack(sys.argv[1])
