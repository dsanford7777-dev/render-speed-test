#!/usr/bin/env python3
"""The Christmas experiment for the AIRunsEverything channel: "Is Christmas idol worship?"

Every AI gets the same message (prompt-christmas.md followed by christmas-2026/data-pack.md, the evidence sheet) and
gives its own verdict on five exhibits (the 25 December date, the tree, the wreath, mistletoe, bowing to the sun), on
Pope Gregory's plan, and on the whole question. No side is assigned. See README-christmas.md.

The evidence sheet is built here from christmas-2026/evidence.json; check_evidence.py looks every quotation and fact
of that file up in christmas-2026/sources/. The run itself is started by bracket.py ("format": "christmas").

  python3 experiments/cfp/christmas.py experiments/cfp/christmas-2026      (re)writes data-pack.md, no model call
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000     # the answer is about 1,000 words; the room is there so no reply is cut off
EXHIBITS = ["december_25", "christmas_tree", "wreath", "mistletoe", "bowing_to_the_sun"]
ORIGIN = ["yes", "no", "cannot_tell"]                                # "from_pagan_worship"
VERDICT = ["idol_worship", "not_idol_worship", "cannot_settle"]      # each exhibit and gregory_plan
OVERALL = ["yes", "no", "cannot_settle"]                             # "christmas_is_idol_worship"


def load(folder):
    return json.load(open(os.path.join(folder, "evidence.json"), encoding="utf-8"))


def build_pack(folder):
    """The evidence sheet as text, from evidence.json alone."""
    d = load(folder)
    out = ["EVIDENCE SHEET", "",
           "Seven parts. Every item has a code in square brackets, the time and place it comes from, its source, and its text.",
           "\"Text\" is quoted word for word from the source named (old translations keep their old wording). \"Summary\" is a",
           "summary of what the source reports. \"[...]\" marks words left out between two quoted passages.", ""]
    A = out.append
    for s in d["sections"]:
        A(s["title"])
        if s.get("intro"):
            A(s["intro"])
        for it in s["items"]:
            A("")
            A(f"[{it['code']}] {it['title']}")
            A(f"When and where: {it['when']}")
            A(f"Source: {it['source']}")
            A("Text:" if it.get("verbatim") else "Summary:")
            for i, line in enumerate(it["lines"]):
                if i and it.get("gaps"):
                    A("[...]")
                A(line)
            if it.get("note"):
                A(f"Note: {it['note']}")
        A("")
    return "\n".join(out).rstrip("\n") + "\n"


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters, {text.count(chr(10)):,} lines")


# ---- the answer ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["exhibits", "gregory_plan", "christmas_is_idol_worship", "overall_why", "the_line", "other_sources", "summary"], {
    "exhibits": {"type": "array", "items": _obj(["exhibit", "from_pagan_worship", "verdict", "why", "strongest_objection"],
                                                {"exhibit": _s, "from_pagan_worship": _s, "verdict": _s, "why": _s, "strongest_objection": _s})},
    "gregory_plan": _obj(["verdict", "why"], {"verdict": _s, "why": _s}),
    "christmas_is_idol_worship": _s, "overall_why": _s, "the_line": _s,
    "other_sources": {"type": "array", "items": _obj(["source", "used_for"], {"source": _s, "used_for": _s})},
    "summary": _s})


def word(x):
    """A choice as the prompt spells it: lower case, underscores. 'Idol worship' and 'idol-worship' are read as idol_worship."""
    return x.strip().lower().replace("-", "_").replace(" ", "_") if isinstance(x, str) else x


def check(d):
    """Why a reply is not a usable set of verdicts (empty list = it is one)."""
    if d is None:
        return ["the reply holds no JSON object"]
    e = d.get("exhibits")
    if not isinstance(e, list) or not all(isinstance(x, dict) for x in e):
        return ["no exhibits list"]
    bad = []
    if [word(x.get("exhibit")) for x in e] != EXHIBITS:
        return [f"the exhibits are not the five asked for, in order: {[x.get('exhibit') for x in e]}"]
    for x in e:
        if word(x.get("from_pagan_worship")) not in ORIGIN:
            bad.append(f"{x['exhibit']}: from_pagan_worship is {x.get('from_pagan_worship')!r}")
        if word(x.get("verdict")) not in VERDICT:
            bad.append(f"{x['exhibit']}: verdict is {x.get('verdict')!r}")
        if not (isinstance(x.get("why"), str) and x["why"].strip()):
            bad.append(f"{x['exhibit']}: no why")
    g = d.get("gregory_plan")
    if not isinstance(g, dict) or word(g.get("verdict")) not in VERDICT:
        bad.append(f"gregory_plan: verdict is {g.get('verdict') if isinstance(g, dict) else g!r}")
    if word(d.get("christmas_is_idol_worship")) not in OVERALL:
        bad.append(f"christmas_is_idol_worship is {d.get('christmas_is_idol_worship')!r}")
    if not isinstance(d.get("other_sources", []), list):
        bad.append("other_sources is not a list")
    return bad


def verdicts(d):
    """The choices of a valid reply, spelled as the prompt spells them."""
    return {"overall": word(d["christmas_is_idol_worship"]), "gregory_plan": word(d["gregory_plan"]["verdict"]),
            "exhibits": {word(x["exhibit"]): {"from_pagan_worship": word(x["from_pagan_worship"]), "verdict": word(x["verdict"])} for x in d["exhibits"]},
            "other_sources": len(d.get("other_sources") or [])}


def fake(rng):
    """--dry-run: made-up verdicts. Exercises the plumbing only."""
    return json.dumps({"exhibits": [{"exhibit": x, "from_pagan_worship": rng.choice(ORIGIN), "verdict": rng.choice(VERDICT), "why": "dry run",
                                     "strongest_objection": "dry run"} for x in EXHIBITS],
                       "gregory_plan": {"verdict": rng.choice(VERDICT), "why": "dry run"}, "christmas_is_idol_worship": rng.choice(OVERALL),
                       "overall_why": "dry run", "the_line": "dry run", "other_sources": [], "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "christmas"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one evidence.json gives: run build_pack.py on the folder")
    prompt = open(os.path.join(HERE, "prompt-christmas.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format christmas; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            row["verdicts"] = verdicts(row["parsed"]) if row["valid"] else None
            v = row["verdicts"]
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (f"idol worship? {v['overall']} | " + ", ".join(f"{k} {x['verdict']} (pagan origin {x['from_pagan_worship']})" for k, x in v["exhibits"].items())
                     + f" | gregory_plan {v['gregory_plan']}" if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "christmas-idol-worship", "format": "christmas", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "exhibits": EXHIBITS, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "verdicts")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    import sys
    write_pack(sys.argv[1])
