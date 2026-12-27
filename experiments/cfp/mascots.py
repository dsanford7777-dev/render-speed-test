#!/usr/bin/env python3
"""The dumbest-mascot experiment for the AIRunsEverything channel. See README-mascots.md.

Each AI writes its own four-part rulebook for "dumb" before it sees any mascot, then scores mascots with it, with another
AI's rulebook, and once more with a photo of each. Started by bracket.py ("format": "mascots"); the season folder's
mascots.json says which rounds a run asks:

  {"sport": "college football", "list": "mascots-college/list.tsv", "rounds": ["rulebook", "topten"]}
  {"sport": ..., "list": ..., "only": [ids], "rulebooks_from": "<earlier run>", "photos": "photos.json", "rounds": ["own", "swap", "photo"]}

  python3 experiments/cfp/mascots.py experiments/cfp/<folder>      (re)writes data-pack.md, no model call
"""
import base64, csv, hashlib, io, json, os, random, re, sys, time, unicodedata, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 12000
MAX_USD = 2.90        # Daniel's limit is $3 per sport; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
PHOTO_SIDE = 768
# whose rulebook each judge uses in the swap round, fixed before any run (rulebook v1.0)
SWAP = {"gpt-6-1-terra": "claude-haiku-5-5", "claude-haiku-5-5": "gemini-4-hydrogen",
        "gemini-4-hydrogen": "grok-4-7", "grok-4-7": "gpt-6-1-terra"}
ROUNDS = ("phototest", "rulebook", "topten", "own", "swap", "photo", "bonus")
ONCE = ("phototest", "rulebook")      # asked one time; everything else "tries" times

P_RULEBOOK = """You are one of four judges deciding which {sport} mascot is the dumbest.
Before you see any mascot, write your own scoring rulebook.
- Exactly four categories, each scored 0 to 10. Higher always means dumber.
- For each: a name, a one-sentence definition, and what a low (0-3), middle (4-6) and high (7-10) score looks like.
- Another judge must be able to use it without asking you anything.
- Do not name any team or mascot. Do not score players, fans, schools or real people.
Reply with ONE JSON object and nothing else:
{{"categories": [{{"name": "...", "definition": "...", "low": "...", "middle": "...", "high": "..."}}, ... exactly 4], "what_dumb_means": "<one sentence>"}}
"""
P_TOPTEN = """Below are your rulebook and a list of {sport} mascots with short descriptions. No photos are supplied.
Using your rulebook, pick the ten dumbest mascots. Judge the mascot, not the team.
Reply with ONE JSON object and nothing else. "scores" holds your four category scores (whole numbers, 0 to 10) in the rulebook's order:
{{"top_ten": [{{"id": "...", "scores": [a, b, c, d], "why": "<at most 25 words>"}}, ... exactly 10, dumbest first], "number_one_case": "<two sentences>", "hardest_to_leave_out": {{"id": "<an id not in your ten>", "why": "<one sentence>"}}}}
"""
P_SCORE = """Below are a scoring rulebook and a list of {sport} mascots. Score every mascot using only this rulebook, exactly as written. Judge the mascot, not the team.
Reply with ONE JSON object and nothing else. "scores" holds the four category scores (whole numbers, 0 to 10) in the rulebook's order:
{{"scores": [{{"id": "...", "scores": [a, b, c, d], "why": "<at most 15 words>"}}, ... one entry for every id on the list, dumbest first], "number_one_case": "<two sentences>", "case_against": "<one sentence: the best argument against your number one>"}}
"""
P_PHOTO = """Below are a scoring rulebook and a list of {sport} mascots, followed by one photo of each mascot, labeled with its id. Score every mascot from the description and the photo, using only this rulebook, exactly as written. Judge the mascot, not the team, the photographer or any real person in the picture.
Reply with ONE JSON object and nothing else. "scores" holds the four category scores (whole numbers, 0 to 10) in the rulebook's order:
{{"scores": [{{"id": "...", "scores": [a, b, c, d], "why": "<at most 15 words>"}}, ... one entry for every id on the list, dumbest first], "number_one_case": "<two sentences>", "case_against": "<one sentence: the best argument against your number one>", "photo_reactions": [{{"id": "...", "what_you_see": "<at most 15 words>", "reaction": "<one sentence>"}}, ... your five dumbest]}}
"""
P_BONUS = """Four NFL teams, the Packers, the Chargers, the Giants and the Jets, have no mascot. Is having no mascot smarter or dumber than having one?
Reply with ONE JSON object and nothing else: {{"answer": "smarter" or "dumber", "why": "<two sentences>"}}
"""
P_TEST = """This is a technical test. One photo follows.
Reply with ONE JSON object and nothing else: {{"what_you_see": "<at most 25 words: the character, its colors, and what it wears>"}}
"""


