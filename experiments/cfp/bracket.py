#!/usr/bin/env python3
"""Playoff bracket experiment for the AIRunsEverything channel: every AI gets the same season record and builds
its own 12-team College Football Playoff bracket. Not a town: one question, asked a few times per model.

Runs on GitHub Actions: push bracket.json to main (see .github/workflows/bracket.yml), for example
  {"name": "cfp-bracket-1", "season": "season-2026", "tries": 3,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}
By hand:   python3 experiments/cfp/bracket.py --dry-run --out /tmp/x          (no API call, costs nothing)

Every model gets one user message: experiments/cfp/prompt.md followed by <season>/data-pack.md, byte for byte the
same for all of them (saved as prompt.txt with its SHA-256). Models are called the way the town runs call them:
Claude straight from Anthropic with default settings, the others through Kie.ai with reasoning at its lowest
documented level. Each try is a fresh call that knows nothing of the others.

What is saved in --out: prompt.txt, and per model <model>/try-N.json (the reply exactly as it came, the parsed
bracket, whether it is a valid bracket and why not, tokens, cost, seconds), then summary.json. A reply that is not a
valid bracket is kept and reported, never asked again: a model gets exactly "tries" tries. Never prints a key.
"""
import argparse, csv, hashlib, json, os, random, re, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
API_URL = "https://api.anthropic.com/v1/messages"
PRICES = {  # USD per 1M tokens (input, output), direct Anthropic calls. Same table as town_v3.py (checked 2026-12-03).
    "claude-haiku-5-5": (0.10, 0.50), "claude-sonnet-5-5": (2.00, 10.00), "claude-opus-5-5": (4.00, 20.00),
}
KIE = "https://api.kie.ai"
KIE_CREDIT_USD = 0.005
KIE_MODELS = {  # same table as town_v3.py
    "claude-haiku-5-5": ("anthropic", "/claude/v1/messages"),
    "claude-sonnet-5-5": ("anthropic", "/claude/v1/messages"),
    "gpt-6-1-terra": ("responses", "/codex/v1/responses"),
    "gpt-6-2-sol": ("responses", "/codex/v1/responses"),
    "gemini-3-8-flash": ("chat", "/gemini-3-8-flash-openai/v1/chat/completions"),
    "gemini-4-hydrogen": ("chat", "/gemini-4-hydrogen-openai/v1/chat/completions"),
    "grok-4-7": ("responses", "/grok/v1/responses"),
    "grok-4-3": ("responses", "/grok/v1/responses"),
}
MAX_TOKENS = 6000   # room for the whole answer; only the Anthropic wire format needs the number
_pick = {"type": "object", "additionalProperties": False, "required": ["team", "why"],
         "properties": {"team": {"type": "string"}, "why": {"type": "string"}}}
SCHEMA = {"type": "object", "additionalProperties": False,
          "required": ["bracket", "first_four_out", "followed_automatic_bid_rules", "rules_note", "biggest_disagreement",
                       "champion", "champion_why", "summary"],
          "properties": {
              "bracket": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["seed", "team", "why"],
                                                     "properties": {"seed": {"type": "integer"}, "team": {"type": "string"}, "why": {"type": "string"}}}},
              "first_four_out": {"type": "array", "items": _pick},
              "followed_automatic_bid_rules": {"type": "boolean"}, "rules_note": {"type": "string"},
              "biggest_disagreement": {"type": "string"}, "champion": {"type": "string"}, "champion_why": {"type": "string"},
              "summary": {"type": "string"}}}


class ProviderError(Exception):
    pass


