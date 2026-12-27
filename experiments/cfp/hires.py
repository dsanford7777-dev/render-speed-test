#!/usr/bin/env python3
"""The coaching hires experiment for the AIRunsEverything channel: four AIs grade this cycle's head-coach hires for fit.

Every AI gets the same message (prompt-hires.md followed by hires-2026/data-pack.md, the hires sheet) and gives each
hire a letter grade with a reason and its biggest risk, then names its best hire, its worst hire and its biggest
gamble. See README-hires.md.

The sheet is built here from hires-2026/hires.json (written by hand) and the team records of season-2026/teams.csv;
check_hires.py looks every line of it up in hires-2026/sources/. The run itself is started by bracket.py
("format": "hires").

  python3 experiments/cfp/hires.py experiments/cfp/hires-2026      (re)writes data-pack.md, no model call
"""
import csv, json, os
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000     # the answer is about 1,200 words; the room is there so no reply is cut off
GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"]
POINTS = {"A+": 4.3, "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "D+": 1.3, "D": 1.0, "D-": 0.7, "F": 0.0}
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def load(folder):
    return json.load(open(os.path.join(folder, "hires.json"), encoding="utf-8"))


def teams(folder, d):
    path = os.path.normpath(os.path.join(folder, d["teams_csv"]))
    return {t["team"]: t for t in csv.DictReader(open(path, encoding="utf-8"))}


def age(h, d):
    """Age on the day the sheet was made. A coach whose source gives only a birth year gets 'about N'."""
    y, m, day = (int(x) for x in d["as_of"].split("-"))
    b = h["born"]
    if len(b) == 1:
        return f"about {y - b[0]}"
    return str(y - b[0] - ((m, day) < (b[1], b[2])))


def ordered(d):
    """The hires in the sheet's order: alphabetical by school, so the order says nothing about any hire."""
    return sorted(d["hires"], key=lambda h: h["school"])


def ids(d):
    return [h["id"] for h in ordered(d)]


def build_pack(folder):
    """The hires sheet as text, from hires.json and teams.csv alone."""
    d = load(folder)
    T = teams(folder, d)
    y, m, day = (int(x) for x in d["as_of"].split("-"))
    when = f"{MONTHS[m - 1]} {day}, {y}"
    hs = ordered(d)
    out = ["HIRES SHEET", "",
           f"The {len(hs)} head-coach hires by FBS football programs in the {d['season']} hiring cycle that had been announced by {when}.",
           "They are listed in alphabetical order by school; the order says nothing about any of them.",
           "Each entry gives the code to use in your answer, the school and its 2026 record, how the job came open, and the",
           "new coach's age, last job, record and background. \"Tie to the school\" appears only where a source reports one;",
           "an entry without that line is not a statement that there is none. Ages are as of the date above. Records of coaches",
           "whose old teams were still playing are as of the day they were hired. Contract terms are not on the sheet.",
           d["open_jobs"]["text"], ""]
    A = out.append
    for h in hs:
        t = T[h["team"]]
        A(f"[{h['id']}] {h['school'].upper()} hired {h['coach'].upper()}")
        A(f"School: {h['school']}, {t['conference']}. 2026 record: {t['wins']}-{t['losses']} ({t['conf_wins']}-{t['conf_losses']} in conference).")
        A(f"How the job came open: {h['opening']['text']}")
        A(f"New coach: {h['coach']}, age {age(h, d)}.")
        for f in h["facts"]:
            A(f"- {f['text']}")
        A("")
    return "\n".join(out).rstrip("\n") + "\n"


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters, {text.count(chr(10)):,} lines")


# ---- the answer ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["grades", "best_hire", "best_why", "worst_hire", "worst_why", "biggest_gamble", "gamble_why", "beyond_the_sheet", "summary"], {
    "grades": {"type": "array", "items": _obj(["school", "grade", "why", "biggest_risk"], {"school": _s, "grade": _s, "why": _s, "biggest_risk": _s})},
    "best_hire": _s, "best_why": _s, "worst_hire": _s, "worst_why": _s, "biggest_gamble": _s, "gamble_why": _s,
    "beyond_the_sheet": {"type": "array", "items": _obj(["fact", "used_for"], {"fact": _s, "used_for": _s})},
    "summary": _s})