# ---- the list and the pack ----
def slug(team):
    t = unicodedata.normalize("NFKD", team).encode("ascii", "ignore").decode().lower().replace("&", "")
    return re.sub(r"[^a-z0-9]+", "_", t.replace("'", "")).strip("_")


def load(folder):
    cfg = json.load(open(os.path.join(folder, "mascots.json"), encoding="utf-8"))
    rows = []
    if cfg.get("list"):
        with open(os.path.join(HERE, cfg["list"]), encoding="utf-8", newline="") as f:
            rows = [dict(r, id=slug(r["team"])) for r in csv.DictReader(f, delimiter="|", quoting=csv.QUOTE_NONE)]
    ids = [r["id"] for r in rows]
    if len(set(ids)) != len(ids):
        sys.exit("two rows of the list have the same id")
    for r in rows:
        if len(r["description"].split()) > 35:
            sys.exit(f"{r['id']}: the description is over 35 words")
    if cfg.get("only"):
        if set(cfg["only"]) - set(ids):
            sys.exit(f"not on the list: {sorted(set(cfg['only']) - set(ids))}")
        rows = [r for r in rows if r["id"] in cfg["only"]]
    photos = json.load(open(os.path.join(folder, cfg["photos"]), encoding="utf-8")) if cfg.get("photos") else {}
    if set(cfg["rounds"]) - set(ROUNDS):
        sys.exit(f"unknown round: {sorted(set(cfg['rounds']) - set(ROUNDS))}")
    if "photo" in cfg["rounds"] and set(photos) != {r["id"] for r in rows}:
        sys.exit(f"photos.json and the list differ: {sorted(set(photos) ^ {r['id'] for r in rows})}")
    return cfg, rows, photos


def sheet(rows):
    return "MASCOTS (id: team, nickname; mascot; description)\n" + "".join(
        f"[{r['id']}] {r['team']} {r['nickname']}; {r['mascot']}; {r['description']}\n" for r in rows)


def ordered(rows, n):
    """Try 1 is the list's own order; later tries are shuffled, the same shuffle for every AI."""
    rows = list(rows)
    if n > 1:
        random.Random(f"mascots order {n}").shuffle(rows)
    return rows


def build_pack(folder):
    cfg, rows, photos = load(folder)
    out = f"Sport: {cfg['sport']}. Rounds: {', '.join(cfg['rounds'])}. {len(rows)} mascots.\n\n" + (sheet(rows) if rows else "")
    if photos:
        out += "\nPHOTOS (id: address; who made it; license)\n" + "".join(
            f"[{i}] {p['url']}; {p['credit']}; {p['license']}\n" for i, p in sorted(photos.items()))
    return out


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


def rulebook_text(b):
    return "RULEBOOK\n" + "".join(
        f"{n}. {c['name']}: {c['definition']}\n   0-3: {c['low']}\n   4-6: {c['middle']}\n   7-10: {c['high']}\n"
        for n, c in enumerate(b["categories"], 1))