def post(url, headers, body, timeout=600):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def call_anthropic(model, prompt, key):
    """Returns (text, input_tokens, output_tokens, usd, raw usage)."""
    body = {"model": model, "max_tokens": MAX_TOKENS, "messages": [{"role": "user", "content": prompt}]}
    last = ""
    for attempt in range(7):
        try:
            d = post(API_URL, {"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"}, body)
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"
            if e.code not in (408, 429, 500, 502, 503, 504, 529):
                raise ProviderError(f"Anthropic refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            last = repr(e)[:200]; time.sleep(min(2 ** attempt, 30)); continue
        text = "".join(b.get("text", "") for b in d.get("content", []) if isinstance(b, dict))
        if d.get("stop_reason") == "max_tokens":
            text += "\n[CUT OFF AT MAX_TOKENS]"
        u = d.get("usage", {})
        pin, pout = PRICES[model]
        tin = u.get("input_tokens", 0) + u.get("cache_creation_input_tokens", 0) + u.get("cache_read_input_tokens", 0)
        return text, tin, u.get("output_tokens", 0), (tin * pin + u.get("output_tokens", 0) * pout) / 1e6, u
    raise ProviderError(f"Anthropic kept failing for {model}: {last}")


def call_kie(model, prompt, key, wait_minutes):
    """Returns (text, input_tokens, output_tokens, usd, raw usage). Same wire handling as town_v3.py: one user
    message, reasoning at its lowest documented level. Kie.ai reports many errors inside an HTTP 200 body."""
    fmt, path = KIE_MODELS[model]
    if fmt == "anthropic":
        body = {"model": model, "max_tokens": MAX_TOKENS, "stream": False, "thinkingFlag": False,
                "messages": [{"role": "user", "content": prompt}]}
    elif fmt == "responses":
        body = {"model": model, "stream": False, "reasoning": {"effort": "low"},
                "input": [{"role": "user", "content": [{"type": "input_text", "text": prompt}]}],
                "text": {"format": {"type": "json_schema", "name": "bracket", "strict": True, "schema": SCHEMA}}}
    else:
        body = {"stream": False, "reasoning_effort": "low",
                "messages": [{"role": "user", "content": [{"type": "text", "text": prompt}]}]}
    give_up, attempt, last = time.time() + 60 * wait_minutes, 0, ""
    while attempt < 8 or time.time() < give_up:
        attempt += 1
        try:
            d = post(KIE + path, {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}, body)
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"
            if e.code in (400, 401, 402, 404, 422):
                raise ProviderError(f"Kie.ai refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            last = repr(e)[:200]; time.sleep(min(2 ** attempt, 30)); continue
        has_result = isinstance(d, dict) and any(k in d for k in ("choices", "output", "content"))
        if isinstance(d, dict) and not has_result and d.get("code") not in (200, None):
            last = f"code {d.get('code')}: {str(d.get('msg'))[:200]}"
            if d.get("code") in (400, 401, 402, 404, 422, 505):
                raise ProviderError(f"Kie.ai refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        if not has_result:
            last = ("error: " + str(d.get("error"))[:200]) if isinstance(d, dict) and d.get("error") else "no result in body: " + json.dumps(d)[:200]
            time.sleep(min(2 ** attempt, 30)); continue
        u = d.get("usage") or {}
        usd = float(d.get("credits_consumed") or 0) * KIE_CREDIT_USD
        if fmt == "anthropic":
            text = "".join(b.get("text", "") for b in d.get("content", []) if isinstance(b, dict))
            if d.get("stop_reason") == "max_tokens":
                text += "\n[CUT OFF AT MAX_TOKENS]"
            return text, u.get("input_tokens", 0), u.get("output_tokens", 0), usd, u
        if fmt == "responses":
            text = "".join(c.get("text", "") for it in d.get("output", []) if it.get("type") == "message"
                           for c in it.get("content", []) if c.get("type") == "output_text")
            if d.get("status") not in ("completed", None):
                text += f"\n[STATUS {d.get('status')}]"
            return text, u.get("input_tokens", 0), u.get("output_tokens", 0), usd, u
        ch = (d.get("choices") or [{}])[0]
        text = (ch.get("message") or {}).get("content") or ""
        if isinstance(text, list):
            text = "".join(p.get("text", "") for p in text if isinstance(p, dict))
        if ch.get("finish_reason") == "length":
            text += "\n[CUT OFF AT MAX_TOKENS]"
        return text, u.get("prompt_tokens", 0), u.get("completion_tokens", 0), usd, u
    raise ProviderError(f"Kie.ai kept failing for {model}: {last}")


def parse(text):
    """The first JSON object in the reply, or None."""
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        return None
    try:
        d = json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
    return d if isinstance(d, dict) else None


def check(d, teams):
    """Why a reply is not a usable bracket (empty list = it is one). Team names must be the data's own."""
    if d is None:
        return ["the reply holds no JSON object"]
    bad = []
    b = d.get("bracket")
    if not isinstance(b, list) or not all(isinstance(x, dict) for x in b):
        return ["no bracket list"]
    if [x.get("seed") for x in b] != list(range(1, 13)):
        bad.append("seeds are not 1 to 12 in order")
    names = [x.get("team") for x in b]
    bad += [f"unknown team: {n}" for n in names if n not in teams]
    if len(set(names)) != len(names):
        bad.append("a team is in the bracket twice")
    out = d.get("first_four_out")
    if not isinstance(out, list) or not all(isinstance(x, dict) for x in out):
        bad.append("no first_four_out list")
    else:
        bad += [f"unknown team left out: {x.get('team')}" for x in out if x.get("team") not in teams]
        bad += [f"left out but also in the bracket: {x.get('team')}" for x in out if x.get("team") in names]
    if d.get("champion") not in names:
        bad.append("the champion is not in the bracket")
    return bad


def fake_reply(teams, rng):
    """--dry-run: a made-up bracket from the committee's own order, shuffled a little. Exercises the plumbing only."""
    pool = teams[:16]; rng.shuffle(pool)
    return json.dumps({"bracket": [{"seed": i + 1, "team": t, "why": "dry run"} for i, t in enumerate(pool[:12])],
                       "first_four_out": [{"team": t, "why": "dry run"} for t in pool[12:16]],
                       "followed_automatic_bid_rules": False, "rules_note": "dry run", "biggest_disagreement": "dry run",
                       "champion": pool[0], "champion_why": "dry run", "summary": "dry run"})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--season", default="season-2026")
    ap.add_argument("--models", nargs="+", default=["anthropic:claude-haiku-5-5"])
    ap.add_argument("--tries", type=int, default=3)
    ap.add_argument("--kie-wait-minutes", type=float, default=20)
    ap.add_argument("--out", required=True)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    folder = os.path.join(HERE, a.season)
    prompt = open(os.path.join(HERE, "prompt.md"), encoding="utf-8").read() + open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    teams = [t["team"] for t in csv.DictReader(open(os.path.join(folder, "teams.csv"), encoding="utf-8"))]
    ranked = [t["team"] for t in json.load(open(os.path.join(folder, "rankings.json"), encoding="utf-8"))["cfp_top25"]["teams"]]
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)

    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (PRICES if provider == "anthropic" else KIE_MODELS):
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
                    text, tin, tout, usd, usage = fake_reply(list(ranked), random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = call_anthropic(model, prompt, keys["anthropic"])
                else:
                    text, tin, tout, usd, usage = call_kie(model, prompt, keys["kie"], a.kie_wait_minutes)
                d = parse(text)
                problems = check(d, set(teams))
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": d,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            field = ", ".join(x.get("team", "?") for x in (row.get("parsed") or {}).get("bracket", [])) if row["valid"] else "; ".join(row["problems"])
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: {field}", flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]

    summary = {"experiment": "cfp-bracket", "season": a.season, "prompt_sha256": sha, "prompt_characters": len(prompt),
               "tries_per_model": a.tries, "dry_run": a.dry_run, "kie_wait_minutes": a.kie_wait_minutes,
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{"model": r["model"], "provider": r["provider"], "try": r["try"], "answered": r["answered"], "valid": r["valid"],
                          "problems": r["problems"], "usd": r["usd"], "seconds": r["seconds"],
                          "input_tokens": r.get("input_tokens"), "output_tokens": r.get("output_tokens"),
                          "bracket": [x.get("team") for x in (r.get("parsed") or {}).get("bracket", [])] if r["valid"] else None,
                          "first_four_out": [x.get("team") for x in (r.get("parsed") or {}).get("first_four_out", [])] if r["valid"] else None,
                          "champion": (r.get("parsed") or {}).get("champion") if r["valid"] else None} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} tries gave a valid bracket; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    main()
