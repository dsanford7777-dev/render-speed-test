#!/usr/bin/env python3
"""Every college football champion until 2100, for the AIRunsEverything channel. See README-champs.md.

Four AIs each name the winner of all 73 title games from January 2028 to January 2100, in two rounds:
  asis    the sport goes on the way the AI expects
  equal   the same question with one rule added: every school has the same money for players
Every answer is a fresh call. Started by bracket.py ("format": "champs").

  python3 experiments/cfp/champs.py experiments/cfp/champs-2100      (re)writes data-pack.md, no model call
"""
import collections, csv, hashlib, json, os, random, re, sys, threading, time, unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "football", "data")
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("asis", "equal")
YEARS = range(2028, 2101)       # the year the title game is played

RULE = {"asis": "Money, rules, conferences and coaches can change in whatever way you expect them to.",
        "equal": "From the 2027 season on, every school has exactly the same amount of money to pay players, and nobody else may pay them. This rule is never broken and never changes. Everything else can change in whatever way you expect it to."}
PROMPT = """Predict every national champion of major college football (FBS) until the year 2100.

That is 73 title games, one a year, from the one played in January 2028 (the 2027 season) to the one played in January 2100 (the 2099 season).

THE FUTURE
{rule}

THE PAST
Champions of the last 23 seasons, by the year the season began:
{titles}

Wins-losses of every FBS school from the 2004 season to the 2026 season, oldest first ("-" = no FBS season that year). The 2026 records run through {through}.
{records}

THE TASK
Name one champion for every year. Make it the future you really think is most likely as a whole, surprises included, not the favorite 73 times. Use school names exactly as they are written in the list above.
Then name the most famous football school that never wins one of your 73 titles.

Reply with ONE JSON object and nothing else, in this shape:
{{"champions": [{{"year": 2028, "school": "<school>"}}, ... one for every year up to 2100, in order],
 "most_titles_why": "<at most 25 words: why the school with the most titles on your list wins so many>",
 "shut_out": "<the most famous school that is not on your list>",
 "shut_out_why": "<at most 25 words: why it never wins one>"}}
"""


def rows(path):
    return list(csv.DictReader(open(path, encoding="utf-8")))


def load(folder):
    d = json.load(open(os.path.join(folder, "champs.json"), encoding="utf-8"))
    names = {r["espn_id"]: r["team"] for r in rows(os.path.join(HERE, "season-2026", "teams.csv"))}
    now = rows(os.path.join(folder, "standings-2026.csv"))
    if {r["espn_id"] for r in now} != set(names):
        sys.exit("standings-2026.csv and season-2026/teams.csv do not hold the same schools")
    rec = collections.defaultdict(dict)
    for r in rows(os.path.join(DATA, "fbs-standings-2004-2025.csv")) + now:
        if r["espn_id"] in names:
            rec[names[r["espn_id"]]][int(r["season"])] = f"{r['wins']}-{r['losses']}"
    d["records"] = dict(rec)
    d["titles"] = {t["season"]: names[str(t["espn_id"])] for t in json.load(open(os.path.join(DATA, "pool.json"), encoding="utf-8"))["teams"]
                   if t["title_game"] == "champion"}
    if sorted(d["titles"]) != list(range(2004, 2026)):
        sys.exit("pool.json does not give one champion for each season from 2004 to 2025")
    d["titles"][2026] = d["champion_2026"] or "(not played yet)"
    if set(d["watch"]) - set(rec) or (d["champion_2026"] and d["champion_2026"] not in rec):
        sys.exit("a school in champs.json is not in the records")
    if d["final"] and not d["champion_2026"]:
        sys.exit("champs.json is marked final without a 2026 champion")
    return d


def message(d, kind, n):
    """Schools stand in a new order in each try, the same for every AI and both rounds, so the order favors nobody."""
    order = sorted(d["records"])
    random.Random(f"champs-{n}").shuffle(order)
    return PROMPT.format(rule=RULE[kind], through=d["standings_2026_through"],
                         titles="\n".join(f"{y}: {s}" for y, s in sorted(d["titles"].items())),
                         records="\n".join(f"{s}: " + " ".join(d["records"][s].get(y, "-") for y in range(2004, 2027)) for s in order))


def write_pack(folder):
    d = load(folder)
    text = "".join(f"ROUND: {k}\n\n{message(d, k, 1)}\n" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMA = _obj({"champions": {"type": "array", "items": _obj({"year": {"type": "integer"}, "school": _s})},
               "most_titles_why": _s, "shut_out": _s, "shut_out_why": _s})


def plain(x):
    x = unicodedata.normalize("NFKD", x if isinstance(x, str) else "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9&()]", "", x)


def read(r, d):
    """(problems, answer in our own school names). No problems = the answer can be used."""
    if not isinstance(r, dict):
        return ["the reply holds no JSON object"], None
    known = {plain(s): s for s in d["records"]}
    got = r.get("champions")
    if not isinstance(got, list) or not all(isinstance(x, dict) for x in got):
        return ["champions is not a list of years and schools"], None
    bad = []
    if [x.get("year") for x in got] != list(YEARS):
        bad.append(f"the years are not 2028 to 2100 once each ({len(got)} given)")
    unknown = sorted({str(x.get("school")) for x in got if plain(x.get("school")) not in known})
    if unknown:
        bad.append(f"unknown schools: {unknown[:5]}")
    out = known.get(plain(r.get("shut_out")))
    if not out:
        bad.append(f"unknown shut-out school {r.get('shut_out')!r}")
    if bad:
        return bad, None
    champs = [known[plain(x["school"])] for x in got]
    if out in champs:
        return [f"{out} is called shut out but wins a title"], None
    return [], {"champions": dict(zip(map(str, YEARS), champs)), "titles": dict(collections.Counter(champs).most_common()),
                "shut_out": out, "never": [s for s in d["watch"] if s not in champs]}


def fake(rng, d):
    schools = rng.sample(sorted(d["records"]), 21)
    return json.dumps({"champions": [{"year": y, "school": rng.choice(schools[:20])} for y in YEARS],
                       "most_titles_why": "dry run", "shut_out": schools[20], "shut_out_why": "dry run"})


def run(a, B):
    d = load(os.path.join(HERE, a.season))
    if not a.dry_run and not d["final"]:
        sys.exit("champs.json is not final: put in the 2026 champion and the final records first")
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), d), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                problems, answer = read(parsed, d)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "answer": answer})
                break
        row["valid"] = "answer" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            said = f"{list(answer['titles'].items())[:4]}; shut out: {answer['shut_out']}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    ok = [r for r in results if r["valid"]]
    never = {k: {s: sum(s in r["answer"]["never"] for r in ok if r["round"] == k) for s in d["watch"]} for k in ROUNDS}
    summary = {"experiment": "champs-2100", "format": "champs", "season": a.season, "models": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "valid": {k: sum(r["round"] == k for r in ok) for k in ROUNDS}, "answers_where_it_never_wins": never,
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "answer": r.get("answer")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(ok)} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if len(ok) == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