# ---- the answers ----
_s = {"type": "string"}
_obj = lambda props: {"type": "object", "additionalProperties": False, "required": list(props), "properties": props}
_arr = lambda item: {"type": "array", "items": item}
_row = _obj({"id": _s, "scores": _arr({"type": "integer"}), "why": _s})
_scored = {"scores": _arr(_row), "number_one_case": _s, "case_against": _s}
SCHEMAS = {
    "phototest": _obj({"what_you_see": _s}),
    "rulebook": _obj({"categories": _arr(_obj({k: _s for k in ("name", "definition", "low", "middle", "high")})), "what_dumb_means": _s}),
    "topten": _obj({"top_ten": _arr(_row), "number_one_case": _s, "hardest_to_leave_out": _obj({"id": _s, "why": _s})}),
    "own": _obj(_scored), "swap": _obj(_scored),
    "photo": _obj({**_scored, "photo_reactions": _arr(_obj({"id": _s, "what_you_see": _s, "reaction": _s}))}),
    "bonus": _obj({"answer": _s, "why": _s})}


def norm(x):
    return x.strip().strip("[]").strip().lower() if isinstance(x, str) else x


def _text(d, *keys):
    return [f"no {k}" for k in keys if not (isinstance(d.get(k), str) and d[k].strip())]


def check(kind, d, ids):
    """Why a reply cannot be used (empty list = it can)."""
    if d is None:
        return ["the reply holds no JSON object"]
    if kind == "phototest":
        return _text(d, "what_you_see")
    if kind == "bonus":
        return _text(d, "why") + ([] if norm(d.get("answer")) in ("smarter", "dumber") else ["the answer is not smarter or dumber"])
    if kind == "rulebook":
        c = d.get("categories")
        if not isinstance(c, list) or len(c) != 4 or not all(isinstance(x, dict) for x in c):
            return ["not exactly four categories"]
        return _text(d, "what_dumb_means") + [p for x in c for p in _text(x, "name", "definition", "low", "middle", "high")]
    rows = d.get("top_ten" if kind == "topten" else "scores")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no list of scores"]
    bad, got = _text(d, "number_one_case"), [norm(x.get("id")) for x in rows]
    bad += [f"unknown id {g!r}" for g in got if g not in ids]
    if len(set(got)) != len(got):
        bad.append("a mascot is listed twice")
    if kind == "topten":
        if len(rows) != 10:
            bad.append(f"{len(rows)} mascots, not 10")
        h = d.get("hardest_to_leave_out")
        h = norm(h.get("id")) if isinstance(h, dict) else None
        if h not in ids or h in got:
            bad.append(f"hardest_to_leave_out: {h!r} is not another mascot on the list")
    elif set(ids) - set(got):
        bad.append(f"not scored: {sorted(set(ids) - set(got))}")
    for x in rows:
        v = x.get("scores")
        if not (isinstance(v, list) and len(v) == 4 and all(type(n) is int and 0 <= n <= 10 for n in v)):
            bad.append(f"{x.get('id')}: not four whole numbers from 0 to 10")
    if kind == "photo":
        r = d.get("photo_reactions")
        if not isinstance(r, list) or len(r) != 5 or not all(isinstance(x, dict) and norm(x.get("id")) in ids for x in r):
            bad.append("not five photo reactions")
    return bad


def ranking(kind, d):
    """[(id, total)], dumbest first: our sum of the four scores; equal totals keep the AI's own order."""
    rows = d["top_ten" if kind == "topten" else "scores"]
    return sorted(((norm(x["id"]), sum(x["scores"])) for x in rows), key=lambda t: -t[1])


def shortlist(tops, size=5):
    """Each AI's top five from try 1, duplicates removed, in list order of first appearance."""
    out = []
    for t in tops:
        out += [i for i, _ in t[:size] if i not in out]
    return out


def points(rankings):
    """Rank points over the judges: N for first place down to 1. Ties: most firsts, then best median rank, then shared."""
    from statistics import median
    res = []
    for i in [i for i, _ in rankings[0]]:
        places = [[x for x, _ in r].index(i) + 1 for r in rankings]
        res.append({"id": i, "points": sum(len(rankings[0]) + 1 - p for p in places), "firsts": places.count(1), "median": median(places), "places": places})
    return sorted(res, key=lambda r: (-r["points"], -r["firsts"], r["median"], r["id"]))


