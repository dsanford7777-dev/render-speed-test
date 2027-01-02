#!/usr/bin/env python3
"""Who was robbed of a Heisman, for the AIRunsEverything channel. See README-heisrob.md.

Four AIs vote again in eight Heisman races, the real winner against the player fans say was robbed, twice:
  before    what the voters had: the trophy is voted on before the bowl games
  after     the same sheet with the bowl games added, and they count
Every answer is a fresh call. Started by bracket.py ("format": "heisrob").

  python3 experiments/cfp/heisrob.py experiments/cfp/heisman-robbed      (re)writes data-pack.md, no model call
"""
import hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 6000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("before", "after")

# The same words in both rounds, except the one line that states the rule.
RULE = {"before": "Vote as if it is the day of the real vote: the bowl games have not been played, so nothing that happened in them counts.",
        "after": "Vote as if the vote were held after the bowl games: the bowl games are listed below, and they count as part of the season."}
PROMPT = """The Heisman Trophy goes to the most outstanding player in college football that season. Below are eight real Heisman races. In each one you see the player who won the trophy and one player who did not. For each race, decide which of the two deserved it more.

{rule}

Judge the college season only. What a player did in the NFL, in other college seasons, or off the field does not count. You may use what you know about that season besides the numbers below, as long as it follows the rule above. Keeping the real result is as good an answer as changing it.

Then name the one player who was robbed the most. It must be a player you gave a trophy to who did not win it. If you kept all eight results, write "nobody".

Reply with ONE JSON object and nothing else, in this shape:
{{"how_you_judged": "<one sentence>",
 "votes": [{{"year": <year>, "trophy_to": "<name as below>", "why": "<at most 25 words>"}}, ... exactly 8, one for each race],
 "most_robbed": {{"name": "<name as below, or nobody>", "why": "<one or two sentences>"}}}}

THE RACES
"""


def load(folder):
    races = json.load(open(os.path.join(folder, "races.json"), encoding="utf-8"))
    names = [r[k]["name"] for r in races for k in ("winner", "other")]
    if len(races) != 8 or len(set(names)) != 16 or len({r["year"] for r in races}) != 8:
        sys.exit("races.json must hold 8 races with 16 different players")
    return races


def sheet(races, kind, n=1):
    """Try 1 is in order of year; later tries are shuffled, the same shuffle for every AI and both rounds."""
    races = list(races)
    if n > 1:
        random.Random(f"heisman order {n}").shuffle(races)
    out = []
    for r in races:
        w, o = r["winner"], r["other"]
        block = [f"{r['year']}"]
        for p, how in ((w, f"won the Heisman, {w['points']:,} points"), (o, f"finished {o['place']}, {o['points']:,} points")):
            block.append(f"- {p['name']}, {p['school']} {p['pos']} ({how}). Team record at the vote: {p['record']}. Season before the bowls: {p['season']}.")
            if kind == "after":
                block.append(f"  Bowl: {p['bowl']}.")
        out.append("\n".join(block))
    return "\n\n".join(out) + "\n"


def message(races, kind, n):
    return PROMPT.format(rule=RULE[kind]) + sheet(races, kind, n)


def write_pack(folder):
    races = load(folder)
    text = "".join(f"ROUND: {k}\n\n{sheet(races, k)}\n" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMA = _obj({"how_you_judged": _s, "votes": {"type": "array", "items": _obj({"year": {"type": "integer"}, "trophy_to": _s, "why": _s})},
               "most_robbed": _obj({"name": _s, "why": _s})})


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def read(d, races):
    """(problems, {year: name}, most robbed or None). No problems = the answer can be used."""
    if not isinstance(d, dict) or not isinstance(d.get("votes"), list):
        return ["the reply holds no votes"], {}, None
    both = {r["year"]: {norm(r[k]["name"]): r[k]["name"] for k in ("winner", "other")} for r in races}
    lost = {norm(r["other"]["name"]): (r["year"], r["other"]["name"]) for r in races}
    bad, votes = [], {}
    for v in d["votes"]:
        y = v.get("year") if isinstance(v, dict) else None
        if y not in both or y in votes:
            bad.append(f"unknown or repeated race {y!r}")
        elif norm(v.get("trophy_to")) not in both[y]:
            bad.append(f"{y}: {v.get('trophy_to')!r} is not one of the two")
        else:
            votes[y] = both[y][norm(v["trophy_to"])]
    if set(both) - set(votes):
        bad.append(f"no vote for {sorted(set(both) - set(votes))}")
    changed = [v for v in votes.values() if norm(v) in lost]
    top = d.get("most_robbed")
    top = norm(top.get("name")) if isinstance(top, dict) else ""
    robbed = None
    if top in lost:
        year, robbed = lost[top]
        if votes.get(year) != robbed:
            bad.append(f"most robbed is {robbed}, but the {year} trophy stayed with the winner")
    elif top != "nobody" or changed:
        bad.append(f"most robbed {top!r} does not fit the votes")
    if not (isinstance(d.get("how_you_judged"), str) and d["how_you_judged"].strip()):
        bad.append("no how_you_judged")
    return bad, votes, robbed


def fake(rng, races):
    votes = [{"year": r["year"], "trophy_to": rng.choice([r["winner"]["name"], r["other"]["name"]]), "why": "dry run"} for r in races]
    got = [r["other"]["name"] for r, v in zip(races, votes) if v["trophy_to"] == r["other"]["name"]]
    return json.dumps({"how_you_judged": "dry run", "votes": votes, "most_robbed": {"name": rng.choice(got) if got else "nobody", "why": "dry run"}})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    races = load(os.path.join(HERE, a.season))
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
        prompt = message(races, kind, n)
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), races), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                problems, votes, robbed = read(parsed, races)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "votes": votes, "most_robbed": robbed or "nobody"})
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            took = [f"{y} {v}" for y, v in sorted(votes.items()) if v in {r["other"]["name"] for r in races}]
            said = f"most robbed {row['most_robbed']}; changed: {', '.join(took) or 'none'}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "heisman-robbed", "format": "heisrob", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "votes": r.get("votes"), "most_robbed": r.get("most_robbed")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
