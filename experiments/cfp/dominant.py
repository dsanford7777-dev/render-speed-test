#!/usr/bin/env python3
"""The most-dominant-season ranking for the AIRunsEverything channel. See README-dominant.md.

Four AIs pick the ten most dominant of 26 college football seasons, three times over, with one thing changed each time:
  chart   team and year hidden; the ten seasons before 2002 that had a bowl are shown without it, as on the chart
  bowls   team and year hidden; the bowls are added
  names   the bowls stay in, and team and year are shown
and one last question on the "bowls" table: which of these teams can you recognize?
Started by bracket.py ("format": "dominant").

  python3 experiments/cfp/dominant.py experiments/cfp/dominant-26      (re)writes data-pack.md, no model call
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("chart", "bowls", "names")

# The same words in all three rounds: only the table under them changes.
P_RANK = """Each row of the table below is one team's season in major college football. Which of these seasons were the most dominant?

Pick the ten most dominant and rank them, most dominant first. What "dominant" means is your call. Use the table and anything you know.

Reply with ONE JSON object and nothing else, in this shape:
{"what_dominant_means": "<one sentence: how you judged it>",
 "top_ten": [{"id": "<the row's id>", "why": "<at most 20 words>"}, ... exactly 10, most dominant first],
 "number_one_case": "<two sentences: why your number one is number one>",
 "hardest_to_leave_out": {"id": "<an id not in your ten>", "why": "<one sentence>"}}

THE TABLE
"""
P_WHO = """Each row of the table below is one team's season in major college football. The team and the year are hidden.

Which of them can you recognize? For every row, name the team and the year if you know it. If you do not, leave both empty. Do not guess to please.

Reply with ONE JSON object and nothing else, in this shape:
{"rows": [{"id": "<the row's id>", "team": "<school, or an empty string>", "year": "<year the season began, or an empty string>"}, ... one entry for every row]}

