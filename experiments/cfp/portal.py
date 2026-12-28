#!/usr/bin/env python3
"""The transfer portal quarterback episode for the AIRunsEverything channel. See README-portal.md.

Four AIs rank the same portal quarterbacks twice, from the same table, with one thing changed: how long they have to rebuild.
  now     must win next season
  build   three years
Every answer is a fresh call. Started by bracket.py ("format": "portal").

  python3 experiments/cfp/portal.py experiments/cfp/portal-2027      checks the table and (re)writes data-pack.md, no model call
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("now", "build")
TEXT = ("name", "school", "recruit")

# The same words in both rounds, except the lines that state the clock.
CLOCK = {"now": "You have one season. If the team does not win next season, you are fired.",
         "build": "You have three seasons. You are judged only on how good the team is in the third one."}
PROMPT = """You have just been hired as head coach of a major-conference college football team that finished 4-8. It has no starting quarterback. You may take exactly one of the {n} transfer portal quarterbacks below, and any of them would come.

{clock}

Rank all {n}, the one you would take first. You may use what you know about them as well as the table. How you weigh things is your call.

Reply with ONE JSON object and nothing else, in this shape:
{{"how_you_judged": "<one sentence>",
 "ranking": [{{"name": "<name as in the table>", "why": "<at most 20 words>"}}, ... all {n}, first choice first],
 "toughest_call": {{"name": "<name as in the table>", "why": "<one sentence>"}}}}

THE TABLE
"""
NOTES = """
Notes
- Statistics are the 2026 season only. The record is the school's 2026 record, not the quarterback's own.
- "Years left" is how many more college seasons he can play.
- "Recruiting" is how he was rated coming out of high school.
- Under a new federal law, a move this January is a player's one free transfer. If he transfers again, he sits out a season, unless he has graduated, his head coach has left or another narrow exception applies.
"""


def load(folder, draft=False):
    """draft=True lets a dry run go ahead with cells that are still empty; a paid run never can."""
    with open(os.path.join(folder, "board.csv"), encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    empty = [f"{r['name']}: {k}" for r in rows for k in r if not r[k]]
    if empty and not draft:
        sys.exit("empty cells:\n  " + "\n  ".join(empty))
    for r in rows:
        for k in r:
            if k not in TEXT and r[k]:
                r[k] = int(r[k])
        if (r["comp"] and not r["td"] <= r["comp"] <= r["att"]) or (r["years_left"] and not 1 <= r["years_left"] <= 4):
            sys.exit(f"{r['name']}: the numbers do not fit together")
    if len({r["name"] for r in rows}) != len(rows):
        sys.exit("a name is on the board twice")
    return sorted(rows, key=lambda r: r["name"].split()[-1])


def table(rows, n=1):
    """Try 1 is alphabetical by last name; later tries are shuffled, the same shuffle for every AI and both rounds."""
    rows = list(rows)
    if n > 1:
        random.Random(f"portal order {n}").shuffle(rows)
    head = ["name", "leaving", "team record", "years left", "recruiting", "games", "completions", "attempts", "completion %", "passing yards", "passing touchdowns", "interceptions", "rushing yards", "rushing touchdowns"]
    pct = lambda r: f"{100 * r['comp'] / r['att']:.1f}" if r["comp"] else ""
    line = lambda r: [r["name"], r["school"], f"{r['wins']}-{r['losses']}", r["years_left"], r["recruit"], r["games"], r["comp"], r["att"], pct(r), r["yards"], r["td"], r["int"], r["rush_yards"], r["rush_td"]]
    return "\n".join(" | ".join(str(c) for c in x) for x in [head] + [line(r) for r in rows]) + "\n" + NOTES


def message(rows, kind, n):
    return PROMPT.format(n=len(rows), clock=CLOCK[kind]) + table(rows, n)


def write_pack(folder, draft=False):
    text = table(load(folder, draft))
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_pick = _obj({"name": _s, "why": _s})
SCHEMA = _obj({"how_you_judged": _s, "ranking": {"type": "array", "items": _pick}, "toughest_call": _pick})


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def check(d, names):
    """Why a reply cannot be used (empty list = it can). names: {normalized: name}"""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"]
    rows = d.get("ranking")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no ranking"]
    got = [norm(x.get("name")) for x in rows]
    bad = [f"unknown name {g!r}" for g in got if g not in names]
    if len(set(got)) != len(got):
        bad.append("a quarterback is listed twice")
    if set(names) - set(got):
        bad.append(f"missing: {', '.join(sorted(names[k] for k in set(names) - set(got)))}")
    if not (isinstance(d.get("how_you_judged"), str) and d["how_you_judged"].strip()):
        bad.append("no how_you_judged")
    return bad


def fake(rng, names):
    mix = rng.sample(sorted(names.values()), len(names))
    return json.dumps({"how_you_judged": "dry run", "ranking": [{"name": x, "why": "dry run"} for x in mix], "toughest_call": {"name": mix[1], "why": "dry run"}})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    rows = load(os.path.join(HERE, a.season), a.dry_run)
    names = {norm(r["name"]): r["name"] for r in rows}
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), names), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                one.update({"problems": check(parsed, names), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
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
            row["ranking"] = [names[norm(x["name"])] for x in row["parsed"]["ranking"]]
            said = " > ".join(row["ranking"][:3])
            if "Bryce Underwood" in row["ranking"]:
                said += f"; Underwood {row['ranking'].index('Bryce Underwood') + 1}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "portal-quarterbacks", "format": "portal", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "ranking": r.get("ranking")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1], "--draft" in sys.argv)
