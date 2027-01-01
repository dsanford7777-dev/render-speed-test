#!/usr/bin/env python3
"""The greatest college football coach for the AIRunsEverything channel. See README-greatcoach.md.

Four AIs rank the same 16 coaches twice and then pick one for a single game. One thing changes each time:
  record     every coach's career, titles, and his record at each major job
  inherited  the same table plus one column: the school's record in the 10 seasons before he arrived
  onegame    the inherited table again; both teams have equal players, pick one coach
Every answer is a fresh call. Started by bracket.py ("format": "greatcoach").

  python3 experiments/cfp/greatcoach.py experiments/cfp/coaches-16      checks the table and (re)writes data-pack.md, no model call
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("record", "inherited", "onegame")
N = 16

RANK = """Below are 16 of the greatest coaches in college football history. Rank all 16 by how great a college football coach each one was, the greatest first.

Everything counts: the table, and anything else you know about their coaching. How you weigh things, and how you compare eras, is your call.

Reply with ONE JSON object and nothing else, in this shape:
{"how_you_judged": "<one sentence>",
 "ranking": [{"name": "<name as in the table>", "why": "<at most 20 words>"}, ... all 16, the greatest first],
 "toughest_call": {"name": "<name as in the table>", "why": "<one sentence>"}}

THE TABLE
"""
ONEGAME = """Below are 16 of the greatest coaches in college football history. You need to win one college football game. Both teams have exactly equal players, and both coaches get the same time to prepare. Pick the one coach you want on your side, and the one coach you would least like to face on the other side. They must be two different coaches.

Everything counts: the table, and anything else you know about their coaching. How you weigh things, and how you compare eras, is your call.

Reply with ONE JSON object and nothing else, in this shape:
{"pick": {"name": "<name as in the table>", "why": "<at most 30 words>"},
 "least_like_to_face": {"name": "<name as in the table>", "why": "<at most 30 words>"}}

THE TABLE
"""
NOTES = """
Notes
- Records are wins-losses-ties. The percentage counts a tie as half a win.
- The career record covers every season as a college head coach. The jobs listed are his major-college jobs that lasted at least four seasons, so they do not always add up to the career record.
- Records are what happened on the field. The NCAA later took away 12 of Bobby Bowden's wins and 5 of Nick Saban's; they are counted here.
- Titles are national championships as credited to the coach. The AP poll began in 1936. Fielding Yost's six are the ones Michigan claims from later selectors, and some of them are shared with another school.
"""
BEFORE = """- "10 seasons before him" is the school's record in the last 10 seasons it played before his first season there. For Bill Snyder's second stint, 7 of those 10 seasons were his own.
"""


def pct(rec):
    w, l, t = map(int, rec.split("-"))
    return f"{100 * (w + t / 2) / (w + l + t):.1f}%"


def load(folder):
    with open(os.path.join(folder, "legends.csv"), encoding="utf-8", newline="") as f:
        lines = list(csv.DictReader(f))
    rows = []
    for r in lines:
        if r["name"]:
            years = re.findall(r"\d{4}", r["title_years"])
            if len(years) != int(r["titles"]):
                sys.exit(f"{r['name']}: {r['titles']} titles but {len(years)} years")
            rows.append({k: r[k] for k in ("name", "career", "titles", "title_years")} | {"jobs": []})
        rows[-1]["jobs"].append({k: r[k] for k in ("school", "years", "with_him", "before")})
    for r in rows:      # his jobs can never hold more wins, losses or ties than his career
        for i in range(3):
            if sum(int(j["with_him"].split("-")[i]) for j in r["jobs"]) > int(r["career"].split("-")[i]):
                sys.exit(f"{r['name']}: the jobs add up to more than the career")
    if len({r["name"] for r in rows}) != N:
        sys.exit(f"there are not {N} names")
    return sorted(rows, key=lambda r: r["name"].split()[-1])


def table(rows, kind, n=1):
    """Try 1 is alphabetical by last name; later tries are shuffled, the same shuffle for every AI and every round."""
    rows = list(rows)
    if n > 1:
        random.Random(f"coach order {n}").shuffle(rows)
    show = lambda rec: f"{rec} ({pct(rec)})"
    out = []
    for r in rows:
        out.append(f"{r['name']} | career {show(r['career'])} | national titles: {r['titles']}" + (f" ({r['title_years']})" if r["titles"] != "0" else ""))
        for j in r["jobs"]:
            out.append(f"  - {j['school']}, {j['years']}: {show(j['with_him'])}" + (f" | 10 seasons before him: {show(j['before'])}" if kind != "record" else ""))
    return "\n".join(out) + "\n" + NOTES + (BEFORE if kind != "record" else "")


def message(rows, kind, n):
    return (ONEGAME if kind == "onegame" else RANK) + table(rows, kind, n)


def write_pack(folder):
    text = table(load(folder), "inherited")
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_pick = _obj({"name": _s, "why": _s})
SCHEMAS = {"rank": _obj({"how_you_judged": _s, "ranking": {"type": "array", "items": _pick}, "toughest_call": _pick}),
           "onegame": _obj({"pick": _pick, "least_like_to_face": _pick})}


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def check(d, names, kind):
    """Why a reply cannot be used (empty list = it can). names: {normalized: name}"""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"]
    if kind == "onegame":
        two = [d.get(k) for k in ("pick", "least_like_to_face")]
        if not all(isinstance(x, dict) and norm(x.get("name")) in names and str(x.get("why") or "").strip() for x in two):
            return ["a pick is missing, unknown or has no reason"]
        return ["the same coach twice"] if norm(two[0]["name"]) == norm(two[1]["name"]) else []
    rows = d.get("ranking")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no ranking"]
    got, bad = [norm(x.get("name")) for x in rows], []
    if len(got) != N:
        bad.append(f"{len(got)} coaches, not {N}")
    bad += [f"unknown name {g!r}" for g in got if g not in names]
    if len(set(got)) != len(got):
        bad.append("a coach is listed twice")
    if set(names) - set(got):
        bad.append(f"missing: {', '.join(sorted(names[k] for k in set(names) - set(got)))}")
    if not (isinstance(d.get("how_you_judged"), str) and d["how_you_judged"].strip()):
        bad.append("no how_you_judged")
    return bad


def fake(rng, names, kind):
    mix = [{"name": x, "why": "dry run"} for x in rng.sample(sorted(names.values()), N)]
    return json.dumps({"pick": mix[0], "least_like_to_face": mix[1]} if kind == "onegame" else
                      {"how_you_judged": "dry run", "ranking": mix, "toughest_call": mix[5]})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    rows = load(os.path.join(HERE, a.season))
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), names, kind), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMAS["onegame" if kind == "onegame" else "rank"])
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                one.update({"problems": check(parsed, names, kind), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row["parsed"] = parsed
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"] and kind == "onegame":
            row["pick"], row["face"] = (names[norm(row["parsed"][k]["name"])] for k in ("pick", "least_like_to_face"))
            said = f"wants {row['pick']}, least likes to face {row['face']}"
        elif row["valid"]:
            row["ranking"] = [names[norm(x["name"])] for x in row["parsed"]["ranking"]]
            said = ", ".join(row["ranking"])
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "greatest-coach", "format": "greatcoach", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            **{k: r[k] for k in ("ranking", "pick", "face") if k in r}} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
