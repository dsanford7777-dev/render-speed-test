#!/usr/bin/env python3
"""The greatest-quarterbacks tier list for the AIRunsEverything channel. See README-qbtiers.md.

Four AIs sort the same 26 quarterbacks into S, A, B, C and D twice, from the same table, with one rule changed:
  all       everything counts
  norings   championships do not count
Every answer is a fresh call. The fans' list the 26 names come from is never shown to an AI.
Started by bracket.py ("format": "qbtiers").

  python3 experiments/cfp/qbtiers.py experiments/cfp/qb-26      checks the table and (re)writes data-pack.md, no model call
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("all", "norings")
SIZES = {"S": 4, "A": 5, "B": 6, "C": 7, "D": 4}

# The same words in both rounds, except the one line that states the rule.
RULE = {"all": "Everything counts: championships, awards, statistics, and anything else you know about them.",
        "norings": "Championships do not count. Ignore every title won and every Super Bowl MVP award. Everything else counts: other awards, "
                   "statistics, and anything else you know about them."}
PROMPT = """Below are 26 of the greatest quarterbacks in pro football history. Sort them into five tiers by how great they were.

{rule}

S is the top tier: exactly 4 quarterbacks. Then A: exactly 5. B: exactly 6. C: exactly 7. D: exactly 4. Every quarterback goes in exactly one tier. Inside a tier, list the greatest first. How you weigh things, and how you compare eras, is your call.

Reply with ONE JSON object and nothing else, in this shape:
{{"how_you_judged": "<one sentence>",
 "S": [{{"name": "<name as in the table>", "why": "<at most 15 words>"}}, ... exactly 4],
 "A": [... exactly 5], "B": [... exactly 6], "C": [... exactly 7], "D": [... exactly 4],
 "toughest_call": {{"name": "<name as in the table>", "why": "<one sentence>"}}}}

THE TABLE
"""
NOTES = """
Notes
- Numbers are regular season, through the 2025 season. Four of these players were still active in 2026: their 2026 season is not in the table.
- Titles are league championships: the Super Bowl since the 1966 season, the NFL title game before that. Otto Graham's 7 are 4 in the AAFC and 3 in the NFL. Bart Starr's 5 are 3 NFL titles before the Super Bowl and 2 Super Bowls. Steve Young was the backup for 2 of his 3.
- MVP is the Associated Press award, first given in 1957. Baugh and Graham played before it. Joe Namath was the AFL's MVP in 1968.
- The Super Bowl MVP award began with the 1966 season.
- All-Pro is first team. Joe Namath's 1 is first-team All-AFL, and 4 of his 5 Pro Bowls are AFL All-Star games.
- Otto Graham's statistics include his four AAFC seasons. Warren Moon's leave out his six seasons in Canada.
- Passing was much harder in earlier eras, so raw numbers from different decades are not directly comparable.
"""


def passer_rating(r):
    part = lambda x: max(0, min(2.375, x))
    a = r["att"]
    return round((part((r["comp"] / a - .3) * 5) + part((r["yards"] / a - 3) / 4) + part(r["td"] / a * 20) + part(2.375 - r["int"] / a * 25)) / 6 * 100, 1)


def load(folder):
    with open(os.path.join(folder, "quarterbacks.csv"), encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        for k in r:
            if k not in ("name", "seasons", "rating", "fan_tier"):
                r[k] = int(r[k])
        got = passer_rating(r)          # the rating follows from the other numbers, so a typo in any of them shows here
        if r["rating"] and abs(float(r["rating"]) - got) > 0.11:
            sys.exit(f"{r['name']}: the table says rating {r['rating']}, the numbers give {got}")
        r["rating"] = r["rating"] or str(got)
    if {t: sum(r["fan_tier"] == t for r in rows) for t in SIZES} != SIZES or len({r["name"] for r in rows}) != 26:
        sys.exit("the 26 names or the tier sizes are off")
    return sorted(rows, key=lambda r: r["name"].split()[-1])


def table(rows, n=1):
    """Try 1 is alphabetical by last name; later tries are shuffled, the same shuffle for every AI and both rounds."""
    rows = list(rows)
    if n > 1:
        random.Random(f"qb order {n}").shuffle(rows)
    head = ["name", "seasons", "titles", "Super Bowl MVPs", "MVPs", "All-Pro", "Pro Bowls", "completion %", "yards", "touchdowns", "interceptions", "passer rating", "rushing yards"]
    line = lambda r: [r["name"], r["seasons"], str(r["titles"]), str(r["sb_mvp"]), str(r["mvp"]), str(r["all_pro"]), str(r["pro_bowls"]), f"{100 * r['comp'] / r['att']:.1f}",
                      f"{r['yards']:,}", str(r["td"]), str(r["int"]), r["rating"], f"{r['rush_yards']:,}"]
    return "\n".join(" | ".join(c) for c in [head] + [line(r) for r in rows]) + "\n" + NOTES


def message(rows, kind, n):
    return PROMPT.format(rule=RULE[kind]) + table(rows, n)


def write_pack(folder):
    text = table(load(folder))
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_pick = _obj({"name": _s, "why": _s})
SCHEMA = _obj({"how_you_judged": _s, **{t: {"type": "array", "items": _pick} for t in SIZES}, "toughest_call": _pick})


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def check(d, names):
    """Why a reply cannot be used (empty list = it can). names: {normalized: name}"""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"]
    bad, got = [], []
    for t, size in SIZES.items():
        rows = d.get(t)
        if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
            bad.append(f"no list for tier {t}")
            continue
        if len(rows) != size:
            bad.append(f"tier {t} has {len(rows)}, not {size}")
        got += [norm(x.get("name")) for x in rows]
    bad += [f"unknown name {g!r}" for g in got if g not in names]
    if len(set(got)) != len(got):
        bad.append("a quarterback is listed twice")
    if set(names) - set(got):
        bad.append(f"missing: {', '.join(sorted(names[k] for k in set(names) - set(got)))}")
    if not (isinstance(d.get("how_you_judged"), str) and d["how_you_judged"].strip()):
        bad.append("no how_you_judged")
    return bad


def fake(rng, names):
    mix, out = rng.sample(sorted(names.values()), len(names)), {"how_you_judged": "dry run"}
    for t, size in SIZES.items():
        out[t], mix = [{"name": x, "why": "dry run"} for x in mix[:size]], mix[size:]
    return json.dumps({**out, "toughest_call": {"name": out["B"][0]["name"], "why": "dry run"}})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    rows = load(os.path.join(HERE, a.season))
    names = {norm(r["name"]): r["name"] for r in rows}
    fans = {r["name"]: r["fan_tier"] for r in rows}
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
            row["tiers"] = {t: [names[norm(x["name"])] for x in row["parsed"][t]] for t in SIZES}
            row["same_tier_as_fans"] = sum(fans[q] == t for t in SIZES for q in row["tiers"][t])
            said = "S: " + ", ".join(row["tiers"]["S"]) + f"; Rodgers {next(t for t in SIZES if 'Aaron Rodgers' in row['tiers'][t])}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "qb-tiers", "format": "qbtiers", "season": a.season, "judges": [m for _, m in specs], "fans": fans, "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "tiers": r.get("tiers"), "same_tier_as_fans": r.get("same_tier_as_fans")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