def code(x):
    """A school code as the sheet spells it: lower case, underscores. 'NC State' and 'nc-state' are read as nc_state."""
    return x.strip().strip("[]").lower().replace("-", "_").replace(" ", "_") if isinstance(x, str) else x


def grade(x):
    """A grade as the prompt spells it. 'a-' is read as A-; a typographic minus is read as a hyphen. Nothing else is corrected."""
    return x.strip().upper().replace("−", "-").replace("–", "-") if isinstance(x, str) else x


def check(d, want):
    """Why a reply is not a usable set of grades (empty list = it is one). want = the school codes in the sheet's order."""
    if d is None:
        return ["the reply holds no JSON object"]
    g = d.get("grades")
    if not isinstance(g, list) or not all(isinstance(x, dict) for x in g):
        return ["no grades list"]
    got = [code(x.get("school")) for x in g]
    if sorted(got, key=str) != sorted(want):
        return [f"the grades are not one for each of the {len(want)} hires: {[x.get('school') for x in g]}"]
    bad = []
    for x in g:
        if grade(x.get("grade")) not in GRADES:
            bad.append(f"{x['school']}: grade is {x.get('grade')!r}")
        if not (isinstance(x.get("why"), str) and x["why"].strip()):
            bad.append(f"{x['school']}: no why")
    for k in ("best_hire", "worst_hire", "biggest_gamble"):
        if code(d.get(k)) not in want:
            bad.append(f"{k} is {d.get(k)!r}")
    if not isinstance(d.get("beyond_the_sheet", []), list):
        bad.append("beyond_the_sheet is not a list")
    return bad


def picks(d):
    """The choices of a valid reply, spelled as the sheet and the prompt spell them, with the grade average and two
    consistency notes: whether the best hire holds (or shares) the reply's top grade and the worst hire its lowest."""
    g = {code(x["school"]): grade(x["grade"]) for x in d["grades"]}
    pts = [POINTS[v] for v in g.values()]
    best, worst = code(d["best_hire"]), code(d["worst_hire"])
    return {"grades": g, "best_hire": best, "worst_hire": worst, "biggest_gamble": code(d["biggest_gamble"]),
            "average_points": round(sum(pts) / len(pts), 2),
            "best_has_top_grade": POINTS[g[best]] == max(pts), "worst_has_lowest_grade": POINTS[g[worst]] == min(pts),
            "beyond_the_sheet": len(d.get("beyond_the_sheet") or [])}


def fake(want, rng):
    """--dry-run: made-up grades. Exercises the plumbing only."""
    return json.dumps({"grades": [{"school": s, "grade": rng.choice(GRADES), "why": "dry run", "biggest_risk": "dry run"} for s in want],
                       "best_hire": rng.choice(want), "best_why": "dry run", "worst_hire": rng.choice(want), "worst_why": "dry run",
                       "biggest_gamble": rng.choice(want), "gamble_why": "dry run", "beyond_the_sheet": [], "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "hires"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one hires.json gives: run build_pack.py on the folder")
    want = ids(load(folder))
    prompt = open(os.path.join(HERE, "prompt-hires.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format hires; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        if not a.dry_run and not keys[provider]:
            sys.exit(f"Set {'ANTHROPIC_API_KEY' if provider == 'anthropic' else 'KIE_API_KEY'} first.")
        specs.append((provider, model))
    if len({m for _, m in specs}) != len(specs):
        sys.exit("the same model is listed twice")

    def run_model(spec):
        provider, model = spec
        rows = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        for n in range(1, a.tries + 1):
            t0 = time.time()
            row = {"model": model, "provider": provider, "try": n, "prompt_sha256": sha,
                   "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(want, random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p, want)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            row["picks"] = picks(row["parsed"]) if row["valid"] else None
            v = row["picks"]
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (", ".join(f"{k} {g}" for k, g in v["grades"].items()) + f" | best {v['best_hire']}, worst {v['worst_hire']}, gamble {v['biggest_gamble']}"
                     if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "coaching-hires-grades", "format": "hires", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "hires": want, "grade_points": POINTS,
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "picks")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    import sys
    write_pack(sys.argv[1])
