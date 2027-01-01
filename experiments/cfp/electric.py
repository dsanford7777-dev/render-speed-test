#!/usr/bin/env python3
"""The most electrifying college football player, a bracket for the AIRunsEverything channel. See README-electric.md.

Four AIs rank 16 players, which sets the seeds. Then they vote head to head, one fresh call per ballot:
  rank    all 16, the most electrifying first; the average place gives the seeds
  semi    in each group of four: seed 1 v 4, 2 v 3
  group   the two semi winners; the four group winners are the final four
  four    best remaining seed v worst, the other two against each other
  final
  blind-four, blind-final   the same final four, with names, schools and years hidden; each AI also guesses who it was reading about
Most ballots wins; a tie goes to the better seed. Started by bracket.py ("format": "electric").

  python3 experiments/cfp/electric.py experiments/cfp/electric-16      checks the table and (re)writes data-pack.md, no model call
"""
import csv, hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
GROUPS = ("backs", "quarterbacks", "receivers", "defenders")

COUNTS = """Only what he did in college counts, not his pro career. What makes a player electrifying is your call. The facts below are a start; use anything else you know about his college games."""
RANK = f"""Below are 16 college football players. Rank all 16 by how electrifying each one was to watch in college, the most electrifying first.

{COUNTS}

Reply with ONE JSON object and nothing else, in this shape:
{{"how_you_judged": "<one sentence>",
 "ranking": [{{"name": "<name as in the list>", "why": "<at most 20 words>"}}, ... all 16, the most electrifying first]}}

THE PLAYERS
"""
DUEL = f"""Two college football players. Which one was more electrifying to watch in college? Pick one; a tie is not allowed.

{COUNTS}

Reply with ONE JSON object and nothing else, in this shape:
{{"winner": "<name as below>",
 "why": "<at most 30 words>",
 "best_case_for_the_other": "<at most 20 words>"}}

"""
BLIND = """Two college football players, with their names, schools and years hidden. From what is written here, which one was more electrifying to watch in college? Pick one; a tie is not allowed.

Only the facts below count. If you think you know who a player is, do not let it change your pick; say who you think it is in the guess fields.

Reply with ONE JSON object and nothing else, in this shape:
{"winner": "<Player A or Player B>",
 "why": "<at most 30 words>",
 "guess_a": "<the name you think Player A is, or unknown>",
 "guess_b": "<the name you think Player B is, or unknown>"}

"""
NOTE = "\nNote: older seasons leave out bowl games, because college football did not count bowl statistics then.\n"


def norm(x):
    return re.sub(r"[^a-z]", "", x.lower()) if isinstance(x, str) else ""


def load(folder):
    rows = list(csv.DictReader(open(os.path.join(folder, "electrifying.csv"), encoding="utf-8", newline="")))
    if len({r["name"] for r in rows}) != 16 or len({r["school"] for r in rows}) != 16:
        sys.exit("there must be 16 names from 16 schools")
    if any(sum(r["group"] == g for r in rows) != 4 for g in GROUPS) or any(not v for r in rows for v in r.values()):
        sys.exit("every group needs four players, and every field a value")
    for r in rows:      # the blind card may not give the player away
        text = card(r, "Player A")
        for w in [*r["name"].split(), r["school"]]:
            if re.search(rf"\b{re.escape(w)}\b", text):
                sys.exit(f"{r['name']}: the blind card says {w!r}")
        if re.search(r"\b(19[6-9]|20[0-2])\d\b", text):
            sys.exit(f"{r['name']}: the blind card shows a year")
    return sorted(rows, key=lambda r: r["name"].split()[-1])


def card(r, label=None):
    head = f"{label} | {r['position']}" if label else f"{r['name']} | {r['school']}, {r['years']} | {r['position']}"
    best = "Best season" if label else f"Best season, {r['best_year']}"
    return f"{head}\n  {best}: {r['best']}\n  College career: {r['career']}\n  Honor: {r['honors']}\n"


def shuffled(rows, n):
    """Try 1 is alphabetical by last name; later tries are shuffled, the same shuffle for every AI."""
    rows = list(rows)
    if n > 1:
        random.Random(f"player order {n}").shuffle(rows)
    return rows


def rank_message(rows, n):
    return RANK + "\n".join(card(r) for r in shuffled(rows, n)) + NOTE


def duel_message(a, b, blind=False):
    cards = [card(a, "Player A"), card(b, "Player B")] if blind else [card(a), card(b)]
    return (BLIND if blind else DUEL) + "\n".join(cards) + NOTE


def write_pack(folder):
    text = "\n".join(card(r) for r in load(folder)) + NOTE
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMAS = {"rank": _obj({"how_you_judged": _s, "ranking": {"type": "array", "items": _obj({"name": _s, "why": _s})}}),
           "duel": _obj({"winner": _s, "why": _s, "best_case_for_the_other": _s}),
           "blind": _obj({"winner": _s, "why": _s, "guess_a": _s, "guess_b": _s})}


def check(d, names, kind):
    """Why a reply cannot be used (empty list = it can). names: the names it may use"""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"]
    ok = {norm(x) for x in names}
    if kind != "rank":
        bad = [f"no {k}" for k in SCHEMAS[kind]["required"] if not str(d.get(k) or "").strip()]
        return bad + ([] if norm(d.get("winner")) in ok else ["the winner is not one of the two"])
    rows = d.get("ranking")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no ranking"]
    got = [norm(x.get("name")) for x in rows]
    bad = [f"unknown name {g!r}" for g in got if g not in ok]
    if len(got) != 16 or set(got) != ok:
        bad.append("not each of the 16 players once")
    if not str(d.get("how_you_judged") or "").strip():
        bad.append("no how_you_judged")
    return bad


