#!/usr/bin/env python3
"""The most-iconic-uniform experiment for the AIRunsEverything channel. See README-uniforms.md.

Four judges rank the home uniforms of the 12 top-division programs with the most wins ever, in separate fresh calls.
The folder's uniforms.json says which rounds. uniforms-12-real (the episode) asks two:
  names   the school names only, no pictures
  photos  one real photo per school with its name, nothing covered
uniforms-12 (run uniforms-1, not used in the video) asked four:
  names   the school names only, no pictures
  blind   one picture per uniform, logos, names and numbers covered, labeled Uniform A to Uniform L
  guess   the same pictures: which school is each?
  named   the same covered pictures, this time with the school names
Started by bracket.py ("format": "uniforms").

  python3 experiments/cfp/uniforms.py experiments/cfp/<folder>      (re)writes data-pack.md, no model call
  python3 experiments/cfp/uniforms.py --rescore experiments/cfp/<folder> experiments/runs/<run>      reads the saved replies again
"""
import base64, hashlib, json, os, random, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mascots import points      # rank points over the four judges, 12 for first place down to 1

MAX_TOKENS = 8000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("names", "blind", "guess", "named")        # a folder without its own "rounds"
SEEN = 11             # photos round: at least this many jersey colors must be right, or the AI did not look at the photos
COLORS = {"red": ("red", "crimson", "scarlet", "cardinal", "maroon", "burgundy", "garnet"), "blue": ("blue", "navy"), "orange": ("orange",), "white": ("white",)}

QUESTION = """You are one of four judges ranking college football home uniforms from most iconic to least iconic.
Iconic means the look itself: a design so strong, simple or timeless that it stands on its own. Judge the uniform only: helmet, colors, stripes, jersey and pants. Do not judge the team's wins, its players or its fame.
"""
PATCHES = " The smooth patches left by the covering, the blurred faces, the poses and the photo quality are not part of the uniform.\n"
GIVEN = {
    "names": "You get the names of 12 schools and no pictures. Judge each school's traditional home uniform as you know it.\n",
    "blind": "You get one picture of each of 12 uniforms. Logos, names and numbers are covered on purpose. Judge only what you see. Do not try to work out which schools they are." + PATCHES,
    "photos": "You get one real photo for each of 12 schools, with the school's name. Judge the home uniform in the photo. Look at the player in the middle of the photo; other players in it may be from the other team. The pose, the player and the photo quality are not part of the uniform.\n",
    "named": "You get one picture of each of 12 uniforms, with the school's name. Logos, names and numbers are covered on purpose." + PATCHES}
REPLY = """Reply with ONE JSON object and nothing else:
{"ranking": [{"id": "<id>", "why": "<at most 15 words about the uniform>"}, ... all 12, most iconic first], "number_one_case": "<two sentences>", "last_place_case": "<one sentence>"}
"""
REPLY2 = """Reply with ONE JSON object and nothing else:
{"ranking": [{"id": "<id>",%s "why": "<at most 15 words about the uniform>"}, ... all 12, most iconic first], "number_one_case": "<two sentences>", "last_place_case": "<one sentence>", "most_overrated": {"id": "<id>", "why": "<one sentence: whose uniform gets more credit than the design deserves>"}}
"""
P_GUESS = """You get one picture of each of 12 college football home uniforms. Logos, names and numbers are covered on purpose. Name the school that wears each one. If you are not sure, give your best guess.
Reply with ONE JSON object and nothing else:
{"guesses": [{"id": "<id>", "school": "<school>", "how_sure": <0 to 100>, "what_gave_it_away": "<at most 12 words>"}, ... all 12]}
"""


