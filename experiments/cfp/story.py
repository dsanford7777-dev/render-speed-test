#!/usr/bin/env python3
"""The story-of-the-year experiment for the AIRunsEverything channel: "Which story of 2026 was the biggest?"

Every AI gets the same message (prompt-story.md followed by story-2026/data-pack.md, the fact sheet) and gives its own
top five, with a yardstick it has to name, the case against its own number one, the story it found hardest to leave
out, the one it thinks will matter most in 2036 and the one that least belongs on the sheet. See README-story.md.

The fact sheet is built here from story-2026/stories.json; check_story.py looks every fact of that file up in
story-2026/sources/. The run itself is started by bracket.py ("format": "story").

  python3 experiments/cfp/story.py experiments/cfp/story-2026      (re)writes data-pack.md, no model call
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000     # the answer is about 500 words; the room is there so no reply is cut off
TOP = 5


def load(folder):
    return json.load(open(os.path.join(folder, "stories.json"), encoding="utf-8"))


def codes(folder):
    return [s["code"] for s in load(folder)["stories"]]


def build_pack(folder):
    """The fact sheet as text, from stories.json alone."""
    d = load(folder)
    n = len(d["stories"])
    out = ["FACT SHEET: STORIES OF 2026", "",
           f"{n} stories, in the order they began. The order says nothing about how big a story is.",
           f"Facts are as they stood on {d['as_of_words']}. Every story has a code in square brackets: use the code in your answer.",
           "Where two sources give different numbers, both are printed with the source of each.", ""]
    A = out.append
    for s in d["stories"]:
        A(f"[{s['code']}] {s['title']}")
        A(f"When: {s['when']}. Where: {s['where']}.")
        for f in s["facts"]:
            A(f"- {f['text']}")
        A("")
    return "\n".join(out).rstrip("\n") + "\n"


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters, {text.count(chr(10)):,} lines, {len(codes(folder))} stories")


# ---- the answer ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
_pick = _obj(["story", "why"], {"story": _s, "why": _s})
SCHEMA = _obj(["yardstick", "top_five", "case_against_number_one", "hardest_to_leave_out", "matters_most_in_2036", "least_belongs",
               "missing_story", "headline"], {
    "yardstick": _s,
    "top_five": {"type": "array", "items": _obj(["rank", "story", "why"], {"rank": {"type": "integer"}, "story": _s, "why": _s})},
    "case_against_number_one": _s, "hardest_to_leave_out": _pick, "matters_most_in_2036": _pick, "least_belongs": _pick,
    "missing_story": _s, "headline": _s})


def word(x):
    """A code as the sheet spells it: lower case, underscores, no brackets. '[Iran War]' and 'iran-war' are read as iran_war."""
    return x.strip().strip("[]").strip().lower().replace("-", "_").replace(" ", "_") if isinstance(x, str) else x


def check(d, known):
    """Why a reply is not a usable ballot (empty list = it is one). known = the codes on the sheet."""
    if d is None:
        return ["the reply holds no JSON object"]
    t = d.get("top_five")
    if not isinstance(t, list) or not all(isinstance(x, dict) for x in t):
        return ["no top_five list"]
    bad = []
    if len(t) != TOP:
        bad.append(f"top_five has {len(t)} entries, not {TOP}")
    if [x.get("rank") for x in t] != list(range(1, len(t) + 1)):
        bad.append(f"the ranks are not 1 to {len(t)} in order: {[x.get('rank') for x in t]}")
    top = [word(x.get("story")) for x in t]
    for c in top:
        if c not in known:
            bad.append(f"top_five: {c!r} is not a code on the sheet")
    if len(set(top)) != len(top):
        bad.append("a story is in the top five twice")
    for x in t:
        if not (isinstance(x.get("why"), str) and x["why"].strip()):
            bad.append(f"top_five rank {x.get('rank')}: no why")
    for key in ("hardest_to_leave_out", "matters_most_in_2036", "least_belongs"):
        p = d.get(key)
        c = word(p.get("story")) if isinstance(p, dict) else None
        if c not in known:
            bad.append(f"{key}: {c!r} is not a code on the sheet")
        elif key != "matters_most_in_2036" and c in top:      # the 2036 pick may be one of the top five; the other two may not
            bad.append(f"{key}: {c} is in this ballot's own top five")
    if not (isinstance(d.get("yardstick"), str) and d["yardstick"].strip()):
        bad.append("no yardstick")
    return bad


def ballot(d):
    """The choices of a valid reply, spelled as the sheet spells them."""
    return {"top_five": [word(x["story"]) for x in d["top_five"]],
            "hardest_to_leave_out": word(d["hardest_to_leave_out"]["story"]),
            "matters_most_in_2036": word(d["matters_most_in_2036"]["story"]),
            "least_belongs": word(d["least_belongs"]["story"]),
            "missing_story": (d.get("missing_story") or "").strip()}


def fake(rng, known):
    """--dry-run: a made-up ballot. Exercises the plumbing only."""
    c = rng.sample(known, TOP + 2)
    return json.dumps({"yardstick": "dry run", "top_five": [{"rank": i + 1, "story": c[i], "why": "dry run"} for i in range(TOP)],
                       "case_against_number_one": "dry run", "hardest_to_leave_out": {"story": c[TOP], "why": "dry run"},
                       "matters_most_in_2036": {"story": rng.choice(known), "why": "dry run"},
                       "least_belongs": {"story": c[TOP + 1], "why": "dry run"}, "missing_story": "none", "headline": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "story"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one stories.json gives: run build_pack.py on the folder")
    known = codes(folder)
    prompt = open(os.path.join(HERE, "prompt-story.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format story; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{n}"), known), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p, known)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            row["ballot"] = ballot(row["parsed"]) if row["valid"] else None
            v = row["ballot"]
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (" > ".join(v["top_five"]) + f" | left out {v['hardest_to_leave_out']} | 2036 {v['matters_most_in_2036']}"
                     f" | least belongs {v['least_belongs']} | missing: {v['missing_story'][:60]}" if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "story-of-2026", "format": "story", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "stories": known, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "ballot")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    import sys
    write_pack(sys.argv[1])
