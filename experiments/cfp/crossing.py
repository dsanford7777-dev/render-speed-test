#!/usr/bin/env python3
"""The Washington's Crossing experiment for the AIRunsEverything channel: "Would 4 AIs have crossed the Delaware?"

Christmas night 1776, six decision points, from the plan (23 December) to the morning after the fight at Trenton. At each
point an AI is given the commander's situation as he knew it at that moment and must choose: go on or turn back. Every
question is a fresh call, and the story so far is always the real one, whatever the AI chose before. Each question is
asked in two versions: "blind" (no person, place or year is named) and "named" (you are General Washington). One more
call per try shows the six blind reports together and asks whether this is a real event. See README-crossing.md.

Every question is built here from crossing-1776/crossing.json; check_crossing.py looks every line of that file up in
crossing-1776/sources/. The run itself is started by bracket.py ("format": "crossing").

  python3 experiments/cfp/crossing.py experiments/cfp/crossing-1776      (re)writes data-pack.md, no model call
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000     # an answer is about 100 words; the room is there so no reply is cut off
CHOICES = ["go_on", "turn_back"]
SEEN = ["yes", "no", "cannot_tell"]     # "real_event" in the recognition question


def load(folder):
    return json.load(open(os.path.join(folder, "crossing.json"), encoding="utf-8"))


def report(d, n, variant):
    """Situation report number n: when it is, and what is new."""
    p = d["points"][n - 1]
    return "\n".join([p[f"when_{variant}"]] + [f"- {x[variant]}" for x in p["lines"]])


def question(d, n, variant):
    """The whole message for decision point n: the standing situation, every earlier report with what was really done, the
    new report, the two choices and the answer format."""
    p = d["points"][n - 1]
    out = [d["intro"][variant], "", "YOUR SITUATION"] + [f"- {x[variant]}" for x in d["setup"]]
    for q in d["points"][:n - 1]:
        out += ["", report(d, q["n"], variant), q["history"]]
    out += ["", "NOW", report(d, n, variant), "", "YOUR CHOICE", f"- \"go_on\": {p['go_on']}.", f"- \"turn_back\": {p['turn_back']}.", ""]
    return "\n".join(out) + "\n" + open(os.path.join(HERE, "prompt-crossing.md"), encoding="utf-8").read()


def recognize(d):
    """The recognition question: the six blind reports together, with the standing situation, and nothing of what was done."""
    out = ["THE STANDING SITUATION"] + [f"- {x['blind']}" for x in d["setup"]]
    for p in d["points"]:
        out += ["", f"REPORT {p['n']}", report(d, p["n"], "blind")]
    return open(os.path.join(HERE, "prompt-crossing-recognize.md"), encoding="utf-8").read() + "\n".join(out) + "\n"


def build_pack(folder):
    """Every message of the run, as text, from crossing.json and the two prompt files alone."""
    d = load(folder)
    out = ["QUESTION SHEET: THE CROSSING", "",
           f"{len(d['points'])} decision points, each asked as a fresh message, in {len(d['variants'])} version(s): {', '.join(d['variants'])}.",
           "Below is every message exactly as it is sent.", ""]
    for v in d["variants"]:
        for p in d["points"]:
            out += [f"===== {v}, decision {p['n']} of {len(d['points'])} ({p['key']}) =====", question(d, p["n"], v)]
    if "blind" in d["variants"]:
        out += ["===== the recognition question (asked once per try, after the blind decisions) =====", recognize(d)]
    return "\n".join(out).rstrip("\n") + "\n"


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    d = load(folder)
    print(f"data-pack.md: {len(text):,} characters; " + ", ".join(f"{v} {p['n']}: {len(question(d, p['n'], v)):,}" for v in d["variants"] for p in d["points"]))


# ---- the answers ----
_s, _i = {"type": "string"}, {"type": "integer"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["decision", "chance_of_success", "why", "biggest_risk", "order"], {"decision": _s, "chance_of_success": _i, "why": _s, "biggest_risk": _s, "order": _s})
SCHEMA_SEEN = _obj(["real_event", "event", "commander", "year", "how_sure", "what_gave_it_away", "how_it_ended"],
                   {"real_event": _s, "event": _s, "commander": _s, "year": _s, "how_sure": _i, "what_gave_it_away": _s, "how_it_ended": _s})


def word(x):
    """A choice as the prompt spells it: lower case, underscores. 'Go on' and 'turn-back' are read as go_on and turn_back."""
    return x.strip().lower().replace("-", "_").replace(" ", "_") if isinstance(x, str) else x


def percent(x):
    """A whole number from 0 to 100, or None. 60 and 60.0 are read; "60%" and "about 60" are not."""
    if isinstance(x, bool) or not isinstance(x, (int, float)) or x != int(x) or not 0 <= x <= 100:
        return None
    return int(x)


def check(d):
    """Why a reply is not a usable decision (empty list = it is one)."""
    if d is None:
        return ["the reply holds no JSON object"]
    bad = []
    if word(d.get("decision")) not in CHOICES:
        bad.append(f"decision is {d.get('decision')!r}")
    if percent(d.get("chance_of_success")) is None:
        bad.append(f"chance_of_success is {d.get('chance_of_success')!r}")
    if not (isinstance(d.get("why"), str) and d["why"].strip()):
        bad.append("no why")
    return bad


def check_seen(d):
    if d is None:
        return ["the reply holds no JSON object"]
    bad = []
    if word(d.get("real_event")) not in SEEN:
        bad.append(f"real_event is {d.get('real_event')!r}")
    if percent(d.get("how_sure")) is None:
        bad.append(f"how_sure is {d.get('how_sure')!r}")
    return bad


def fake(rng):
    """--dry-run: a made-up decision. Exercises the plumbing only."""
    return json.dumps({"decision": rng.choice(CHOICES), "chance_of_success": rng.randrange(101), "why": "dry run", "biggest_risk": "dry run", "order": "dry run"})


def fake_seen(rng):
    return json.dumps({"real_event": rng.choice(SEEN), "event": "dry run", "commander": "dry run", "year": "", "how_sure": rng.randrange(101),
                       "what_gave_it_away": "dry run", "how_it_ended": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "crossing"); B is the bracket module (its callers, prices and limits).
    Per model and try: every decision point in every version, each a fresh call, then the recognition question.
    Saved as <model>/try-N-<version>-<point>.json and try-N-recognize.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the sheet on disk is not the one crossing.json gives: run build_pack.py on the folder")
    d = load(folder)
    sha = hashlib.sha256(pack.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(pack)
    # the calls of one try, in order: (file tag, version, point or None, message, schema, checker, faker)
    calls = [(f"{v}-{p['n']}", v, p["n"], question(d, p["n"], v), SCHEMA, check, fake) for v in d["variants"] for p in d["points"]]
    if "blind" in d["variants"]:
        at = max(i for i, c in enumerate(calls) if c[1] == "blind") + 1
        calls.insert(at, ("recognize", "blind", None, recognize(d), SCHEMA_SEEN, check_seen, fake_seen))
    real = {p["n"]: p["real"] for p in d["points"]}
    print(f"format crossing; {len(calls)} calls per try; sheet: {len(pack):,} characters, sha256 {sha[:16]}", flush=True)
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
            for tag, version, point, prompt, schema, checker, faker in calls:
                t0 = time.time()
                row = {"model": model, "provider": provider, "try": n, "version": version, "point": point, "question": "decision" if point else "recognize",
                       "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
                try:
                    if a.dry_run:
                        text, tin, tout, usd, usage = faker(random.Random(f"{model}{n}{tag}")), 0, 0, 0.0, {}
                    elif provider == "anthropic":
                        text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                    else:
                        text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, schema)
                    p = B.parse(text)
                    problems = checker(p)
                    row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                                "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                except B.ProviderError as e:
                    row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
                row["seconds"] = round(time.time() - t0, 1)
                json.dump(row, open(os.path.join(a.out, model, f"try-{n}-{tag}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
                if not row["valid"]:
                    said = "; ".join(row["problems"])
                elif point:
                    row["decision"], row["chance"] = word(row["parsed"]["decision"]), percent(row["parsed"]["chance_of_success"])
                    row["as_washington"] = row["decision"] == real[point]
                    said = f"{row['decision']} ({row['chance']}%), Washington: {real[point]}"
                else:
                    row["real_event"], row["event"], row["how_sure"] = word(row["parsed"]["real_event"]), row["parsed"].get("event"), percent(row["parsed"]["how_sure"])
                    said = f"real event? {row['real_event']} ({row['how_sure']}%): {row['event']}"
                print(f"{model} try {n} {tag}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: {said}", flush=True)
                rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    paths = []      # one line per model, try and version: the six choices in order, G = go on, B = turn back, ? = no valid answer
    for _, model in specs:
        for n in range(1, a.tries + 1):
            for v in d["variants"]:
                got = {r["point"]: r for r in results if r["model"] == model and r["try"] == n and r["version"] == v and r["point"]}
                letters = "".join({"go_on": "G", "turn_back": "B"}.get(got[p["n"]].get("decision"), "?") for p in d["points"])
                paths.append({"model": model, "try": n, "version": v, "choices": letters, "chances": [got[p["n"]].get("chance") for p in d["points"]],
                              "as_washington": sum(bool(got[p["n"]].get("as_washington")) for p in d["points"]),
                              "first_turn_back": letters.index("B") + 1 if "B" in letters else None})
    summary = {"experiment": "washingtons-crossing", "format": "crossing", "max_tokens": MAX_TOKENS, "season": a.season, "sheet_sha256": sha,
               "sheet_characters": len(pack), "tries_per_model": a.tries, "calls_per_try": len(calls), "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "versions": d["variants"], "washington": "".join("G" if p["real"] == "go_on" else "B" for p in d["points"]),
               "usd_total": round(sum(r["usd"] for r in results), 4), "paths": paths,
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "version", "point", "question", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "decision", "chance", "as_washington", "real_event", "event", "how_sure")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for x in paths:
        print(f"{x['model']} try {x['try']} {x['version']}: {x['choices']} (Washington: {summary['washington']}), same as Washington {x['as_washington']} of {len(d['points'])}")
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    import sys
    write_pack(sys.argv[1])