def load(folder):
    d = json.load(open(os.path.join(folder, "uniforms.json"), encoding="utf-8"))
    t = d["teams"]
    if len(t) != 12 or sorted(x["letter"] for x in t) != list("ABCDEFGHIJKL") or len({x["school"] for x in t}) != 12:
        sys.exit("uniforms.json must hold 12 different schools with the letters A to L")
    for x in t:
        x.setdefault("blind", x.get("picture"))
        x.setdefault("blind_sha256", x.get("picture_sha256"))
        p = os.path.join(HERE, "..", "..", x["blind"])
        if not os.path.isfile(p):
            sys.exit(f"no picture {x['blind']}")
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != x["blind_sha256"]:
            sys.exit(f"{x['blind']} is not the picture uniforms.json was written for")
    return d


def tag(x, kind):
    return x["school"] if kind in ("names", "named", "photos") else f"Uniform {x['letter']}"


def ordered(teams, kind, n):
    """Try 1 is alphabetical (by school, or by letter); later tries are shuffled, the same shuffle for every AI."""
    t = sorted(teams, key=lambda x: tag(x, kind))
    if n > 1:
        random.Random(f"uniforms order {n}").shuffle(t)
    return t


def prompt(teams, kind, n, two=False):
    """two: the folder asks names and photos, with the overrated question."""
    ids = "IDS\n" + "".join(f"- {tag(x, kind)}\n" for x in ordered(teams, kind, n))
    return P_GUESS + ids if kind == "guess" else QUESTION + GIVEN[kind] + (REPLY2 % (' "jersey_color": "<main color of the jersey in the photo>",' if kind == "photos" else "") if two else REPLY) + ids


def build_pack(folder):
    d = load(folder)
    out = "\n".join(f"===== {k} =====\n{prompt(d['teams'], k, 1, 'rounds' in d)}" for k in d.get('rounds', ROUNDS))
    return out + "\n===== key (never sent) =====\n" + "".join(
        f"{x['letter']}: {x['school']}; {x['wins']} wins; {x['blind']}; {x['credit']}; {x['license']}\n" for x in sorted(d["teams"], key=lambda x: x["letter"]))


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda props: {"type": "object", "additionalProperties": False, "required": list(props), "properties": props}
RANK = _obj({"ranking": {"type": "array", "items": _obj({"id": _s, "why": _s})}, "number_one_case": _s, "last_place_case": _s})
OVER = _obj({"id": _s, "why": _s})
RANK2 = {k: _obj({"ranking": {"type": "array", "items": _obj({"id": _s, **({"jersey_color": _s} if k == "photos" else {}), "why": _s})}, "number_one_case": _s, "last_place_case": _s, "most_overrated": OVER}) for k in ("names", "photos")}
GUESS = _obj({"guesses": {"type": "array", "items": _obj({"id": _s, "school": _s, "how_sure": {"type": "integer"}, "what_gave_it_away": _s})}})


def key(x):
    """An id as compared: "Uniform C", "uniform c" and "C" are the same uniform."""
    s = str(x).strip().strip("[]").strip().lower()
    return s[8:].strip() if s.startswith("uniform ") else s


def color_right(said, want):
    return any(w in str(said).lower() for w in COLORS[want])


def check(kind, d, teams, two=False):
    """Why a reply cannot be used (empty list = it can)."""
    rows = (d or {}).get("guesses" if kind == "guess" else "ranking")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows):
        return ["no list of 12"]
    want, got = {key(tag(x, kind)) for x in teams}, [key(x.get("id")) for x in rows]
    bad = [] if sorted(got) == sorted(want) else [f"the ids are not the 12 asked for: missing {sorted(want - set(got))}, extra {sorted(set(got) - want)}, {len(got)} rows"]
    text = "school" if kind == "guess" else "why"
    bad += [f"{x.get('id')}: no {text}" for x in rows if not (isinstance(x.get(text), str) and x[text].strip())]
    if kind != "guess":
        bad += [f"no {k}" for k in ("number_one_case", "last_place_case") if not (isinstance(d.get(k), str) and d[k].strip())]
    if two and not bad:
        o = d.get("most_overrated")
        if not isinstance(o, dict) or key(o.get("id")) not in want or not str(o.get("why") or "").strip():
            bad.append("no most_overrated")
        if kind == "photos":
            jersey = {key(x["school"]): x["jersey"] for x in teams}
            wrong = [f"{x['id']} {x.get('jersey_color')}" for x in rows if not color_right(x.get("jersey_color"), jersey[key(x["id"])])]
            if 12 - len(wrong) < SEEN:
                bad.append(f"jersey colors do not match the photos: {wrong}")
    return bad


