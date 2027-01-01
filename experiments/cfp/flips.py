#!/usr/bin/env python3
"""Twelve recruiting flips and one undo, for the AIRunsEverything channel. See README-flips.md.

Four AIs read the same sheet of twelve real recruiting flips and answer two questions, each in a fresh call:
  hurt      which flip hurt the old school the most (a top five)
  undo      undo exactly one flip: does the old school win a national title it did not win?
Started by bracket.py ("format": "flips").

  python3 experiments/cfp/flips.py experiments/cfp/flips-12      (re)writes data-pack.md, no model call
"""
import hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 6000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("hurt", "undo")

INTRO = """Below are twelve real recruiting flips in college football. Each player committed to one school in high school, backed out, and signed with another. For each one you see what he went on to do in college and how the school he left did in those same seasons. You may use what you know about those teams and players besides the facts below. Judge college football only: the NFL and anything off the field do not count.

"""
ASK = {
"hurt": """Decide which flip hurt the OLD school, the one he left, the most. Rank the five that hurt the old school most, worst first.

Reply with ONE JSON object and nothing else, in this shape:
{"how_you_judged": "<one sentence>",
 "top_five": [{"name": "<player as below>", "why": "<at most 25 words>"}, ... exactly 5, worst first]}

""",
"undo": """You can undo exactly ONE of these flips. That player signs with the school he left and plays there in the seasons listed under it. Everything else that happened before those seasons stays the same. Pick the undo that changes the most for the old school.

Then decide whether the old school, with him, wins a national title it did not really win. If it does, name the one season, from the seasons listed for that school. If it does not, write null. "No new title" is as good an answer as a title.

Reply with ONE JSON object and nothing else, in this shape:
{"undo": "<player as below>",
 "new_title_season": <year or null>,
 "why": "<one or two sentences on what changes for the old school>",
 "who_loses_most": "<the one school that is hurt most by your undo>"}

"""}


def load(folder):
    d = json.load(open(os.path.join(folder, "flips.json"), encoding="utf-8"))
    names = [r["name"] for r in d["flips"]]
    if len(names) != 12 or len(set(names)) != 12 or any(y not in d["champions"] for r in d["flips"] for y in r["old_school"]):
        sys.exit("flips.json must hold 12 different players, and a champion for every season listed")
    return d


def sheet(d, n=1):
    """Try 1 is in order of class year; later tries are shuffled, the same shuffle for every AI and both questions."""
    flips = list(d["flips"])
    if n > 1:
        random.Random(f"flips order {n}").shuffle(flips)
    out = []
    for r in flips:
        rec = "; ".join(f"{y}: {v}" for y, v in r["old_school"].items())
        out.append(f"{r['name']}, {r['pos']}, class of {r['class']}. Left {r['left']}, signed with {r['signed']}.{' ' + r['note'] if r['note'] else ''}\n"
                   f"- What he did: {r['did']}.\n- {r['left']} in those seasons: {rec}.")
    champs = "; ".join(f"{y} {t}" for y, t in d["champions"].items())
    return "THE TWELVE FLIPS\n\n" + "\n\n".join(out) + f"\n\nNATIONAL CHAMPIONS BY SEASON\n{champs}\n"


def message(d, kind, n):
    return INTRO + ASK[kind] + sheet(d, n)


def write_pack(folder):
    text = sheet(load(folder))
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMA = {"hurt": _obj({"how_you_judged": _s, "top_five": {"type": "array", "items": _obj({"name": _s, "why": _s})}}),
          "undo": _obj({"undo": _s, "new_title_season": {"type": ["integer", "null"]}, "why": _s, "who_loses_most": _s})}


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def read(a, d, kind):
    """(problems, result). No problems = the answer can be used."""
    by = {norm(r["name"]): r for r in d["flips"]}
    if not isinstance(a, dict):
        return ["the reply is not one JSON object"], None
    if kind == "hurt":
        five = a.get("top_five")
        if not isinstance(five, list) or len(five) != 5:
            return ["top_five does not hold five players"], None
        got = [norm(x.get("name")) if isinstance(x, dict) else "" for x in five]
        bad = [f"unknown player in top_five: {x!r}" for x in got if x not in by]
        if len(set(got)) != 5:
            bad.append("a player is in top_five twice")
        return bad, None if bad else [by[x]["name"] for x in got]
    r = by.get(norm(a.get("undo")))
    if not r:
        return [f"undo {a.get('undo')!r} is not one of the twelve"], None
    if "new_title_season" not in a:
        return ["no new_title_season"], None
    y, bad = a["new_title_season"], []
    if y is not None:
        if isinstance(y, bool) or not isinstance(y, int) or str(y) not in r["old_school"]:
            bad.append(f"new_title_season {y!r} is not a season listed for {r['left']}")
        elif d["champions"][str(y)] == r["left"]:
            bad.append(f"{r['left']} really won the {y} title")
    if not (isinstance(a.get("why"), str) and a["why"].strip()):
        bad.append("no why")
    return bad, None if bad else {"undo": r["name"], "old_school": r["left"], "new_title_season": y}


def fake(rng, d, kind):
    if kind == "hurt":
        return json.dumps({"how_you_judged": "dry run", "top_five": [{"name": r["name"], "why": "dry run"} for r in rng.sample(d["flips"], 5)]})
    r = rng.choice(d["flips"])
    open_ = [int(y) for y in r["old_school"] if d["champions"][y] != r["left"]]
    return json.dumps({"undo": r["name"], "new_title_season": rng.choice(open_ + [None]), "why": "dry run", "who_loses_most": r["signed"]})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    flips = load(os.path.join(HERE, a.season))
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
        prompt = message(flips, kind, n)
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), flips, kind), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMA[kind])
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                problems, result = read(parsed, flips, kind)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "result": result})
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            said = json.dumps(row["result"])
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "recruiting-flips", "format": "flips", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "result": r.get("result")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