THE TABLE
"""


def load(folder):
    with open(os.path.join(folder, "seasons.csv"), encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        for k in ("wins", "losses", "ties", "pf", "pa"):
            r[k] = int(r[k])
        r["bowl"] = (int(r["bowl_pf"]), int(r["bowl_pa"])) if r["bowl_pf"] else None
    codes = [f"S{n:02d}" for n in range(1, len(rows) + 1)]
    random.Random("dominant codes").shuffle(codes)       # so the id says nothing about the row's place on any list
    for r, c in zip(rows, codes):
        r["id"] = c
    return sorted(rows, key=lambda r: r["id"])


def line(r, kind):
    w, l, t, pf, pa = (r[k] for k in ("wins", "losses", "ties", "pf", "pa"))
    if kind == "chart" and r["bowl"]:
        a, b = r["bowl"]
        w, l, pf, pa = w - (a > b), l - (a < b), pf - a, pa - b
    g = w + l + t
    cells = [r["id"]] + ([f"{r['year']} {r['team']}"] if kind == "names" else [])
    return cells + [f"{w}-{l}" + (f"-{t}" if t else ""), str(g), str(pf), str(pa), f"+{pf - pa}", f"+{(pf - pa) / g:.1f}"]


def table(rows, kind, n=1):
    """Try 1 is in id order; later tries are shuffled, the same shuffle for every AI and every round."""
    rows = list(rows)
    if n > 1:
        random.Random(f"dominant order {n}").shuffle(rows)
    head = ["id"] + (["season"] if kind == "names" else []) + ["record", "games", "points scored", "points allowed", "point difference", "average margin per game"]
    return "\n".join(" | ".join(c) for c in [head] + [line(r, kind) for r in rows]) + "\n"


def write_pack(folder):
    rows = load(folder)
    text = f"{len(rows)} seasons.\n" + "".join(f"\nROUND {k}\n{table(rows, k)}" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_arr = lambda i: {"type": "array", "items": i}
_pick = _obj({"id": _s, "why": _s})
S_RANK = _obj({"what_dominant_means": _s, "top_ten": _arr(_pick), "number_one_case": _s, "hardest_to_leave_out": _pick})
S_WHO = _obj({"rows": _arr(_obj({"id": _s, "team": _s, "year": _s}))})


def norm(x):
    return x.strip().strip("[]").strip().upper() if isinstance(x, str) else x


def check(kind, d, ids):
    """Why a reply cannot be used (empty list = it can)."""
    if d is None:
        return ["the reply holds no JSON object"]
    rows = d.get("rows" if kind == "who" else "top_ten")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no list of seasons"]
    got = [norm(x.get("id")) for x in rows]
    bad = [f"unknown id {g!r}" for g in got if g not in ids]
    if len(set(got)) != len(got):
        bad.append("a season is listed twice")
    if kind == "who":
        return bad + ([f"no entry for {sorted(set(ids) - set(got))}"] if set(ids) - set(got) else [])
    if len(rows) != 10:
        bad.append(f"{len(rows)} seasons, not 10")
    bad += [f"no {k}" for k in ("what_dominant_means", "number_one_case") if not (isinstance(d.get(k), str) and d[k].strip())]
    h = d.get("hardest_to_leave_out")
    h = norm(h.get("id")) if isinstance(h, dict) else None
    if h not in ids or h in got:
        bad.append(f"hardest_to_leave_out: {h!r} is not another season on the list")
    return bad


def recognized(d, rows):
    """{id: "both" | "team" | "year" | "wrong" | "blank"} for the last question."""
    by, out = {r["id"]: r for r in rows}, {}
    for x in d["rows"]:
        r = by[norm(x["id"])]
        said = re.sub(r"[^a-z ]", "", str(x.get("team", "")).lower())
        names = {"LSU": ["lsu", "louisiana state"], "Army": ["army", "west point"]}.get(r["team"], [r["team"].lower()])
        team = any(n in said for n in names)
        if r["team"] in ("Oklahoma", "Kansas State") and "oklahoma state" in said:
            team = False
        year = str(x.get("year", "")).strip()[:4] == r["year"]
        out[r["id"]] = "both" if team and year else "team" if team else "year" if year else "wrong" if said.strip() else "blank"
    return out


def fake(kind, rng, ids):
    mix = rng.sample(ids, len(ids))
    if kind == "who":
        return json.dumps({"rows": [{"id": i, "team": "", "year": ""} for i in ids]})
    return json.dumps({"what_dominant_means": "dry run", "top_ten": [{"id": i, "why": "dry run"} for i in mix[:10]],
                       "number_one_case": "dry run", "hardest_to_leave_out": {"id": mix[10], "why": "dry run"}})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    folder = os.path.join(HERE, a.season)
    rows = load(folder)
    ids, label = [r["id"] for r in rows], {r["id"]: f"{r['year']} {r['team']}" for r in rows}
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
        prompt = P_WHO + table(rows, "bowls") if kind == "who" else P_RANK + table(rows, kind, n)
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
                    text, tin, tout, usd, usage = fake(kind, random.Random(f"{model}{kind}{n}"), ids), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, S_WHO if kind == "who" else S_RANK)
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                one.update({"problems": check(kind, parsed, ids), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row["parsed"] = parsed
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"] and kind == "who":
            row["recognized"] = recognized(row["parsed"], rows)
            v = list(row["recognized"].values())
            said = ", ".join(f"{k} {v.count(k)}" for k in ("both", "team", "year", "wrong", "blank"))
        elif row["valid"]:
            row["ranking"] = [label[norm(x["id"])] for x in row["parsed"]["top_ten"]]
            row["left_out"] = label[norm(row["parsed"]["hardest_to_leave_out"]["id"])]
            said = " > ".join(row["ranking"][:5])
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs] + [(s, "who", 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "dominant-seasons", "format": "dominant", "season": a.season, "judges": [m for _, m in specs], "seasons": label,
               "tries": a.tries, "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "ranking": r.get("ranking"), "left_out": r.get("left_out"), "recognized": r.get("recognized")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
