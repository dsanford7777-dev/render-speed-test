#!/usr/bin/env python3
"""Two dream college football offenses against the same defense, for the AIRunsEverything channel. See README-dreamoff.md.

Four AIs say how many points each offense scores against one real defense and pick one, in three rounds:
  post    Lamar Jackson runs 2005 USC, Michael Vick runs 2020 Alabama
  swap    the same two teams with the quarterbacks traded
  real    the same two teams with the quarterbacks they really had
Every answer is a fresh call. Started by bracket.py ("format": "dreamoff").

  python3 experiments/cfp/dreamoff.py experiments/cfp/dream-offenses      (re)writes data-pack.md, no model call
"""
import hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 6000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("post", "swap", "real")
LETTERS = "AB"

PROMPT = """Two college football offenses. Each one plays one full game against the same defense, on a neutral field, with the national championship on the line.

{offenses}

THE DEFENSE, the same for both: {defense}.

THE RULES
- Every player is as good as he was in the college season named, and healthy.
- Apart from the quarterback named, each offense is that real team: its own line, its other players and its coaches. They have had a full season to fit the offense to this quarterback.
- Count only points the offense scores, extra points and field goals included.

Judge it as a football mind. The season numbers are here to help; use what you know about the players and teams too.

Reply with ONE JSON object and nothing else, in this shape:
{{"points": {{"A": <whole number>, "B": <whole number>}},
 "chance_of_50": {{"A": <percent, 0 to 100>, "B": <percent, 0 to 100>}},
 "pick": "<A or B: the offense you trust more>",
 "why": "<at most 30 words, the reason for your pick>",
 "weakness": "<at most 25 words: what could stop the offense you picked>"}}
The offense you pick cannot have fewer points than the other one.
"""


def load(folder):
    d = json.load(open(os.path.join(folder, "offenses.json"), encoding="utf-8"))
    if [o["key"] for o in d["offenses"]] != ["usc", "bama"] or set(d["rounds"]) != set(ROUNDS):
        sys.exit("offenses.json must hold usc, bama and the three rounds")
    return d


def lettered(d, n=1):
    """{letter: offense}. Tries 1 and 3 show USC first, as the post does; try 2 shows Alabama first."""
    o = d["offenses"]
    return dict(zip(LETTERS, o if n % 2 else o[::-1]))


def message(d, kind, n):
    out = []
    for k, o in lettered(d, n).items():
        qb = d["quarterbacks"][d["rounds"][kind][o["key"]]]
        out.append("\n".join([f"OFFENSE {k}: {o['name']} with {qb['name']} at quarterback",
                               f"- Quarterback: {qb['text']}"] + [f"- {s}" for s in o["stars"]]
                              + [f"- {o['season'][:-1]}, with {d['quarterbacks'][o['real_qb']]['name']} at quarterback."]))
    return PROMPT.format(offenses="\n\n".join(out), defense=d["defense"])


def write_pack(folder):
    d = load(folder)
    text = "".join(f"ROUND: {k}\n\n{message(d, k, 1)}\n" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s, _n = {"type": "string"}, {"type": "number"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMA = _obj({"points": _obj({"A": _n, "B": _n}), "chance_of_50": _obj({"A": _n, "B": _n}), "pick": _s, "why": _s, "weakness": _s})


def read(r, d, kind, n):
    """(problems, answer by team instead of letter). No problems = the answer can be used."""
    if not isinstance(r, dict):
        return ["the reply holds no JSON object"], None
    by, bad, out = lettered(d, n), [], {}
    pick = re.sub(r"[^A-Z]", "", str(r.get("pick") or "").upper().replace("OFFENSE", ""))
    if pick not in ("A", "B"):
        return [f"picked {r.get('pick')!r}, not A or B"], None
    out["pick"] = by[pick]["key"]
    out["quarterback"] = d["rounds"][kind][out["pick"]]
    for field, top in (("points", 100), ("chance_of_50", 100)):
        got = r.get(field)
        if not isinstance(got, dict) or any(isinstance(got.get(k), bool) or not isinstance(got.get(k), (int, float)) or not 0 <= got[k] <= top for k in LETTERS):
            bad.append(f"{field} is not two numbers from 0 to {top}")
        else:
            out[field] = {by[k]["key"]: got[k] for k in LETTERS}
    if "points" in out:
        if any(p != int(p) for p in out["points"].values()):
            bad.append("points are not whole numbers")
        if out["points"][out["pick"]] < max(out["points"].values()):
            bad.append("the pick has fewer points than the other offense")
    if not str(r.get("why") or "").strip():
        bad.append("no why")
    return bad, out


def fake(rng):
    a, b = rng.sample(range(17, 56), 2)
    return json.dumps({"points": {"A": a, "B": b}, "chance_of_50": {"A": 10, "B": 5}, "pick": "A" if a > b else "B", "why": "dry run", "weakness": "dry run"})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    d = load(os.path.join(HERE, a.season))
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
        prompt = message(d, kind, n)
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
                problems, answer = read(parsed, d, kind, n)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "answer": answer, "letters": {k: o["key"] for k, o in lettered(d, n).items()}})
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            said = f"{answer['pick']} with {answer['quarterback']}; {answer['points']}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "dream-offenses", "format": "dreamoff", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "answer": r.get("answer")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