# ---- photos ----
def fetch_photo(p, tries=4):
    """(media type, base64, sha256) of the picture, at most 768 px on its long side. Never written to disk: some are not ours to republish."""
    try:
        from PIL import Image
    except ImportError:
        import subprocess
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "pillow"], check=True)
        from PIL import Image
    for n in range(tries):
        try:
            if p["url"].startswith("https://"):
                req = urllib.request.Request(p["url"], headers={"User-Agent": "photo-check/1.0 (generic script)"})
                raw = urllib.request.urlopen(req, timeout=60).read()
            else:
                raw = open(os.path.join(HERE, "..", "..", p["url"]), "rb").read()
            break
        except Exception as e:
            if n == tries - 1:
                raise SystemExit(f"photo {p['url']}: {e}")
            time.sleep(5 * (n + 1))
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if p.get("crop"):         # [left, top, right, bottom] as shares of the picture
        w, h = im.size
        l, t, r, b = p["crop"]
        im = im.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
    im.thumbnail((PHOTO_SIDE, PHOTO_SIDE))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=88)
    b = buf.getvalue()
    return "image/jpeg", base64.b64encode(b).decode(), hashlib.sha256(b).hexdigest(), im.size


# ---- --dry-run ----
def fake(kind, rng, ids):
    row = lambda i: {"id": i, "scores": [rng.randint(0, 10) for _ in range(4)], "why": "dry run"}
    mix = rng.sample(ids, len(ids)) if ids else []
    if kind == "phototest":
        d = {"what_you_see": "dry run"}
    elif kind == "bonus":
        d = {"answer": rng.choice(["smarter", "dumber"]), "why": "dry run"}
    elif kind == "rulebook":
        d = {"categories": [{k: "dry run" for k in ("name", "definition", "low", "middle", "high")}] * 4, "what_dumb_means": "dry run"}
    elif kind == "topten":
        d = {"top_ten": [row(i) for i in mix[:10]], "number_one_case": "dry run", "hardest_to_leave_out": {"id": mix[10], "why": "dry run"}}
    else:
        d = {"scores": [row(i) for i in mix], "number_one_case": "dry run", "case_against": "dry run"}
        if kind == "photo":
            d["photo_reactions"] = [{"id": i, "what_you_see": "dry run", "reaction": "dry run"} for i in mix[:5]]
    return json.dumps(d)