def right(said, x):
    """Is the guess this school? Each school lists the forms that count; "not" holds forms that mean another school."""
    s = " ".join("".join(c if c.isalnum() else " " for c in str(said).lower()).split())
    return any(f" {a} " in f" {s} " for a in x["aka"]) and not any(f" {a} " in f" {s} " for a in x.get("not", []))


def fake(kind, rng, teams):
    ids = [tag(x, kind) for x in teams]
    rng.shuffle(ids)
    if kind == "guess":
        return json.dumps({"guesses": [{"id": i, "school": "Michigan", "how_sure": 50, "what_gave_it_away": "dry run"} for i in ids]})
    jersey = {x["school"]: x.get("jersey") for x in teams}
    return json.dumps({"ranking": [{"id": i, "jersey_color": jersey.get(i), "why": "dry run"} for i in ids], "number_one_case": "dry run", "last_place_case": "dry run", "most_overrated": {"id": ids[0], "why": "dry run"}})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    folder = os.path.join(HERE, a.season)
    if open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read() != build_pack(folder):
        sys.exit("the pack on disk is not the one uniforms.json gives: run build_pack.py on the folder")
    about = load(folder)
    teams, rounds, two = about["teams"], about.get("rounds", ROUNDS), "rounds" in about
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in keys or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}"')
        if not a.dry_run and not keys[provider]:
            sys.exit(f"no API key for {provider}")
        specs.append((provider, model))
    if len({m for _, m in specs}) != len(specs):
        sys.exit("the same model is listed twice")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(build_pack(folder))
    shots = {x["school"]: base64.b64encode(open(os.path.join(HERE, "..", "..", x["blind"]), "rb").read()).decode() for x in teams}
    spent, lock = [0.0], threading.Lock()

    def ask(job):
        (provider, model), kind, n = job
        text_in = prompt(teams, kind, n, two)
        images = None if kind == "names" else [(f"Picture of {tag(x, kind)}", "image/jpeg", shots[x["school"]], None) for x in ordered(teams, kind, n)]
        row = {"round": kind, "model": model, "provider": provider, "try": n, "prompt": text_in,
               "prompt_sha256": hashlib.sha256(text_in.encode()).hexdigest(), "pictures": len(images or []), "asks": []}
        for _ in range(ASKS):
            t0, one = time.time(), {"asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            with lock:
                over = spent[0] >= MAX_USD
            if over:
                row["asks"].append({**one, "problems": [f"not asked: ${MAX_USD:.2f} is spent"]})
                break
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(kind, random.Random(f"{model}{kind}{n}"), teams), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, text_in, keys[provider], MAX_TOKENS, images=images)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, text_in, keys[provider], a.kie_wait_minutes, MAX_TOKENS, GUESS if kind == "guess" else RANK2[kind] if two else RANK, images=images)
                p = B.parse(text)
                one.update({"problems": check(kind, p, teams, two), "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                with lock:
                    spent[0] += usd
            except B.ProviderError as e:
                p = None
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row["parsed"] = p
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        read(row, kind, teams)
        if row["valid"] and kind == "guess":
            said = f"{sum(v['right'] for v in row['recognized'].values())} of 12 right; wrong: " + ", ".join(f"{k} -> {v['said']}" for k, v in row["recognized"].items() if not v["right"])
        elif row["valid"]:
            said = " > ".join(row["ranking"])
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s), ${sum(o.get('usd', 0) for o in row['asks']):.4f}: {said}", flush=True)
        return row

    results = []
    for kind in rounds:
        with ThreadPoolExecutor(max_workers=len(specs)) as pool:
            results += pool.map(ask, [(s, kind, n) for n in range(1, a.tries + 1) for s in specs])
    finish(a.out, results, teams, [m for _, m in specs], {"season": a.season, "tries": a.tries, "dry_run": a.dry_run, "usd_total": round(spent[0], 4)})


def rescore(folder, out):
    """For a finished run: an answer the run accepted stands. Where it accepted none, the first saved reply that passes
    today's check() counts (it takes "C" for "Uniform C"). No model call."""
    teams, old, rows = load(folder)["teams"], json.load(open(os.path.join(out, "summary.json"), encoding="utf-8")), []
    for kind in ROUNDS:
        for n in range(1, old["tries"] + 1):
            for m in old["judges"]:
                r = json.load(open(os.path.join(out, m, f"{kind}-{n}.json"), encoding="utf-8"))
                r.pop("parsed", None), r.pop("ranking", None), r.pop("recognized", None)
                r["counted_ask"] = None
                accepted = any(not o["problems"] for o in r["asks"])
                for i, o in enumerate(r["asks"]):
                    if accepted and o["problems"]:
                        continue
                    try:
                        p = json.loads(o["reply"][o["reply"].index("{"):o["reply"].rindex("}") + 1])
                    except (KeyError, ValueError):
                        continue
                    if not check(kind, p, teams):
                        r["parsed"], r["counted_ask"] = p, i + 1
                        break
                r["valid"] = "parsed" in r
                read(r, kind, teams)
                rows.append(r)
    finish(out, rows, teams, old["judges"], {k: old[k] for k in ("season", "tries", "dry_run", "usd_total")}, "summary-rescored.json")


def read(row, kind, teams):
    back = {key(tag(x, kind)): x for x in teams}
    if row["valid"] and kind == "guess":
        row["recognized"] = {back[key(g["id"])]["school"]: {"said": g["school"], "right": right(g["school"], back[key(g["id"])]), "how_sure": g.get("how_sure")} for g in row["parsed"]["guesses"]}
    elif row["valid"]:
        row["ranking"] = [back[key(r["id"])]["school"] for r in row["parsed"]["ranking"]]
        if isinstance(row["parsed"].get("most_overrated"), dict):
            row["overrated"] = back[key(row["parsed"]["most_overrated"]["id"])]["school"]


def finish(out, results, teams, judges, about, name="summary.json"):
    summary = {"experiment": "iconic-uniforms", "format": "uniforms", "judges": judges, **about,
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]), **({"counted_ask": r["counted_ask"]} if "counted_ask" in r else {}),
                            "ranking": r.get("ranking"), "recognized": r.get("recognized"), **({"overrated": r["overrated"]} if "overrated" in r else {})} for r in results]}
    for kind in ("names", "blind", "named", "photos"):
        first = [r["ranking"] for r in results if r["round"] == kind and r["try"] == 1 and r["valid"]]
        every = [r["ranking"] for r in results if r["round"] == kind and r["valid"]]
        if len(first) == len(judges):
            summary[f"points_{kind}"] = points([[(i, 0) for i in r] for r in first])
            print(f"points, {kind}, try 1:", ", ".join(f"{p['id']} {p['points']}" for p in summary[f"points_{kind}"]))
        if every:
            summary[f"average_place_{kind}"] = {x["school"]: round(sum(r.index(x["school"]) + 1 for r in every) / len(every), 2) for x in teams}
    json.dump(summary, open(os.path.join(out, name), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    rescore(sys.argv[2], sys.argv[3]) if sys.argv[1] == "--rescore" else write_pack(sys.argv[1])