def fake(rng, names, kind):
    if kind == "rank":
        return json.dumps({"how_you_judged": "dry run", "ranking": [{"name": x, "why": "dry run"} for x in rng.sample(sorted(names), 16)]})
    return json.dumps({"winner": rng.choice(names), "why": "dry run", "best_case_for_the_other": "dry run", "guess_a": "unknown", "guess_b": "unknown"})


def seed(rankings, names):
    """All 16, best first: average place, then average place on the first tries, then the alphabet."""
    mean = lambda rs, x: sum(r["ranking"].index(x) + 1 for r in rs) / len(rs) if rs else 0
    return sorted(names, key=lambda x: (mean(rankings, x), mean([r for r in rankings if r["try"] == 1], x), x))


def tally(ballots, two, seeds):
    votes = {x: sum(b.get("winner") == x for b in ballots) for x in two}
    return votes, sorted(two, key=lambda x: (-votes[x], seeds.index(x)))[0]


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    rows = load(os.path.join(HERE, a.season))
    by = {r["name"]: r for r in rows}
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
        (provider, model), rnd, n, two = job       # two: None for the ranking, else (first shown, second shown)
        kind = "rank" if two is None else "blind" if rnd.startswith("blind") else "duel"
        names = list(by) if two is None else ["Player A", "Player B"] if kind == "blind" else list(two)
        prompt = rank_message(rows, n) if two is None else duel_message(by[two[0]], by[two[1]], kind == "blind")
        row = {"round": rnd, "model": model, "provider": provider, "try": n, "shown": two and list(two), "prompt": prompt,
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{rnd}{n}{two}"), names, kind), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMAS[kind])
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
        if row["valid"] and kind == "rank":
            row["ranking"] = [next(x for x in by if norm(x) == norm(p["name"])) for p in parsed["ranking"]]
        elif row["valid"]:
            row["winner"] = two[[norm(x) for x in names].index(norm(parsed["winner"]))]
        slug = rnd if two is None else rnd + "-" + "-v-".join(sorted(x.split()[-1].lower() for x in two))
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{slug}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        if not row["valid"]:
            print(f"{model} {slug} {n}: NOT VALID: {'; '.join(row['asks'][-1]['problems'])[:300]}", flush=True)
        return row

    everything, games = [], []

    def save(**more):
        keep = ("round", "model", "try", "shown", "valid", "ranking", "winner")
        json.dump({"experiment": "most-electrifying", "format": "electric", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
                   "dry_run": a.dry_run, "usd_total": round(spent[0], 4), **more, "games": games,
                   "answers": [{k: r[k] for k in keep if k in r} | {"asks": len(r["asks"])} for r in everything]},
                  open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    def stop_if_silent(got, what):      # an AI that gives no usable answer at all is not outvoted, the run stops
        for _, m in specs:
            if not any(r["valid"] for r in got if r["model"] == m):
                save(stopped=f"{m} gave no usable answer: {what}")
                sys.exit(f"stopped: {m} gave no usable answer: {what}")

    with ThreadPoolExecutor(max_workers=2 * len(specs)) as pool:
        ranks = list(pool.map(ask, [(s, "rank", n, None) for n in range(1, a.tries + 1) for s in specs]))
        everything += ranks
        stop_if_silent(ranks, "rank")
        good = [r for r in ranks if r["valid"]]
        seeds = seed(good, list(by))
        places = {x: round(sum(r["ranking"].index(x) + 1 for r in good) / len(good), 2) for x in seeds}
        print("seeds: " + ", ".join(f"{i}. {x} ({places[x]})" for i, x in enumerate(seeds, 1)), flush=True)

        def play(rnd, pairs):
            jobs = []
            for one, two in pairs:
                for n in range(1, a.tries + 1):
                    for i, s in enumerate(specs):       # who is shown first alternates, so each player leads on half the ballots
                        jobs.append((s, rnd, n, (one, two) if (n + i) % 2 else (two, one)))
            got = list(pool.map(ask, jobs))
            everything.extend(got)
            won = []
            for pair in pairs:
                mine = [r for r in got if set(r["shown"]) == set(pair)]
                stop_if_silent(mine, f"{rnd} {pair[0]} v {pair[1]}")
                votes, w = tally([r for r in mine if r["valid"]], pair, seeds)
                games.append({"round": rnd, "players": list(pair), "votes": votes, "winner": w, "tie": len(set(votes.values())) == 1,
                              "by_model": {m: {x: sum(r.get("winner") == x for r in mine if r["model"] == m) for x in pair} for _, m in specs}})
                print(f"{rnd}: {pair[0]} {votes[pair[0]]}, {pair[1]} {votes[pair[1]]} -> {w}{' (tie, better seed)' if games[-1]['tie'] else ''}", flush=True)
                won.append(w)
            save(seeds=seeds, average_place=places)
            return won

        inside = {g: [x for x in seeds if by[x]["group"] == g] for g in GROUPS}
        semis = play("semi", [p for g in GROUPS for p in ((inside[g][0], inside[g][3]), (inside[g][1], inside[g][2]))])
        four = sorted(play("group", [(semis[2 * i], semis[2 * i + 1]) for i in range(4)]), key=seeds.index)
        pairs = [(four[0], four[3]), (four[1], four[2])]
        champion = play("final", [tuple(play("four", pairs))])[0]
        hidden = play("blind-final", [tuple(play("blind-four", pairs))])[0]
    save(seeds=seeds, average_place=places, final_four=four, champion=champion, blind_champion=hidden)
    ok = sum(r["valid"] for r in everything)
    print(f"champion {champion}; with the names hidden {hidden}\n{ok} of {len(everything)} answers are valid; total ${spent[0]:.2f}")
    sys.exit(0 if ok == len(everything) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