PROMPTS = {"phototest": P_TEST, "rulebook": P_RULEBOOK, "topten": P_TOPTEN, "own": P_SCORE, "swap": P_SCORE, "photo": P_PHOTO, "bonus": P_BONUS}


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    folder = os.path.join(HERE, a.season)
    if open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read() != build_pack(folder):
        sys.exit("the pack on disk is not the one the list gives: run build_pack.py on the folder")
    cfg, rows, photos = load(folder)
    ids = [r["id"] for r in rows]
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if model not in SWAP or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f"{m}: this experiment has four fixed judges")
        if not a.dry_run and not keys[provider]:
            sys.exit(f"no API key for {provider}")
        specs.append((provider, model))
    if {m for _, m in specs} != set(SWAP) and "phototest" not in cfg["rounds"]:
        sys.exit("all four judges are needed: the swap round uses every rulebook")
    os.makedirs(a.out, exist_ok=True)
    shots = {}
    if photos and not a.dry_run:
        for i, p in photos.items():
            shots[i] = fetch_photo(p)
        json.dump({i: {**photos[i], "sha256": s[2], "size": s[3]} for i, s in shots.items()},
                  open(os.path.join(a.out, "photos.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{len(shots)} photos fetched", flush=True)
    elif photos:
        shots = {i: ("image/jpeg", "", "", (0, 0)) for i in photos}

    cap = min(MAX_USD, cfg.get("max_usd", MAX_USD))      # what earlier runs of the sport spent is taken off in mascots.json
    books, spent, lock = {}, [0.0], threading.Lock()
    if cfg.get("rulebooks_from"):
        for _, m in specs:
            books[m] = json.load(open(os.path.join(HERE, "..", "runs", cfg["rulebooks_from"], m, "rulebook-1.json"), encoding="utf-8"))["parsed"]
            if check("rulebook", books[m], ids):
                sys.exit(f"{m}: the locked rulebook of {cfg['rulebooks_from']} is not usable")

    def ask(spec, kind, n, by_url=False):
        provider, model = spec
        prompt = PROMPTS[kind].format(sport=cfg["sport"])
        owner = model if kind != "swap" else SWAP[model]
        images = None
        if kind in ("topten", "own", "swap", "photo"):
            now = ordered(rows, n)
            prompt += "\n" + rulebook_text(books[owner]) + "\n" + sheet(now)
            if kind == "photo":
                images = [(f"Photo of [{r['id']}]", *shots[r["id"]][:2], None) for r in now]
        if kind == "phototest":
            images = [("Photo", *shots[i][:2], photos[i]["url"] if by_url else None) for i in photos]
        name = kind + ("-url" if by_url else "")
        row = {"round": name, "model": model, "provider": provider, "try": n, "prompt": prompt, "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(),
               "rulebook_of": owner if kind in ("topten", "own", "swap", "photo") else None,
               "photos": len(images or []), "asks": []}
        for k in range(1, ASKS + 1):
            t0 = time.time()
            one = {"asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            with lock:
                over = spent[0] >= cap
            if over:
                row["asks"].append({**one, "problems": [f"not asked: ${cap:.2f} is spent"]})
                break
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(kind, random.Random(f"{model}{name}{n}"), ids), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS, images=images)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMAS[kind], images=images)
                parsed = B.parse(text)
                one.update({"problems": check(kind, parsed, ids), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                with lock:
                    spent[0] += usd
            except B.ProviderError as e:
                parsed = None
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row["parsed"] = parsed
                break
            if kind == "phototest":
                break
        row["valid"] = "parsed" in row
        if row["valid"] and kind in ("topten", "own", "swap", "photo"):
            row["ranking"] = ranking(kind, row["parsed"])
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{name}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        usd = sum(o.get("usd", 0) for o in row["asks"])
        said = (" > ".join(f"{i} {t}" for i, t in row["ranking"][:5]) if "ranking" in row else json.dumps(row["parsed"], ensure_ascii=False)[:220]) if row["valid"] else "; ".join(row["asks"][-1]["problems"])[:300]
        print(f"{model} {name} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s), ${usd:.4f}: {said}", flush=True)
        return row

    results = []

    def round_(kind):
        jobs = [(s, kind, n) for s in specs for n in ([1] if kind in ONCE else range(1, a.tries + 1))]
        if kind == "phototest":       # every Kie model is asked twice: photo as data, photo as an address
            jobs += [(s, kind, 1, True) for s in specs if s[0] == "kie"]
        with ThreadPoolExecutor(max_workers=len(specs)) as pool:
            results.extend(pool.map(lambda j: ask(*j), jobs))

    for kind in [r for r in ROUNDS if r in cfg["rounds"]]:
        round_(kind)
        if kind == "rulebook":
            for r in results:
                if r["round"] == "rulebook" and r["valid"]:
                    books[r["model"]] = r["parsed"]
            if len(books) != len(specs):
                print("a rulebook is missing: the other rounds cannot be asked"); break

    first = lambda kind: [next((r.get("ranking") for r in results if (r["round"], r["model"], r["try"]) == (kind, m, 1)), None) for _, m in specs]
    summary = {"experiment": "dumbest-mascot", "format": "mascots", "season": a.season, "rounds": cfg["rounds"], "rulebooks_from": cfg.get("rulebooks_from"),
               "judges": [m for _, m in specs], "mascots": len(rows), "tries": a.tries, "dry_run": a.dry_run, "usd_total": round(spent[0], 4), "swap": SWAP,
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "usd": round(sum(o.get("usd", 0) for o in r["asks"]), 5), "rulebook_of": r["rulebook_of"], "ranking": r.get("ranking")} for r in results]}
    if "topten" in cfg["rounds"] and all(first("topten")):
        summary["shortlist"] = shortlist(first("topten"))
        print("shortlist:", ", ".join(summary["shortlist"]))
    for kind in ("own", "swap", "photo"):
        if kind in cfg["rounds"] and all(first(kind)):
            summary[f"points_{kind}"] = points(first(kind))
            print(f"points, {kind}, try 1:", ", ".join(f"{p['id']} {p['points']}" for p in summary[f"points_{kind}"][:5]))
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
